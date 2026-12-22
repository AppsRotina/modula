-- Controle de tempo das tarefas: Iniciar grava o começo (status 'doing'),
-- Concluir grava o fim e a duração em segundos.
ALTER TABLE public.cleaning_occurrences ADD COLUMN IF NOT EXISTS started_at timestamptz;
ALTER TABLE public.cleaning_occurrences ADD COLUMN IF NOT EXISTS duration_seconds integer
    CHECK (duration_seconds IS NULL OR duration_seconds >= 0);
ALTER TABLE public.cleaning_occurrences DROP CONSTRAINT IF EXISTS cleaning_occurrences_status_check;
ALTER TABLE public.cleaning_occurrences ADD CONSTRAINT cleaning_occurrences_status_check
    CHECK (status IN ('doing', 'done', 'skipped'));
NOTIFY pgrst, 'reload schema';
