-- =============================================================================
-- LAR: PACOTES DE RECEITAS (compra única, liberada para a casa toda)
-- lar_products: o que se vende (o preço vale só aqui e na Edge Function buy-pack).
-- lar_purchases: compras da casa. Só a Edge Function (service role) grava; a casa só lê.
-- lar_pack_recipes: a vitrine (nome, foto do prato em texto, calorias) — todos veem.
-- lar_pack_recipe_content: ingredientes, modo de preparo e dicas — só quem comprou vê.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.lar_products (
    key     text PRIMARY KEY,
    name    text NOT NULL,
    price   numeric(10,2) NOT NULL CHECK (price > 0),
    active  boolean NOT NULL DEFAULT true
);
INSERT INTO public.lar_products (key, name, price) VALUES ('receitas_saudaveis', 'Receitas Saudáveis', 39.90)
ON CONFLICT (key) DO UPDATE SET name = EXCLUDED.name, price = EXCLUDED.price;

ALTER TABLE public.lar_products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS lar_products_read ON public.lar_products;
CREATE POLICY lar_products_read ON public.lar_products FOR SELECT TO authenticated USING (true);
GRANT SELECT ON public.lar_products TO authenticated;

CREATE TABLE IF NOT EXISTS public.lar_purchases (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id  uuid NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
    product          text NOT NULL REFERENCES public.lar_products (key),
    status           text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'refunded')),
    amount           numeric(10,2),
    mp_preference_id text,
    mp_payment_id    text,
    buyer_id         uuid REFERENCES auth.users (id) ON DELETE SET NULL,
    created_at       timestamptz NOT NULL DEFAULT now(),
    paid_at          timestamptz,
    UNIQUE (organization_id, product)
);

ALTER TABLE public.lar_purchases ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS lar_purchases_member_read ON public.lar_purchases;
CREATE POLICY lar_purchases_member_read ON public.lar_purchases FOR SELECT TO authenticated
    USING (public.is_member_of(organization_id));
GRANT SELECT ON public.lar_purchases TO authenticated;
-- sem INSERT/UPDATE para authenticated: só o servidor confirma pagamento

-- A casa ativa tem o produto?
CREATE OR REPLACE FUNCTION public.lar_owns(_organization_id uuid, _product text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
    SELECT public.is_member_of(_organization_id) AND EXISTS (
        SELECT 1 FROM public.lar_purchases p
         WHERE p.organization_id = _organization_id AND p.product = _product AND p.status = 'approved');
$$;
REVOKE ALL ON FUNCTION public.lar_owns(uuid, text) FROM public;
GRANT EXECUTE ON FUNCTION public.lar_owns(uuid, text) TO authenticated;

CREATE TABLE IF NOT EXISTS public.lar_pack_recipes (
    id            text PRIMARY KEY,
    product       text NOT NULL REFERENCES public.lar_products (key),
    position      smallint NOT NULL DEFAULT 0,
    name          text NOT NULL,
    category      text NOT NULL,
    servings      smallint NOT NULL,
    prep_minutes  smallint,
    cook_minutes  smallint,
    difficulty    text,
    tags          text[] NOT NULL DEFAULT '{}',
    summary       text,
    kcal_portion  smallint
);
CREATE INDEX IF NOT EXISTS lar_pack_recipes_product ON public.lar_pack_recipes (product, position);

CREATE TABLE IF NOT EXISTS public.lar_pack_recipe_content (
    recipe_id    text PRIMARY KEY REFERENCES public.lar_pack_recipes (id) ON DELETE CASCADE,
    steps        text NOT NULL,
    tips         text,
    ingredients  jsonb NOT NULL
);

ALTER TABLE public.lar_pack_recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lar_pack_recipe_content ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS lar_pack_recipes_read ON public.lar_pack_recipes;
CREATE POLICY lar_pack_recipes_read ON public.lar_pack_recipes FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS lar_pack_content_buyers ON public.lar_pack_recipe_content;
CREATE POLICY lar_pack_content_buyers ON public.lar_pack_recipe_content FOR SELECT TO authenticated
    USING (EXISTS (
        SELECT 1 FROM public.lar_pack_recipes r
          JOIN public.lar_purchases p ON p.product = r.product AND p.status = 'approved'
         WHERE r.id = recipe_id AND public.is_member_of(p.organization_id)));
GRANT SELECT ON public.lar_pack_recipes, public.lar_pack_recipe_content TO authenticated;

NOTIFY pgrst, 'reload schema';
