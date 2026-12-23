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

    const volta = `${APP_URL}/receitas/saudaveis?compra=retorno`
    const created = await mp('/checkout/preferences', {
      method: 'POST',
      body: JSON.stringify({
        items: [{ id: prod.key, title: `Lar - ${prod.name}`, description: 'Acesso para sempre, para a casa toda', quantity: 1, unit_price: Number(prod.price), currency_id: 'BRL' }],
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
