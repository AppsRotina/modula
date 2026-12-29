-- Limite de 3 pessoas por casa (contando quem criou).
-- Convites pendentes e ainda válidos ocupam vaga, para não passar do limite quando todos aceitarem.

CREATE OR REPLACE FUNCTION public.lar_limite_pessoas()
RETURNS integer LANGUAGE sql IMMUTABLE AS $$ SELECT 3 $$;

CREATE OR REPLACE FUNCTION public.lar_guard_limite_membros()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
    PERFORM pg_advisory_xact_lock(hashtext('casa:' || NEW.organization_id::text));
    IF (SELECT count(*) FROM public.organization_members m WHERE m.organization_id = NEW.organization_id)
       >= public.lar_limite_pessoas() THEN
        RAISE EXCEPTION 'house_full' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS lar_limite_membros ON public.organization_members;
CREATE TRIGGER lar_limite_membros
    BEFORE INSERT ON public.organization_members
    FOR EACH ROW EXECUTE FUNCTION public.lar_guard_limite_membros();

CREATE OR REPLACE FUNCTION public.lar_guard_limite_convites()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
    IF NEW.status <> 'pending' THEN RETURN NEW; END IF;
    PERFORM pg_advisory_xact_lock(hashtext('casa:' || NEW.organization_id::text));
    IF (SELECT count(*) FROM public.organization_members m WHERE m.organization_id = NEW.organization_id)
     + (SELECT count(*) FROM public.invitations i
         WHERE i.organization_id = NEW.organization_id AND i.status = 'pending' AND i.expires_at > now())
       >= public.lar_limite_pessoas() THEN
        RAISE EXCEPTION 'house_full' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS lar_limite_convites ON public.invitations;
CREATE TRIGGER lar_limite_convites
    BEFORE INSERT ON public.invitations
    FOR EACH ROW EXECUTE FUNCTION public.lar_guard_limite_convites();
