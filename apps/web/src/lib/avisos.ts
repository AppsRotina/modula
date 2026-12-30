/** Avisos no celular (Web Push): ligar, desligar e guardar as escolhas. */
import { supabase } from './supabase';
import { VAPID_PUBLIC_KEY } from './vapid';

export type Escolhas = { manha: boolean; noite: boolean; lista: boolean; teste: boolean };
export type Inscricao = { id: string; endpoint: string; avisos: Escolhas; hora_manha: number; hora_noite: number };

export const suportaAvisos = () => typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!VAPID_PUBLIC_KEY;
/** iPhone só aceita avisos com o app instalado na tela inicial. */
export const ehIphoneNoNavegador = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !(window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone);

export function registrarServiceWorker() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => undefined);
}

const chave = (b64: string) => {
  const s = atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

async function assinaturaAtual(): Promise<PushSubscription | null> {
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

export async function carregarInscricao(): Promise<Inscricao | null> {
  if (!suportaAvisos() || Notification.permission !== 'granted') return null;
  const s = await assinaturaAtual();
  if (!s) return null;
  const { data } = await supabase.from('lar_push_subscriptions').select('id, endpoint, avisos, hora_manha, hora_noite').eq('endpoint', s.endpoint).maybeSingle();
  return (data as Inscricao | null) ?? null;
}

export async function ligarAvisos(organizationId: string): Promise<Inscricao> {
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('Você não permitiu os avisos. Libere nas configurações do celular: Notificações → Lar Planejado.');
  const reg = await navigator.serviceWorker.ready;
  const s = (await reg.pushManager.getSubscription()) ?? await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chave(VAPID_PUBLIC_KEY) });
  const j = s.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
  const fuso = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo';
  const { data, error } = await supabase.from('lar_push_subscriptions')
    .upsert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, organization_id: organizationId, fuso }, { onConflict: 'endpoint' })
    .select('id, endpoint, avisos, hora_manha, hora_noite').single();
  if (error) throw new Error(`Não consegui ligar os avisos. Detalhe: ${error.message}`);
  return data as Inscricao;
}

export async function desligarAvisos(): Promise<void> {
  const s = await assinaturaAtual();
  if (!s) return;
  await supabase.from('lar_push_subscriptions').delete().eq('endpoint', s.endpoint);
  await s.unsubscribe();
}

export async function salvarEscolhas(id: string, mud: Partial<Pick<Inscricao, 'avisos' | 'hora_manha' | 'hora_noite'>>) {
  const { error } = await supabase.from('lar_push_subscriptions').update(mud).eq('id', id);
  if (error) throw new Error(`Não consegui salvar. Detalhe: ${error.message}`);
}

export async function enviarTeste(endpoint: string) {
  const r = await supabase.functions.invoke('send-notifications', { body: { teste: endpoint } });
  if (r.error) throw new Error('Não consegui mandar o aviso de teste agora.');
}
