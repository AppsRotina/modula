-- Avisos no celular (push): quem recebe, quais avisos e em que horário; registro do que já foi enviado.
-- Só acrescenta: não muda nenhuma tabela existente.

CREATE TABLE IF NOT EXISTS public.lar_push_subscriptions (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE CASCADE,
    organization_id  uuid NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
    endpoint         text NOT NULL UNIQUE CHECK (char_length(endpoint) BETWEEN 10 AND 1000),
    p256dh           text NOT NULL CHECK (char_length(p256dh) <= 200),
    auth             text NOT NULL CHECK (char_length(auth) <= 100),
    avisos           jsonb NOT NULL DEFAULT '{"manha": true, "noite": true, "lista": true, "teste": true}',
    hora_manha       smallint NOT NULL DEFAULT 7 CHECK (hora_manha BETWEEN 0 AND 23),
    hora_noite       smallint NOT NULL DEFAULT 20 CHECK (hora_noite BETWEEN 0 AND 23),
    fuso             text NOT NULL DEFAULT 'America/Sao_Paulo' CHECK (char_length(fuso) <= 60),
    lista_vista_em   timestamptz NOT NULL DEFAULT now(),
    created_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lar_push_subs_org ON public.lar_push_subscriptions (organization_id);

ALTER TABLE public.lar_push_subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS lar_push_subs_own ON public.lar_push_subscriptions;
CREATE POLICY lar_push_subs_own ON public.lar_push_subscriptions FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid() AND public.is_member_of(organization_id));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lar_push_subscriptions TO authenticated;

-- O que já foi enviado (para nunca mandar o mesmo aviso duas vezes). Só o servidor lê e grava.
CREATE TABLE IF NOT EXISTS public.lar_push_log (
    subscription_id  uuid NOT NULL REFERENCES public.lar_push_subscriptions (id) ON DELETE CASCADE,
    kind             text NOT NULL,
    ref              text NOT NULL,
    sent_at          timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (subscription_id, kind, ref)
);
ALTER TABLE public.lar_push_log ENABLE ROW LEVEL SECURITY;

-- Relógio: a cada 15 minutos o banco chama a função que envia os avisos.
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;
SELECT cron.unschedule('lar-avisos') WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'lar-avisos');
SELECT cron.schedule('lar-avisos', '*/15 * * * *', $$
  SELECT net.http_post(
    url := 'https://ecibpnkspqduadddrvws.supabase.co/functions/v1/send-notifications',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb
  );
$$);
