-- Preço por kg, litro ou unidade a partir da nota fiscal.
-- 1) shopping_items guarda o conteúdo total comprado (em g, ml ou un) para calcular o preço base.
-- 2) lar_product_links lembra, por casa, que "OVOS BRANCOS SABOROVO C 20" é o alimento "Ovos" e quanto vem na embalagem.

ALTER TABLE public.shopping_items ADD COLUMN IF NOT EXISTS base_qty numeric;
ALTER TABLE public.shopping_items ADD COLUMN IF NOT EXISTS base_unit text CHECK (base_unit IN ('g', 'ml', 'un'));

CREATE TABLE IF NOT EXISTS public.lar_product_links (
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    product_key text NOT NULL,            -- nome do produto na nota, sem acento e em minúsculas
    food_id integer,                      -- alimento da TACO (lar_foods)
    pack_qty numeric CHECK (pack_qty > 0),-- conteúdo de 1 embalagem
    pack_unit text CHECK (pack_unit IN ('g', 'ml', 'un')),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (organization_id, product_key)
);

ALTER TABLE public.lar_product_links ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS lar_product_links_member ON public.lar_product_links;
CREATE POLICY lar_product_links_member ON public.lar_product_links FOR ALL TO authenticated
    USING (public.is_member_of(organization_id)) WITH CHECK (public.is_member_of(organization_id));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lar_product_links TO authenticated;
