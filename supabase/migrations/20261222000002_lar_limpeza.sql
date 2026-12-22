-- =============================================================================
-- LAR: LIMPEZA
-- Tarefas da casa (com frequência) e o registro do que foi feito ou dispensado.
-- As ocorrências futuras não são gravadas: o app calcula a partir da frequência.
-- Só vira linha em cleaning_occurrences o dia que alguém concluiu ou dispensou.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.cleaning_tasks (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
    room            text NOT NULL CHECK (char_length(room) BETWEEN 1 AND 40),
    name            text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 80),
    frequency       text NOT NULL CHECK (frequency IN ('once', 'daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly')),
    weekdays        smallint[] NOT NULL DEFAULT '{}',          -- 0 = domingo ... 6 = sábado (semanal e quinzenal)
    start_date      date NOT NULL DEFAULT current_date,
    reminder_time   time,
    assignee        uuid REFERENCES auth.users (id) ON DELETE SET NULL,
    catalog_key     text,                                      -- veio da Biblioteca (para marcar como já adicionada)
    created_by      uuid DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS cleaning_tasks_org ON public.cleaning_tasks (organization_id);

CREATE TABLE IF NOT EXISTS public.cleaning_occurrences (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
    task_id         uuid NOT NULL REFERENCES public.cleaning_tasks (id) ON DELETE CASCADE,
    due_date        date NOT NULL,
    status          text NOT NULL CHECK (status IN ('done', 'skipped')),
    done_at         timestamptz NOT NULL DEFAULT now(),
    done_by         uuid DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE SET NULL,
    on_time         boolean NOT NULL DEFAULT false,
    UNIQUE (task_id, due_date)
);
CREATE INDEX IF NOT EXISTS cleaning_occ_org_date ON public.cleaning_occurrences (organization_id, due_date);

ALTER TABLE public.cleaning_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cleaning_occurrences ENABLE ROW LEVEL SECURITY;

-- tudo da casa é de todos os membros da casa
DROP POLICY IF EXISTS cleaning_tasks_member ON public.cleaning_tasks;
CREATE POLICY cleaning_tasks_member ON public.cleaning_tasks FOR ALL TO authenticated
    USING (public.is_member_of(organization_id)) WITH CHECK (public.is_member_of(organization_id));
DROP POLICY IF EXISTS cleaning_occ_member ON public.cleaning_occurrences;
CREATE POLICY cleaning_occ_member ON public.cleaning_occurrences FOR ALL TO authenticated
    USING (public.is_member_of(organization_id)) WITH CHECK (public.is_member_of(organization_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.cleaning_tasks, public.cleaning_occurrences TO authenticated;

-- nomes dos membros da casa (para "quem fez" e estatística por pessoa)
CREATE OR REPLACE FUNCTION public.lar_house_members(_organization_id uuid)
RETURNS TABLE (user_id uuid, display_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
    SELECT m.user_id, COALESCE(NULLIF(btrim(p.full_name), ''), split_part(p.email::text, '@', 1))
      FROM public.organization_members m
      JOIN public.profiles p ON p.id = m.user_id
     WHERE m.organization_id = _organization_id
       AND public.is_member_of(_organization_id);
$$;
REVOKE ALL ON FUNCTION public.lar_house_members(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lar_house_members(uuid) TO authenticated;

-- sincronização ao vivo entre os membros da casa
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'cleaning_tasks') THEN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.cleaning_tasks;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'cleaning_occurrences') THEN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.cleaning_occurrences;
        END IF;
    END IF;
END $$;
