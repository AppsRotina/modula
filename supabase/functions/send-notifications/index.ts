// Envia os avisos do Lar no celular. O banco chama a cada 15 minutos (pg_cron).
// Pode ser chamada a mais sem problema: cada aviso fica registrado em lar_push_log e não repete.
import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'
import { agoraNoFuso, avisoLista, avisoManha, avisoNoite, avisoTeste, somaDias, type Aviso, type TarefaAviso } from '../_shared/avisos.ts'

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT') ?? 'https://modula-lemon.vercel.app', Deno.env.get('VAPID_PUBLIC_KEY')!, Deno.env.get('VAPID_PRIVATE_KEY')!)

type Sub = {
  id: string; user_id: string; organization_id: string; endpoint: string; p256dh: string; auth: string
  avisos: Record<string, boolean>; hora_manha: number; hora_noite: number; fuso: string; lista_vista_em: string
}

/** Envia uma vez: grava no registro antes; se já existia, não envia de novo. Inscrição morta é apagada. */
async function enviar(s: Sub, kind: string, ref: string, a: Aviso): Promise<boolean> {
  const { error } = await db.from('lar_push_log').insert({ subscription_id: s.id, kind, ref })
  if (error) return false // já enviado
  try {
    await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
      JSON.stringify({ title: a.titulo, body: a.texto, url: a.url, tag: a.tag }), { TTL: 6 * 3600 })
    return true
  } catch (e) {
    const code = (e as { statusCode?: number }).statusCode
    if (code === 404 || code === 410) await db.from('lar_push_subscriptions').delete().eq('id', s.id)
    else console.error('push:', code, (e as Error).message)
    return false
  }
}

async function processar(s: Sub, agora: Date, teste: boolean): Promise<number> {
  const { dia, hora } = agoraNoFuso(agora, s.fuso)
  let n = 0
  const org = s.organization_id

  if (teste) {
    return (await enviar(s, 'teste-envio', agora.toISOString(), { titulo: 'Avisos ligados ✅', texto: 'É assim que os avisos do Lar Planejado vão chegar.', url: '/', tag: 'teste-envio' })) ? 1 : 0
  }

  if (s.avisos.manha && hora === s.hora_manha) {
    const [{ data: tarefas }, { data: feitas }, { data: o }] = await Promise.all([
      db.from('cleaning_tasks').select('id, room, name, frequency, weekdays, start_date').eq('organization_id', org),
      db.from('cleaning_occurrences').select('task_id').eq('organization_id', org).eq('due_date', dia),
      db.from('organizations').select('vacation_start, vacation_end').eq('id', org).maybeSingle(),
    ])
    const a = avisoManha((tarefas ?? []) as TarefaAviso[], new Set((feitas ?? []).map((f) => f.task_id)), dia, { inicio: o?.vacation_start ?? null, fim: o?.vacation_end ?? null })
    if (a && await enviar(s, 'manha', dia, a)) n++
  }

  if (s.avisos.noite && hora === s.hora_noite) {
    const amanha = somaDias(dia, 1)
    const { data } = await db.from('meal_plan').select('meal, free_text, recipes(name)').eq('organization_id', org).eq('day', amanha)
    const refs = (data ?? []).map((r) => ({ meal: r.meal as string, nome: (r.free_text as string | null) ?? ((r.recipes as { name?: string } | null)?.name ?? '') })).filter((r) => r.nome)
    const a = avisoNoite(refs, amanha)
    if (a && await enviar(s, 'noite', amanha, a)) n++
  }

  if (s.avisos.lista) {
    const { data: itens } = await db.from('shopping_items').select('name, created_by, created_at, shopping_lists!inner(status)')
      .eq('organization_id', org).eq('shopping_lists.status', 'open').eq('in_cart', false)
      .gt('created_at', s.lista_vista_em).neq('created_by', s.user_id).order('created_at').limit(50)
    if (itens?.length) {
      const ids = [...new Set(itens.map((i) => i.created_by).filter(Boolean))]
      const { data: pessoas } = await db.from('profiles').select('id, full_name').in('id', ids)
      const nome = new Map((pessoas ?? []).map((p) => [p.id, (p.full_name ?? '').split(' ')[0] || null]))
      const a = avisoLista(itens.map((i) => ({ name: i.name, quem: nome.get(i.created_by) ?? null })))
      const ultimo = itens[itens.length - 1].created_at
      await db.from('lar_push_subscriptions').update({ lista_vista_em: ultimo }).eq('id', s.id)
      if (a && await enviar(s, 'lista', ultimo, a)) n++
    }
  }

  if (s.avisos.teste) {
    const { data: o } = await db.from('organizations').select('trial_ends_at, subscription_status').eq('id', org).maybeSingle()
    const a = avisoTeste(o?.trial_ends_at ?? null, o?.subscription_status ?? null, agora)
    if (a && await enviar(s, 'teste', String(o?.trial_ends_at).slice(0, 10), a)) n++
  }
  return n
}

Deno.serve(async (req) => {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const corpo = await req.json().catch(() => ({})) as { teste?: string }
    const agora = new Date()
    let subs: Sub[] = []
    if (corpo.teste) {
      // "Enviar um aviso de teste": só para a própria pessoa, confirmada pelo login dela.
      const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '')
      const { data: u } = await db.auth.getUser(token)
      if (!u.user) return new Response(JSON.stringify({ error: 'Entre na conta de novo.' }), { status: 401, headers: cors })
      const { data } = await db.from('lar_push_subscriptions').select('*').eq('user_id', u.user.id).eq('endpoint', corpo.teste)
      subs = (data ?? []) as Sub[]
    } else {
      const { data } = await db.from('lar_push_subscriptions').select('*')
      subs = (data ?? []) as Sub[]
    }
    let enviados = 0
    for (const s of subs) enviados += await processar(s, agora, !!corpo.teste)
    return new Response(JSON.stringify({ ok: true, enviados }), { headers: { ...cors, 'Content-Type': 'application/json' } })
  } catch (e) {
    console.error('send-notifications:', e)
    return new Response(JSON.stringify({ error: 'falhou' }), { status: 500, headers: cors })
  }
})
