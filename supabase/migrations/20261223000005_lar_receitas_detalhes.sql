-- Receitas: tempo de cozimento, dificuldade, dicas e etiquetas (vegetariana, sem glúten...).
ALTER TABLE public.recipes ADD COLUMN IF NOT EXISTS cook_minutes smallint CHECK (cook_minutes IS NULL OR cook_minutes BETWEEN 1 AND 1440);
ALTER TABLE public.recipes ADD COLUMN IF NOT EXISTS difficulty text CHECK (difficulty IS NULL OR difficulty IN ('facil', 'media', 'dificil'));
ALTER TABLE public.recipes ADD COLUMN IF NOT EXISTS tips text CHECK (tips IS NULL OR char_length(tips) <= 2000);
ALTER TABLE public.recipes ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';

CREATE OR REPLACE FUNCTION public.lar_save_recipe(_organization_id uuid, _recipe jsonb, _ingredients jsonb)
RETURNS uuid
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
    _id uuid := NULLIF(_recipe->>'id', '')::uuid;
    _tags text[] := COALESCE(ARRAY(SELECT jsonb_array_elements_text(COALESCE(_recipe->'tags', '[]'::jsonb))), '{}');
BEGIN
    IF NOT public.is_member_of(_organization_id) THEN
        RAISE EXCEPTION 'not a member';
    END IF;
    IF _id IS NULL THEN
        INSERT INTO public.recipes (organization_id, name, category, servings, prep_minutes, cook_minutes, difficulty, steps, tips, tags, favorite)
        VALUES (_organization_id, _recipe->>'name', COALESCE(_recipe->>'category', 'principal'),
                COALESCE((_recipe->>'servings')::smallint, 4), NULLIF(_recipe->>'prep_minutes', '')::smallint,
                NULLIF(_recipe->>'cook_minutes', '')::smallint, NULLIF(_recipe->>'difficulty', ''),
                NULLIF(_recipe->>'steps', ''), NULLIF(_recipe->>'tips', ''), _tags, COALESCE((_recipe->>'favorite')::boolean, false))
        RETURNING id INTO _id;
    ELSE
        UPDATE public.recipes SET
            name = _recipe->>'name', category = COALESCE(_recipe->>'category', 'principal'),
            servings = COALESCE((_recipe->>'servings')::smallint, 4), prep_minutes = NULLIF(_recipe->>'prep_minutes', '')::smallint,
            cook_minutes = NULLIF(_recipe->>'cook_minutes', '')::smallint, difficulty = NULLIF(_recipe->>'difficulty', ''),
            steps = NULLIF(_recipe->>'steps', ''), tips = NULLIF(_recipe->>'tips', ''), tags = _tags,
            favorite = COALESCE((_recipe->>'favorite')::boolean, false), updated_at = now()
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
