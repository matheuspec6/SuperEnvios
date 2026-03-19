-- Configurações Iniciais
SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

-- Limpeza (Opcional - garante que não haja conflitos se rodar em banco sujo)
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;
COMMENT ON SCHEMA public IS 'standard public schema';
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO anon;
GRANT ALL ON SCHEMA public TO authenticated;
GRANT ALL ON SCHEMA public TO service_role;

-- Types (Enums)
CREATE TYPE public.campaign_status AS ENUM (
    'rascunho',
    'agendado',
    'processando',
    'concluido',
    'falhou',
    'cancelado',
    'excluido'
);

CREATE TYPE public.lead_status AS ENUM (
    'pendente',
    'agendado',
    'enviado',
    'falhou'
);

CREATE TYPE public.message_state AS ENUM (
    'Delivered',
    'Read'
);

-- Funções Auxiliares
CREATE FUNCTION public.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- Tabelas Core

-- Cria a tabela de configurações se não existir 
CREATE TABLE IF NOT EXISTS public.app_settings ( 
    key text NOT NULL PRIMARY KEY, 
    value text, 
    updated_at timestamp with time zone DEFAULT now() 
); 

-- Habilita Realtime para a tabela 
ALTER TABLE public.app_settings REPLICA IDENTITY FULL; 

-- Adiciona à publicação do Realtime (se já não estiver) 
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'app_settings') THEN 
        ALTER PUBLICATION supabase_realtime ADD TABLE public.app_settings; 
    END IF; 
END $$; 

-- Garante permissões de acesso 
GRANT ALL ON public.app_settings TO anon, authenticated, service_role; 

-- Força atualização do cache do PostgREST 
NOTIFY pgrst, 'reload schema';

CREATE TABLE public.contacts (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    name text,
    phone text NOT NULL UNIQUE,
    email text,
    chatwoot_id text, -- Adicionado via migração
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_contacts_chatwoot_id ON public.contacts(chatwoot_id);

CREATE TABLE public.tags (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    name text NOT NULL,
    description text,
    color text DEFAULT '#000000'::text,
    chatwoot_label_id text, -- Adicionado via migração
    created_at timestamp with time zone DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_tags_chatwoot_label_id ON public.tags(chatwoot_label_id);

ALTER TABLE public.tags REPLICA IDENTITY FULL;
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'tags') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.tags;
    END IF;
END $$;

CREATE TABLE public.contact_tags (
    contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
    tag_id uuid NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
    assigned_at timestamp with time zone DEFAULT now(),
    PRIMARY KEY (contact_id, tag_id)
);

CREATE TABLE public.message_templates (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    name text NOT NULL,
    category text DEFAULT 'Marketing'::text,
    content text,
    type text DEFAULT 'text'::text,
    status text DEFAULT 'active'::text,
    track_response boolean DEFAULT false, -- Adicionado via migração
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    last_modified timestamp with time zone DEFAULT now(),
    sent_count integer DEFAULT 0,
    open_count integer DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_message_templates_status ON public.message_templates USING btree (status);
COMMENT ON COLUMN public.message_templates.track_response IS 'Se verdadeiro, indica que o sistema deve aguardar e processar a resposta deste modelo na automação';

CREATE TABLE public.campaigns (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    name text NOT NULL,
    start_date timestamp with time zone,
    end_date timestamp with time zone,
    message_template text,
    message_template_id uuid REFERENCES public.message_templates(id) ON DELETE SET NULL,
    settings jsonb,
    status public.campaign_status DEFAULT 'rascunho'::public.campaign_status,
    created_at timestamp with time zone DEFAULT now(),
    deleted_at timestamp with time zone,
    canceled_at timestamp with time zone,
    CONSTRAINT campaigns_dates_chk CHECK (((end_date IS NULL) OR (start_date IS NULL) OR (end_date >= start_date)))
);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON public.campaigns USING btree (status);

ALTER TABLE public.campaigns REPLICA IDENTITY FULL;
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'campaigns') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.campaigns;
    END IF;
END $$;

CREATE TABLE public.leads (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    campaign_id uuid REFERENCES public.campaigns(id) ON DELETE CASCADE,
    contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
    name text,
    phone text,
    custom_fields jsonb,
    status public.lead_status DEFAULT 'pendente'::public.lead_status,
    scheduled_at timestamp with time zone,
    sent_at timestamp with time zone,
    error_reason text,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT leads_campaign_phone_unique UNIQUE (campaign_id, phone)
);
CREATE INDEX IF NOT EXISTS idx_leads_campaign_id ON public.leads USING btree (campaign_id);
CREATE INDEX IF NOT EXISTS idx_leads_campaign_status ON public.leads USING btree (campaign_id, status);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads USING btree (status);

ALTER TABLE public.leads REPLICA IDENTITY FULL;
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'leads') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.leads;
    END IF;
END $$;

CREATE TABLE public.channels (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    name text NOT NULL UNIQUE,
    description text,
    status text DEFAULT 'disconnected'::text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.messages_update (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
    campaign_id uuid REFERENCES public.campaigns(id) ON DELETE SET NULL,
    phone text,
    chat_id text,
    sender_id text,
    message_id text,
    state text,
    instance_name text,
    owner text,
    event_type text,
    event_timestamp timestamp with time zone,
    created_at timestamp with time zone DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_messages_update_campaign_id ON public.messages_update USING btree (campaign_id);
CREATE INDEX IF NOT EXISTS idx_messages_update_event_type ON public.messages_update USING btree (event_type);
CREATE UNIQUE INDEX IF NOT EXISTS idx_messages_update_message_id_state ON public.messages_update USING btree (message_id, state);
CREATE INDEX IF NOT EXISTS idx_messages_update_phone ON public.messages_update USING btree (phone);

ALTER TABLE public.messages_update REPLICA IDENTITY FULL;
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'messages_update') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.messages_update;
    END IF;
END $$;

CREATE TABLE public.webhook_teste2_messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
    campaign_id uuid REFERENCES public.campaigns(id) ON DELETE SET NULL,
    phone text,
    chat_id text,
    message_id text UNIQUE,
    parent_message_id text,
    convert_options text,
    vote text,
    owner text,
    source text,
    instance_name text,
    event_type text DEFAULT 'messages'::text,
    created_at timestamp with time zone DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_webhook_teste2_messages_campaign_id ON public.webhook_teste2_messages USING btree (campaign_id);
CREATE INDEX IF NOT EXISTS idx_webhook_teste2_messages_contact_id ON public.webhook_teste2_messages USING btree (contact_id);
CREATE INDEX IF NOT EXISTS idx_webhook_teste2_messages_event_type ON public.webhook_teste2_messages USING btree (event_type);
CREATE INDEX IF NOT EXISTS idx_webhook_teste2_messages_instance_name ON public.webhook_teste2_messages USING btree (instance_name);
CREATE INDEX IF NOT EXISTS idx_webhook_teste2_messages_message_id ON public.webhook_teste2_messages USING btree (message_id);
CREATE INDEX IF NOT EXISTS idx_webhook_teste2_messages_parent_message_id ON public.webhook_teste2_messages USING btree (parent_message_id);
CREATE INDEX IF NOT EXISTS idx_webhook_teste2_messages_phone ON public.webhook_teste2_messages USING btree (phone);

ALTER TABLE public.webhook_teste2_messages REPLICA IDENTITY FULL;
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'webhook_teste2_messages') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.webhook_teste2_messages;
    END IF;
END $$;

-- Views

CREATE VIEW public.campaign_stats AS
 SELECT c.id AS campaign_id,
    count(l.id) AS total_leads,
    sum(
        CASE
            WHEN ((l.status)::text = ANY (ARRAY['pendente'::text, 'pending'::text])) THEN 1
            ELSE 0
        END) AS pending_count,
    sum(
        CASE
            WHEN ((l.status)::text = ANY (ARRAY['agendado'::text, 'scheduled'::text])) THEN 1
            ELSE 0
        END) AS scheduled_count,
    sum(
        CASE
            WHEN ((l.status)::text = ANY (ARRAY['enviado'::text, 'sent'::text])) THEN 1
            ELSE 0
        END) AS sent_count,
    sum(
        CASE
            WHEN ((l.status)::text = ANY (ARRAY['falhou'::text, 'failed'::text])) THEN 1
            ELSE 0
        END) AS failed_count
   FROM (public.campaigns c
     LEFT JOIN public.leads l ON ((l.campaign_id = c.id)))
  GROUP BY c.id;

-- Tabelas Kanban (Adicionadas via Migrations)

CREATE TABLE public.kanban_boards (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    name text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.kanban_columns (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    board_id uuid NOT NULL REFERENCES public.kanban_boards(id) ON DELETE CASCADE,
    name text NOT NULL,
    position integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_kanban_columns_board_id ON public.kanban_columns USING btree (board_id);
CREATE INDEX IF NOT EXISTS idx_kanban_columns_position ON public.kanban_columns USING btree (position);

CREATE TABLE public.kanban_cards (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    column_id uuid NOT NULL REFERENCES public.kanban_columns(id) ON DELETE CASCADE,
    content text NOT NULL,
    contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
    author text,
    emoji text,
    position integer DEFAULT 0 NOT NULL,
    priority text, -- Adicionado via migração
    created_at timestamp with time zone DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_kanban_cards_column_id ON public.kanban_cards USING btree (column_id);
CREATE INDEX IF NOT EXISTS idx_kanban_cards_contact_id ON public.kanban_cards USING btree (contact_id);
CREATE INDEX IF NOT EXISTS idx_kanban_cards_position ON public.kanban_cards USING btree (position);
CREATE INDEX IF NOT EXISTS idx_kanban_cards_priority ON public.kanban_cards(priority);

CREATE TABLE public.kanban_activities (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    card_id uuid NOT NULL REFERENCES public.kanban_cards(id) ON DELETE CASCADE,
    type text NOT NULL, -- 'note', 'file', 'chatwoot_message', 'chatwoot_schedule', 'log'
    content text,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_kanban_activities_card_id ON public.kanban_activities(card_id);

-- Tabelas Automação e Notificações (Adicionadas via Migrations)

CREATE TABLE public.notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    type text DEFAULT 'info'::text,
    title text,
    message text NOT NULL,
    is_read boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now(),
    metadata jsonb DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications USING btree (created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications USING btree (is_read);

CREATE TABLE public.automations (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    name text NOT NULL,
    description text,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.automation_rules (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    automation_id uuid NOT NULL REFERENCES public.automations(id) ON DELETE CASCADE,
    trigger_type text NOT NULL, -- 'message_viewed', 'message_replied'
    trigger_config jsonb DEFAULT '{}'::jsonb,
    action_type text NOT NULL, -- 'move_card', 'send_message'
    action_config jsonb DEFAULT '{}'::jsonb,
    position integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_automation_rules_automation_id ON public.automation_rules USING btree (automation_id);

-- Configurações de Segurança e Publicações

-- Disable RLS for ALL tables
ALTER TABLE public.app_settings DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.channels DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_tags DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_templates DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages_update DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_teste2_messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.kanban_boards DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.kanban_columns DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.kanban_cards DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.kanban_activities DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.automations DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_rules DISABLE ROW LEVEL SECURITY;

-- Permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

-- Realtime Publications
ALTER TABLE public.app_settings REPLICA IDENTITY FULL;
ALTER TABLE public.campaigns REPLICA IDENTITY FULL;
ALTER TABLE public.channels REPLICA IDENTITY FULL;
ALTER TABLE public.contact_tags REPLICA IDENTITY FULL;
ALTER TABLE public.contacts REPLICA IDENTITY FULL;
ALTER TABLE public.leads REPLICA IDENTITY FULL;
ALTER TABLE public.message_templates REPLICA IDENTITY FULL;
ALTER TABLE public.messages_update REPLICA IDENTITY FULL;
ALTER TABLE public.tags REPLICA IDENTITY FULL;
ALTER TABLE public.webhook_teste2_messages REPLICA IDENTITY FULL;
ALTER TABLE public.notifications REPLICA IDENTITY FULL;
ALTER TABLE public.kanban_boards REPLICA IDENTITY FULL;
ALTER TABLE public.kanban_columns REPLICA IDENTITY FULL;
ALTER TABLE public.kanban_cards REPLICA IDENTITY FULL;
ALTER TABLE public.kanban_activities REPLICA IDENTITY FULL;
ALTER TABLE public.automations REPLICA IDENTITY FULL;
ALTER TABLE public.automation_rules REPLICA IDENTITY FULL;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        CREATE PUBLICATION supabase_realtime;
    END IF;
END $$;

-- Adicionando tabelas à publicação realtime de forma segura
DO $$ 
DECLARE
    t text;
BEGIN 
    FOR t IN 
        SELECT unnest(ARRAY[
            'app_settings', 'campaigns', 'channels', 'contact_tags', 'contacts', 
            'leads', 'message_templates', 'messages_update', 'tags', 
            'webhook_teste2_messages', 'notifications', 'kanban_boards', 
            'kanban_columns', 'kanban_cards', 'kanban_activities', 
            'automations', 'automation_rules'
        ])
    LOOP
        IF NOT EXISTS (
            SELECT 1 FROM pg_publication_tables 
            WHERE pubname = 'supabase_realtime' AND tablename = t
        ) THEN 
            EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', t); 
        END IF;
    END LOOP;
END $$;

-- Fim do Schema

-- TRIGGERS DE ASSOCIAÇÃO AUTOMÁTICA DE CONTATOS

-- 1. Função para buscar ou criar contato e retornar ID
CREATE OR REPLACE FUNCTION public.get_or_create_contact(
    p_phone text,
    p_name text DEFAULT NULL
) RETURNS uuid AS $$
DECLARE
    v_contact_id uuid;
BEGIN
    -- Tenta encontrar contato existente pelo telefone
    SELECT id INTO v_contact_id FROM public.contacts WHERE phone = p_phone LIMIT 1;
    
    -- Se não encontrar, cria um novo
    IF v_contact_id IS NULL THEN
        INSERT INTO public.contacts (phone, name)
        VALUES (p_phone, COALESCE(p_name, 'Novo Contato'))
        RETURNING id INTO v_contact_id;
    END IF;
    
    RETURN v_contact_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Função auxiliar para buscar campanha recente pelo telefone
CREATE OR REPLACE FUNCTION public.get_latest_campaign_for_phone(
    p_phone text
) RETURNS uuid AS $$
DECLARE
    v_campaign_id uuid;
BEGIN
    SELECT campaign_id INTO v_campaign_id
    FROM public.leads
    WHERE phone = p_phone
    ORDER BY created_at DESC
    LIMIT 1;
    
    RETURN v_campaign_id;
END;
$$ LANGUAGE plpgsql STABLE;

-- 3. Trigger para LEADS: Associa contato automaticamente ao inserir Lead
CREATE OR REPLACE FUNCTION public.trigger_link_lead_contact() RETURNS trigger AS $$
BEGIN
    -- Se contact_id já vier preenchido, mantém
    IF NEW.contact_id IS NOT NULL THEN
        RETURN NEW;
    END IF;

    -- Se tiver telefone, busca/cria contato e associa
    IF NEW.phone IS NOT NULL THEN
        NEW.contact_id := public.get_or_create_contact(NEW.phone, NEW.name);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS link_lead_contact_trigger ON public.leads;
CREATE TRIGGER link_lead_contact_trigger
BEFORE INSERT ON public.leads
FOR EACH ROW
EXECUTE FUNCTION public.trigger_link_lead_contact();

-- 4. Trigger para MESSAGES_UPDATE: Associa contato e campanha automaticamente
CREATE OR REPLACE FUNCTION public.trigger_link_message_update_contact() RETURNS trigger AS $$
BEGIN
    -- Associa Contact ID se não tiver
    IF NEW.contact_id IS NULL AND NEW.phone IS NOT NULL THEN
        NEW.contact_id := public.get_or_create_contact(NEW.phone, NEW.sender_id);
    END IF;

    -- Associa Campaign ID se não tiver
    IF NEW.campaign_id IS NULL AND NEW.phone IS NOT NULL THEN
        NEW.campaign_id := public.get_latest_campaign_for_phone(NEW.phone);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS link_message_contact_trigger ON public.messages_update;
CREATE TRIGGER link_message_contact_trigger
BEFORE INSERT ON public.messages_update
FOR EACH ROW
EXECUTE FUNCTION public.trigger_link_message_update_contact();

-- 5. Trigger para WEBHOOK_TESTE2_MESSAGES: Associa contato e campanha automaticamente
CREATE OR REPLACE FUNCTION public.trigger_link_webhook_contact() RETURNS trigger AS $$
BEGIN
    -- Associa Contact ID se não tiver (usa owner ou phone como nome fallback)
    IF NEW.contact_id IS NULL AND NEW.phone IS NOT NULL THEN
        NEW.contact_id := public.get_or_create_contact(NEW.phone, NEW.owner);
    END IF;

    -- Associa Campaign ID se não tiver
    IF NEW.campaign_id IS NULL AND NEW.phone IS NOT NULL THEN
        NEW.campaign_id := public.get_latest_campaign_for_phone(NEW.phone);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS link_webhook_contact_trigger ON public.webhook_teste2_messages;
CREATE TRIGGER link_webhook_contact_trigger
BEFORE INSERT ON public.webhook_teste2_messages
FOR EACH ROW
EXECUTE FUNCTION public.trigger_link_webhook_contact();

-- ==========================================
-- NOVAS MIGRAÇÕES CONSOLIDADAS
-- ==========================================

-- 20240523120000_create_instance_proxy_configs.sql
-- Tabela para armazenar configurações de proxy das instâncias
CREATE TABLE IF NOT EXISTS public.instance_proxy_configs (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    instance_name text NOT NULL UNIQUE,
    proxy_host text,
    proxy_port text,
    proxy_username text,
    proxy_password text,
    is_enabled boolean DEFAULT false,
    updated_at timestamp with time zone DEFAULT now()
);

-- Permissões
ALTER TABLE public.instance_proxy_configs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON public.instance_proxy_configs
    FOR SELECT USING (true);

CREATE POLICY "Enable insert for authenticated users only" ON public.instance_proxy_configs
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for authenticated users only" ON public.instance_proxy_configs
    FOR UPDATE USING (auth.role() = 'authenticated');

-- Adicionar à publicação realtime se necessário (opcional, mas bom para atualizar UI)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'instance_proxy_configs') THEN 
        ALTER PUBLICATION supabase_realtime ADD TABLE public.instance_proxy_configs; 
    END IF; 
END $$;

-- 20240523120500_disable_rls_proxy_configs.sql
-- Disable RLS for instance_proxy_configs as requested
ALTER TABLE public.instance_proxy_configs DISABLE ROW LEVEL SECURITY;

-- Grant permissions just in case
GRANT ALL ON public.instance_proxy_configs TO anon;
GRANT ALL ON public.instance_proxy_configs TO authenticated;
GRANT ALL ON public.instance_proxy_configs TO service_role;

-- 20240523130000_create_automation_logs.sql
-- Create automation_logs table for better observability
create table if not exists public.automation_logs (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  level text check (level in ('info', 'warn', 'error')),
  message text,
  metadata jsonb,
  contact_id uuid references public.contacts(id),
  automation_id uuid references public.automations(id),
  rule_id uuid references public.automation_rules(id)
);

-- Index for fast querying
create index if not exists idx_automation_logs_created_at on public.automation_logs(created_at desc);
create index if not exists idx_automation_logs_contact_id on public.automation_logs(contact_id);

-- Policy (optional, enable RLS if needed)
alter table public.automation_logs enable row level security;

create policy "Enable read access for all users" on public.automation_logs
  for select using (true);

create policy "Enable insert for service role only" on public.automation_logs
  for insert with check (auth.role() = 'service_role');

-- fix_contacts_association.sql (Retroactive Updates)
-- 6. CORREÇÃO RETROATIVA: Atualizar registros NULL existentes
-- Atualizar Leads sem contact_id
UPDATE public.leads
SET contact_id = public.get_or_create_contact(phone, name)
WHERE contact_id IS NULL AND phone IS NOT NULL;

-- Atualizar Messages Update sem contact_id ou campaign_id
UPDATE public.messages_update
SET 
    contact_id = COALESCE(contact_id, public.get_or_create_contact(phone, sender_id)),
    campaign_id = COALESCE(campaign_id, public.get_latest_campaign_for_phone(phone))
WHERE (contact_id IS NULL OR campaign_id IS NULL) AND phone IS NOT NULL;

-- Atualizar Webhook Messages sem contact_id ou campaign_id
UPDATE public.webhook_teste2_messages
SET 
    contact_id = COALESCE(contact_id, public.get_or_create_contact(phone, owner)),
    campaign_id = COALESCE(campaign_id, public.get_latest_campaign_for_phone(phone))
WHERE (contact_id IS NULL OR campaign_id IS NULL) AND phone IS NOT NULL;

-- Force reload schema cache at the very end
NOTIFY pgrst, 'reload schema';
