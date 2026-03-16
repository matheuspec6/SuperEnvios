# Supabase Schema (Estrutura do Banco)

Este arquivo `supabase_versao_final.sql` contém o **Schema completo** do banco de dados do projeto. Ele serve para criar a estrutura do banco do zero em um novo projeto Supabase, sem carregar os dados antigos.

## O que está incluído

- **Tabelas**: Todas as tabelas do sistema (`campaigns`, `contacts`, `leads`, `kanban_*`, `notifications`, etc.).
- **Tipos (Enums)**: Tipos personalizados como `campaign_status`, `lead_status`, etc.
- **Índices**: Índices para otimização de performance.
- **Chaves Estrangeiras**: Relacionamentos entre as tabelas.
- **Views**: Visualizações como `campaign_stats`.
- **Políticas de Segurança (RLS)**: Configurações de acesso (Row Level Security).
- **Publicações Realtime**: Configuração para que o Supabase notifique o frontend sobre mudanças.

## Como usar

Para replicar este banco de dados em um novo projeto Supabase:

1.  Crie um novo projeto no Supabase.
2.  Acesse o **SQL Editor** no painel do Supabase.
3.  Copie todo o conteúdo do arquivo `supabase_versao_final.sql`.
4.  Cole no editor e execute (Run).

Isso criará todas as tabelas e estruturas necessárias para que a aplicação funcione corretamente no novo ambiente.

**Atenção**: Este script recria o schema `public` do zero (`DROP SCHEMA public CASCADE`), apagando qualquer tabela existente no projeto de destino. Use com cuidado em projetos que já contenham dados!
