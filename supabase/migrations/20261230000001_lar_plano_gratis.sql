-- Plano grátis: depois do teste, sem assinatura, a casa fica com 1 pessoa (não convida ninguém).
-- Mesma regra do app (planAllowsWriting em OrgProvider.tsx).

CREATE OR REPLACE FUNCTION public.lar_casa_paga(_org uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    SELECT CASE
        WHEN o.plan_type = 'modula' THEN
            o.subscription_status = 'active'
            OR (o.subscription_status = 'canceled' AND o.next_billing_date IS NOT NULL AND o.next_billing_date >= current_date)
        WHEN o.plan_type = 'trial' THEN o.trial_ends_at IS NULL OR o.trial_ends_at > now()
        ELSE false
    END
    FROM public.organizations o WHERE o.id = _org
$$;

CREATE OR REPLACE FUNCTION public.lar_guard_limite_convites()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
    IF NEW.status <> 'pending' THEN RETURN NEW; END IF;
    IF NOT coalesce(public.lar_casa_paga(NEW.organization_id), false) THEN
        RAISE EXCEPTION 'plan_free' USING ERRCODE = 'P0001';
    END IF;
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
