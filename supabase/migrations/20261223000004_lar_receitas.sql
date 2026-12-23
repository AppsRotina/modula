-- =============================================================================
-- LAR: RECEITAS
-- Receitas da casa com ingredientes ligados aos alimentos da TACO (lar_foods).
-- "grams" guarda o peso aproximado do ingrediente, usado para nutrientes e custo.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.recipes (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
    name            text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
    category        text NOT NULL DEFAULT 'principal' CHECK (char_length(category) BETWEEN 1 AND 30),
    servings        smallint NOT NULL DEFAULT 4 CHECK (servings BETWEEN 1 AND 100),
    prep_minutes    smallint CHECK (prep_minutes IS NULL OR prep_minutes BETWEEN 1 AND 1440),
    steps           text CHECK (steps IS NULL OR char_length(steps) <= 8000),
    favorite        boolean NOT NULL DEFAULT false,
    created_by      uuid DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS recipes_org ON public.recipes (organization_id);

CREATE TABLE IF NOT EXISTS public.recipe_ingredients (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
    recipe_id       uuid NOT NULL REFERENCES public.recipes (id) ON DELETE CASCADE,
    position        smallint NOT NULL DEFAULT 0,
    food_id         integer REFERENCES public.lar_foods (id) ON DELETE SET NULL,
    name            text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
    quantity        numeric(10,3) NOT NULL CHECK (quantity > 0),
    unit            text NOT NULL CHECK (char_length(unit) BETWEEN 1 AND 20),
    grams           numeric(10,2) CHECK (grams IS NULL OR grams >= 0),
    note            text CHECK (note IS NULL OR char_length(note) <= 120)
);
CREATE INDEX IF NOT EXISTS recipe_ingredients_recipe ON public.recipe_ingredients (recipe_id, position);

ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_ingredients ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS recipes_member ON public.recipes;
CREATE POLICY recipes_member ON public.recipes FOR ALL TO authenticated
    USING (public.is_member_of(organization_id)) WITH CHECK (public.is_member_of(organization_id));
DROP POLICY IF EXISTS recipe_ingredients_member ON public.recipe_ingredients;
CREATE POLICY recipe_ingredients_member ON public.recipe_ingredients FOR ALL TO authenticated
    USING (public.is_member_of(organization_id)) WITH CHECK (public.is_member_of(organization_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.recipes, public.recipe_ingredients TO authenticated;

-- Salva a receita e troca todos os ingredientes de uma vez (numa transação).
CREATE OR REPLACE FUNCTION public.lar_save_recipe(_organization_id uuid, _recipe jsonb, _ingredients jsonb)
RETURNS uuid
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
    _id uuid := NULLIF(_recipe->>'id', '')::uuid;
BEGIN
    IF NOT public.is_member_of(_organization_id) THEN
        RAISE EXCEPTION 'not a member';
    END IF;
    IF _id IS NULL THEN
        INSERT INTO public.recipes (organization_id, name, category, servings, prep_minutes, steps, favorite)
        VALUES (_organization_id, _recipe->>'name', COALESCE(_recipe->>'category', 'principal'),
                COALESCE((_recipe->>'servings')::smallint, 4), NULLIF(_recipe->>'prep_minutes', '')::smallint,
                NULLIF(_recipe->>'steps', ''), COALESCE((_recipe->>'favorite')::boolean, false))
        RETURNING id INTO _id;
    ELSE
        UPDATE public.recipes SET
            name = _recipe->>'name', category = COALESCE(_recipe->>'category', 'principal'),
            servings = COALESCE((_recipe->>'servings')::smallint, 4), prep_minutes = NULLIF(_recipe->>'prep_minutes', '')::smallint,
            steps = NULLIF(_recipe->>'steps', ''), favorite = COALESCE((_recipe->>'favorite')::boolean, false), updated_at = now()
         WHERE id = _id AND organization_id = _organization_id;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'recipe not found';
        END IF;
        DELETE FROM public.recipe_ingredients WHERE recipe_id = _id;
    END IF;

    INSERT INTO public.recipe_ingredients (organization_id, recipe_id, position, food_id, name, quantity, unit, grams, note)
    SELECT _organization_id, _id, (x.ord - 1)::smallint, NULLIF(x.v->>'food_id', '')::integer, x.v->>'name',
           (x.v->>'quantity')::numeric, x.v->>'unit', NULLIF(x.v->>'grams', '')::numeric, NULLIF(x.v->>'note', '')
      FROM jsonb_array_elements(COALESCE(_ingredients, '[]'::jsonb)) WITH ORDINALITY AS x(v, ord);
    RETURN _id;
END $$;
REVOKE ALL ON FUNCTION public.lar_save_recipe(uuid, jsonb, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lar_save_recipe(uuid, jsonb, jsonb) TO authenticated;

NOTIFY pgrst, 'reload schema';
