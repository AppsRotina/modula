-- Modo férias da casa: pausa tarefas e lembretes no período, sem contar como atraso.
ALTER TABLE public.organizations ADD COLUMN IF NOT EXISTS vacation_start date;
ALTER TABLE public.organizations ADD COLUMN IF NOT EXISTS vacation_end date;
ALTER TABLE public.organizations DROP CONSTRAINT IF EXISTS organizations_vacation_ok;
ALTER TABLE public.organizations ADD CONSTRAINT organizations_vacation_ok
    CHECK (vacation_start IS NULL OR vacation_end IS NULL OR vacation_end >= vacation_start);
-- quem pode editar a casa (dono e administrador, pela política organizations_update) pode ligar e desligar
GRANT UPDATE (vacation_start, vacation_end) ON public.organizations TO authenticated;
