-- LAR: prato simples no cardápio (alimentos escolhidos por grupo: arroz, feijão, frango...)
ALTER TABLE public.meal_plan ADD COLUMN IF NOT EXISTS items text[]
    CHECK (items IS NULL OR cardinality(items) BETWEEN 1 AND 30);

NOTIFY pgrst, 'reload schema';
