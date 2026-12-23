-- =============================================================================
-- LAR: CARDÁPIO
-- Cada linha é uma refeição de um dia: uma receita da casa (com quantas porções)
-- ou um texto livre ("Pizza", "Comer fora").
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.meal_plan (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
    day             date NOT NULL,
    meal            text NOT NULL CHECK (meal IN ('cafe', 'almoco', 'lanche', 'jantar', 'ceia')),
    recipe_id       uuid REFERENCES public.recipes (id) ON DELETE CASCADE,
    free_text       text CHECK (free_text IS NULL OR char_length(btrim(free_text)) BETWEEN 1 AND 80),
    servings        smallint NOT NULL DEFAULT 1 CHECK (servings BETWEEN 1 AND 100),
    created_by      uuid DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    CHECK ((recipe_id IS NOT NULL) <> (free_text IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS meal_plan_org_day ON public.meal_plan (organization_id, day);

ALTER TABLE public.meal_plan ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS meal_plan_member ON public.meal_plan;
CREATE POLICY meal_plan_member ON public.meal_plan FOR ALL TO authenticated
    USING (public.is_member_of(organization_id)) WITH CHECK (public.is_member_of(organization_id));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.meal_plan TO authenticated;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
       AND NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'meal_plan') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.meal_plan;
    END IF;
END $$;

NOTIFY pgrst, 'reload schema';
