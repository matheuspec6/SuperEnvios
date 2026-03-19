-- 1. Força recarga do cache inicial para limpar estados inconsistentes
NOTIFY pgrst, 'reload schema';

-- 2. Garante que a tabela app_settings existe
CREATE TABLE IF NOT EXISTS public.app_settings ( 
    key text NOT NULL PRIMARY KEY, 
    value text, 
    updated_at timestamp with time zone DEFAULT now() 
); 

-- 3. Garante permissões e RLS
ALTER TABLE public.app_settings DISABLE ROW LEVEL SECURITY;
GRANT ALL ON public.app_settings TO anon, authenticated, service_role;

-- 4. Configura Realtime
ALTER TABLE public.app_settings REPLICA IDENTITY FULL;

DO $$ 
BEGIN 
    -- Verifica se já está na publicação para evitar erro
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'app_settings') THEN 
        ALTER PUBLICATION supabase_realtime ADD TABLE public.app_settings; 
    END IF; 
END $$;

-- 5. Força recarga do cache FINAL (Essencial para o erro desaparecer)
NOTIFY pgrst, 'reload schema';