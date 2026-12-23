// Compra única de pacotes (ex.: Receitas Saudáveis), pelo Checkout Pro do Mercado Pago.
// A referência do pagamento é "pack:<organização>:<produto>". O estado vem sempre do Mercado Pago.
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2"
import { mp } from "./subscription.ts"

export const PACK_PREFIX = 'pack:'
export const packRef = (organizationId: string, product: string) => `${PACK_PREFIX}${organizationId}:${product}`

export function parsePackRef(ref: unknown): { organizationId: string; product: string } | null {
  if (typeof ref !== 'string' || !ref.startsWith(PACK_PREFIX)) return null
  const [organizationId, product] = ref.slice(PACK_PREFIX.length).split(':')
  return organizationId && product ? { organizationId, product } : null
}

/** Aplica o estado de um pagamento do Mercado Pago à compra da casa. */
export async function applyPackPayment(db: SupabaseClient, payment: any) {
  const ref = parsePackRef(payment?.external_reference)
  if (!ref) return { ok: true as const, ignored: true }

  const { data: product } = await db.from('lar_products').select('price').eq('key', ref.product).maybeSingle()
  if (!product) return { ok: true as const, ignored: true }

  const status: string = payment.status
  const paidEnough = Number(payment.transaction_amount) + 0.001 >= Number(product.price) && payment.currency_id === 'BRL'

  let next: 'approved' | 'refunded' | 'rejected' | null = null
  if (status === 'approved' && paidEnough) next = 'approved'
  else if (status === 'refunded' || status === 'charged_back') next = 'refunded'
  else if (status === 'rejected' || status === 'cancelled') next = 'rejected'
  if (!next) return { ok: true as const, status }

  const { data: atual } = await db.from('lar_purchases').select('status, mp_payment_id')
    .eq('organization_id', ref.organizationId).eq('product', ref.product).maybeSingle()
  // um pagamento recusado depois não tira o acesso de quem já pagou com outro pagamento
  if (atual?.status === 'approved' && next === 'rejected') return { ok: true as const, status }
  if (atual?.status === 'approved' && next === 'refunded' && atual.mp_payment_id !== String(payment.id)) return { ok: true as const, status }

  const row: Record<string, unknown> = {
    organization_id: ref.organizationId, product: ref.product, status: next,
    amount: payment.transaction_amount, mp_payment_id: String(payment.id),
  }
  if (next === 'approved') row.paid_at = payment.date_approved ?? new Date().toISOString()
  const { error } = await db.from('lar_purchases').upsert(row, { onConflict: 'organization_id,product' })
  if (error) {
    console.error('purchase update failed', error)
    return { ok: false as const }
  }
  return { ok: true as const, status: next }
}

/** Procura no Mercado Pago os pagamentos da casa para o produto (para quando o aviso atrasar). */
export async function checkPack(db: SupabaseClient, organizationId: string, product: string) {
  const ref = packRef(organizationId, product)
  const res = await mp(`/v1/payments/search?external_reference=${encodeURIComponent(ref)}&sort=date_created&criteria=desc&limit=20`)
  if (!res.ok) return { ok: false as const }
  const pagos = (res.body?.results ?? []) as any[]
  const aprovado = pagos.find((p) => p.status === 'approved')
  for (const p of aprovado ? [aprovado] : pagos.slice(0, 1)) await applyPackPayment(db, p)
  return { ok: true as const }
}
