-- =============================================================================
-- LAR: LISTA DE COMPRAS
-- Cada casa tem uma lista aberta. Ao "Finalizar compra", a lista é fechada com
-- o total esperado e o total pago (histórico para o controle mensal), e o que
-- não foi para a cesta passa para a próxima lista.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.shopping_lists (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
    status          text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done')),
    store           text CHECK (store IS NULL OR char_length(store) <= 60),
    total_expected  numeric(12,2),
    total_paid      numeric(12,2),
    created_at      timestamptz NOT NULL DEFAULT now(),
    finished_at     timestamptz,
    finished_by     uuid REFERENCES auth.users (id) ON DELETE SET NULL
);
-- só uma lista aberta por casa
CREATE UNIQUE INDEX IF NOT EXISTS shopping_lists_one_open ON public.shopping_lists (organization_id) WHERE status = 'open';
CREATE INDEX IF NOT EXISTS shopping_lists_org ON public.shopping_lists (organization_id, finished_at);

CREATE TABLE IF NOT EXISTS public.shopping_items (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
    list_id         uuid NOT NULL REFERENCES public.shopping_lists (id) ON DELETE CASCADE,
    name            text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 80),
    category        text NOT NULL DEFAULT 'outros' CHECK (char_length(category) BETWEEN 1 AND 40),
    quantity        numeric(10,3) NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit            text NOT NULL DEFAULT 'un' CHECK (char_length(unit) BETWEEN 1 AND 10),
    expected_price  numeric(12,2) CHECK (expected_price IS NULL OR expected_price >= 0),  -- preço unitário esperado
    paid_price      numeric(12,2) CHECK (paid_price IS NULL OR paid_price >= 0),          -- total pago pelo item
    in_cart         boolean NOT NULL DEFAULT false,
    note            text CHECK (note IS NULL OR char_length(note) <= 120),
    created_by      uuid DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS shopping_items_list ON public.shopping_items (list_id);

ALTER TABLE public.shopping_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shopping_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS shopping_lists_member ON public.shopping_lists;
CREATE POLICY shopping_lists_member ON public.shopping_lists FOR ALL TO authenticated
    USING (public.is_member_of(organization_id)) WITH CHECK (public.is_member_of(organization_id));
DROP POLICY IF EXISTS shopping_items_member ON public.shopping_items;
CREATE POLICY shopping_items_member ON public.shopping_items FOR ALL TO authenticated
    USING (public.is_member_of(organization_id)) WITH CHECK (public.is_member_of(organization_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.shopping_lists, public.shopping_items TO authenticated;

-- Finalizar compra: fecha a lista aberta com os totais, abre uma nova e leva
-- para ela os itens que não foram para a cesta. Tudo numa transação.
CREATE OR REPLACE FUNCTION public.lar_finish_shopping(_organization_id uuid, _store text DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
    _old uuid;
    _new uuid;
BEGIN
    IF NOT public.is_member_of(_organization_id) THEN
        RAISE EXCEPTION 'not a member';
    END IF;
    SELECT id INTO _old FROM public.shopping_lists
     WHERE organization_id = _organization_id AND status = 'open' FOR UPDATE;
    IF _old IS NULL THEN
        RAISE EXCEPTION 'no open list';
    END IF;

    UPDATE public.shopping_lists l SET
        status = 'done', finished_at = now(), finished_by = auth.uid(),
        store = NULLIF(btrim(_store), ''),
        total_expected = (SELECT sum(i.quantity * i.expected_price) FROM public.shopping_items i WHERE i.list_id = _old AND i.in_cart),
        total_paid     = (SELECT sum(i.paid_price) FROM public.shopping_items i WHERE i.list_id = _old AND i.in_cart)
     WHERE l.id = _old;

    INSERT INTO public.shopping_lists (organization_id) VALUES (_organization_id) RETURNING id INTO _new;
    UPDATE public.shopping_items SET list_id = _new WHERE list_id = _old AND NOT in_cart;
    RETURN _new;
END $$;
REVOKE ALL ON FUNCTION public.lar_finish_shopping(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lar_finish_shopping(uuid, text) TO authenticated;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'shopping_lists') THEN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.shopping_lists;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'shopping_items') THEN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.shopping_items;
        END IF;
    END IF;
END $$;

NOTIFY pgrst, 'reload schema';
