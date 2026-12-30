import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { admin, APP_URL, corsHeaders, json, mp, requireMember, SUPABASE_URL } from "../_shared/subscription.ts"
import { checkPack, packRef } from "../_shared/pack.ts"

// Compra única de um pacote (Checkout Pro). action "create" abre o pagamento;
// action "check" confere no Mercado Pago se já foi pago (ao voltar do pagamento).
serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    const { organizationId, product, action } = await req.json()
    if (!organizationId || !product) return json({ error: 'Pedido incompleto.' }, 400)

    const db = admin()
    const auth = await requireMember(req, db, organizationId)
    if (auth.error) return auth.error

    const { data: prod } = await db.from('lar_products').select('key, name, price, active').eq('key', product).maybeSingle()
    if (!prod || !prod.active) return json({ error: 'Este pacote não está à venda.' }, 404)

    if (action === 'check') {
      const r = await checkPack(db, organizationId, product)
      const { data } = await db.from('lar_purchases').select('status').eq('organization_id', organizationId).eq('product', product).maybeSingle()
      return json({ ok: r.ok, status: data?.status ?? null })
    }

    const { data: atual } = await db.from('lar_purchases').select('status').eq('organization_id', organizationId).eq('product', product).maybeSingle()
    if (atual?.status === 'approved') return json({ error: 'Sua casa já tem este pacote.' }, 409)

    // Pix direto no app: cria o pagamento e devolve o QR Code e o copia e cola (vale 30 min)
    if (action === 'pix') {
      if (!auth.user.email) return json({ error: 'Sua conta precisa de e-mail para pagar com Pix.' }, 400)
      const pay = await mp('/v1/payments', {
        method: 'POST',
        headers: { 'X-Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify({
          transaction_amount: Number(prod.price),
          description: `Lar Planejado - ${prod.name}`,
          payment_method_id: 'pix',
          payer: { email: auth.user.email },
          external_reference: packRef(organizationId, product),
          notification_url: `${SUPABASE_URL}/functions/v1/webhooks-mercado-pago`,
          date_of_expiration: new Date(Date.now() + 30 * 60_000).toISOString().replace('Z', '-00:00'),
        }),
      })
      const tx = pay.body?.point_of_interaction?.transaction_data
      if (!pay.ok || !tx?.qr_code) {
        console.error('pix create failed', pay.status, JSON.stringify(pay.body))
        const motivo = String(pay.body?.message ?? pay.body?.cause?.[0]?.description ?? '')
        return json({ error: /pix|key|collector/i.test(motivo)
          ? 'O Mercado Pago não liberou Pix para esta conta de vendas. Confira a chave Pix e a validação da conta no Mercado Pago.'
          : 'Não consegui gerar o Pix agora. Tente de novo.', detalhe: motivo }, 502)
      }
      await db.from('lar_purchases').upsert({
        organization_id: organizationId, product, status: 'pending', amount: Number(prod.price),
        mp_payment_id: String(pay.body.id), buyer_id: auth.user.id,
      }, { onConflict: 'organization_id,product' })
      return json({ pix: { id: pay.body.id, copia: tx.qr_code, imagem: tx.qr_code_base64, expira: pay.body.date_of_expiration } })
    }

    const volta = `${APP_URL}/receitas/saudaveis?compra=retorno`
    const created = await mp('/checkout/preferences', {
      method: 'POST',
      body: JSON.stringify({
        items: [{ id: prod.key, title: `Lar Planejado - ${prod.name}`, description: 'Acesso para sempre, para a casa toda', quantity: 1, unit_price: Number(prod.price), currency_id: 'BRL' }],
        external_reference: packRef(organizationId, product),
        payer: auth.user.email ? { email: auth.user.email } : undefined,
        back_urls: { success: volta, pending: volta, failure: volta },
        auto_return: 'approved',
        notification_url: `${SUPABASE_URL}/functions/v1/webhooks-mercado-pago`,
        statement_descriptor: 'LAR RECEITAS',
      }),
    })
    if (!created.ok || !created.body?.init_point) {
      console.error('preference create failed', created.status, created.body)
      return json({ error: 'Não consegui abrir o pagamento agora. Tente de novo.' }, 502)
    }

    if (atual?.status !== 'approved') {
      await db.from('lar_purchases').upsert({
        organization_id: organizationId, product, status: 'pending', amount: Number(prod.price),
        mp_preference_id: created.body.id, buyer_id: auth.user.id,
      }, { onConflict: 'organization_id,product' })
    }
    return json({ init_point: created.body.init_point })
  } catch (error) {
    console.error('buy-pack:', error)
    return json({ error: 'Não consegui abrir o pagamento agora. Tente de novo.' }, 500)
  }
})
