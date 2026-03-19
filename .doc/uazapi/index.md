# uazapiGO -  WhatsApp API (v2.0)

**Versão:** 1.0.0
**Base URL:** `https://{subdomain}.uazapi.com`

API para gerenciamento de instâncias do WhatsApp e comunicações.

## ⚠️ Recomendação Importante: WhatsApp Business
**É ALTAMENTE RECOMENDADO usar contas do WhatsApp Business** em vez do WhatsApp normal para integração, o WhatsApp normal pode apresentar inconsistências, desconexões, limitações e instabilidades durante o uso com a nossa API.

## Autenticação
- Endpoints regulares requerem um header 'token' com o token da instância
- Endpoints administrativos requerem um header 'admintoken'

## Estados da Instância
As instâncias podem estar nos seguintes estados:
- `disconnected`: Desconectado do WhatsApp
- `connecting`: Em processo de conexão
- `connected`: Conectado e autenticado com sucesso

## Limites de Uso
- O servidor possui um limite máximo de instâncias conectadas
- Quando o limite é atingido, novas tentativas receberão erro 429
- Servidores gratuitos/demo podem ter restrições adicionais de tempo de vida


---

## Endpoints

### Admininstração

- ![POST](https://img.shields.io/badge/POST-blue) `/instance/init` — Criar Instancia
- ![GET](https://img.shields.io/badge/GET-green) `/instance/all` — Listar todas as instâncias
- ![POST](https://img.shields.io/badge/POST-blue) `/instance/updateAdminFields` — Atualizar campos administrativos
- ![GET](https://img.shields.io/badge/GET-green) `/globalwebhook` — Ver Webhook Global
- ![POST](https://img.shields.io/badge/POST-blue) `/globalwebhook` — Configurar Webhook Global
- ![POST](https://img.shields.io/badge/POST-blue) `/admin/restart` — Reiniciar a aplicação

### Instancia

- ![POST](https://img.shields.io/badge/POST-blue) `/instance/connect` — Conectar instância ao WhatsApp
- ![POST](https://img.shields.io/badge/POST-blue) `/instance/disconnect` — Desconectar instância
- ![GET](https://img.shields.io/badge/GET-green) `/instance/status` — Verificar status da instância
- ![POST](https://img.shields.io/badge/POST-blue) `/instance/updateInstanceName` — Atualizar nome da instância
- ![DELETE](https://img.shields.io/badge/DELETE-red) `/instance` — Deletar instância
- ![GET](https://img.shields.io/badge/GET-green) `/instance/privacy` — Buscar configurações de privacidade
- ![POST](https://img.shields.io/badge/POST-blue) `/instance/privacy` — Alterar configurações de privacidade
- ![POST](https://img.shields.io/badge/POST-blue) `/instance/presence` — Atualizar status de presença da instância
- ![POST](https://img.shields.io/badge/POST-blue) `/instance/updateDelaySettings` — Delay na fila de mensagens

### Chatbot Configurações

- ![POST](https://img.shields.io/badge/POST-blue) `/instance/updatechatbotsettings` — Chatbot Configurações

### CRM

- ![POST](https://img.shields.io/badge/POST-blue) `/instance/updateFieldsMap` — Atualizar campos personalizados de leads
- ![POST](https://img.shields.io/badge/POST-blue) `/chat/editLead` — Edita informações de lead

### Proxy

- ![GET](https://img.shields.io/badge/GET-green) `/instance/proxy` — Obter configuração de proxy da instância
- ![POST](https://img.shields.io/badge/POST-blue) `/instance/proxy` — Configurar ou alterar o proxy
- ![DELETE](https://img.shields.io/badge/DELETE-red) `/instance/proxy` — Remover o proxy configurado

### Perfil

- ![POST](https://img.shields.io/badge/POST-blue) `/profile/name` — Altera o nome do perfil do WhatsApp
- ![POST](https://img.shields.io/badge/POST-blue) `/profile/image` — Altera a imagem do perfil do WhatsApp

### Enviar Mensagem

- ![POST](https://img.shields.io/badge/POST-blue) `/send/text` — Enviar mensagem de texto
- ![POST](https://img.shields.io/badge/POST-blue) `/send/media` — Enviar mídia (imagem, vídeo, áudio ou documento)
- ![POST](https://img.shields.io/badge/POST-blue) `/send/contact` — Enviar cartão de contato (vCard)
- ![POST](https://img.shields.io/badge/POST-blue) `/send/location` — Enviar localização geográfica
- ![POST](https://img.shields.io/badge/POST-blue) `/message/presence` — Enviar atualização de presença
- ![POST](https://img.shields.io/badge/POST-blue) `/send/status` — Enviar Stories (Status)
- ![POST](https://img.shields.io/badge/POST-blue) `/send/menu` — Enviar menu interativo (botões, carrosel, lista ou enquete)
- ![POST](https://img.shields.io/badge/POST-blue) `/send/carousel` — Enviar carrossel de mídia com botões
- ![POST](https://img.shields.io/badge/POST-blue) `/send/location-button` — Solicitar localização do usuário
- ![POST](https://img.shields.io/badge/POST-blue) `/send/request-payment` — Solicitar pagamento
- ![POST](https://img.shields.io/badge/POST-blue) `/send/pix-button` — Enviar botão PIX

### Ações na mensagem e Buscar

- ![POST](https://img.shields.io/badge/POST-blue) `/message/download` — Baixar arquivo de uma mensagem
- ![POST](https://img.shields.io/badge/POST-blue) `/message/find` — Buscar mensagens em um chat
- ![POST](https://img.shields.io/badge/POST-blue) `/message/markread` — Marcar mensagens como lidas
- ![POST](https://img.shields.io/badge/POST-blue) `/message/react` — Enviar reação a uma mensagem
- ![POST](https://img.shields.io/badge/POST-blue) `/message/delete` — Apagar Mensagem Para Todos
- ![POST](https://img.shields.io/badge/POST-blue) `/message/edit` — Edita uma mensagem enviada

### Grupos e Comunidades

- ![POST](https://img.shields.io/badge/POST-blue) `/group/create` — Criar um novo grupo
- ![POST](https://img.shields.io/badge/POST-blue) `/group/info` — Obter informações detalhadas de um grupo
- ![POST](https://img.shields.io/badge/POST-blue) `/group/inviteInfo` — Obter informações de um grupo pelo código de convite
- ![POST](https://img.shields.io/badge/POST-blue) `/group/join` — Entrar em um grupo usando código de convite
- ![POST](https://img.shields.io/badge/POST-blue) `/group/leave` — Sair de um grupo
- ![GET](https://img.shields.io/badge/GET-green) `/group/list` — Listar todos os grupos
- ![POST](https://img.shields.io/badge/POST-blue) `/group/list` — Listar todos os grupos com filtros e paginacao
- ![POST](https://img.shields.io/badge/POST-blue) `/group/resetInviteCode` — Resetar código de convite do grupo
- ![POST](https://img.shields.io/badge/POST-blue) `/group/updateAnnounce` — Configurar permissões de envio de mensagens no grupo
- ![POST](https://img.shields.io/badge/POST-blue) `/group/updateDescription` — Atualizar descrição do grupo
- ![POST](https://img.shields.io/badge/POST-blue) `/group/updateImage` — Atualizar imagem do grupo
- ![POST](https://img.shields.io/badge/POST-blue) `/group/updateLocked` — Configurar permissão de edição do grupo
- ![POST](https://img.shields.io/badge/POST-blue) `/group/updateName` — Atualizar nome do grupo
- ![POST](https://img.shields.io/badge/POST-blue) `/group/updateParticipants` — Gerenciar participantes do grupo
- ![POST](https://img.shields.io/badge/POST-blue) `/community/create` — Criar uma comunidade
- ![POST](https://img.shields.io/badge/POST-blue) `/community/editgroups` — Gerenciar grupos em uma comunidade

### Webhooks e SSE

- ![GET](https://img.shields.io/badge/GET-green) `/webhook` — Ver Webhook da Instância
- ![POST](https://img.shields.io/badge/POST-blue) `/webhook` — Configurar Webhook da Instância
- ![GET](https://img.shields.io/badge/GET-green) `/sse` — Server-Sent Events (SSE)

### Configuração do Agente de IA

- ![POST](https://img.shields.io/badge/POST-blue) `/agent/edit` — Criar/Editar Agente
- ![GET](https://img.shields.io/badge/GET-green) `/agent/list` — Todos os agentes

### Mensagem em massa

- ![POST](https://img.shields.io/badge/POST-blue) `/sender/simple` — Criar nova campanha (Simples)
- ![POST](https://img.shields.io/badge/POST-blue) `/sender/advanced` — Criar envio em massa avançado
- ![POST](https://img.shields.io/badge/POST-blue) `/sender/edit` — Controlar campanha de envio em massa
- ![POST](https://img.shields.io/badge/POST-blue) `/sender/cleardone` — Limpar mensagens enviadas
- ![DELETE](https://img.shields.io/badge/DELETE-red) `/sender/clearall` — Limpar toda fila de mensagens
- ![GET](https://img.shields.io/badge/GET-green) `/sender/listfolders` — Listar campanhas de envio
- ![POST](https://img.shields.io/badge/POST-blue) `/sender/listmessages` — Listar mensagens de uma campanha

### Chatbot Trigger

- ![POST](https://img.shields.io/badge/POST-blue) `/trigger/edit` — Criar, atualizar ou excluir um trigger do chatbot
- ![GET](https://img.shields.io/badge/GET-green) `/trigger/list` — Listar todos os triggers do chatbot

### Conhecimento dos Agentes

- ![POST](https://img.shields.io/badge/POST-blue) `/knowledge/edit` — Criar/Editar Conhecimento do Agente
- ![GET](https://img.shields.io/badge/GET-green) `/knowledge/list` — Listar Base de Conhecimento

### Funções API dos Agentes

- ![POST](https://img.shields.io/badge/POST-blue) `/function/edit` — Criar/Editar função para integração com APIs externas
- ![GET](https://img.shields.io/badge/GET-green) `/function/list` — Lista todas as funções de API

### Bloqueios

- ![POST](https://img.shields.io/badge/POST-blue) `/chat/block` — Bloqueia ou desbloqueia contato do WhatsApp
- ![GET](https://img.shields.io/badge/GET-green) `/chat/blocklist` — Lista contatos bloqueados

### Etiquetas

- ![POST](https://img.shields.io/badge/POST-blue) `/chat/labels` — Gerencia labels de um chat
- ![POST](https://img.shields.io/badge/POST-blue) `/label/edit` — Editar etiqueta
- ![GET](https://img.shields.io/badge/GET-green) `/labels` — Buscar todas as etiquetas

### Chats

- ![POST](https://img.shields.io/badge/POST-blue) `/chat/delete` — Deleta chat
- ![POST](https://img.shields.io/badge/POST-blue) `/chat/archive` — Arquivar/desarquivar chat
- ![POST](https://img.shields.io/badge/POST-blue) `/chat/read` — Marcar chat como lido/não lido
- ![POST](https://img.shields.io/badge/POST-blue) `/chat/mute` — Silenciar chat
- ![POST](https://img.shields.io/badge/POST-blue) `/chat/pin` — Fixar/desafixar chat
- ![POST](https://img.shields.io/badge/POST-blue) `/chat/find` — Busca chats com filtros

### Contatos

- ![GET](https://img.shields.io/badge/GET-green) `/contacts` — Retorna lista de contatos do WhatsApp
- ![POST](https://img.shields.io/badge/POST-blue) `/contacts/list` — Listar todos os contatos com paginacao
- ![POST](https://img.shields.io/badge/POST-blue) `/contact/add` — Adiciona um contato à agenda
- ![POST](https://img.shields.io/badge/POST-blue) `/contact/remove` — Remove um contato da agenda
- ![POST](https://img.shields.io/badge/POST-blue) `/chat/details` — Obter Detalhes Completos
- ![POST](https://img.shields.io/badge/POST-blue) `/chat/check` — Verificar Números no WhatsApp

### Respostas Rápidas

- ![POST](https://img.shields.io/badge/POST-blue) `/quickreply/edit` — Criar, atualizar ou excluir resposta rápida
- ![GET](https://img.shields.io/badge/GET-green) `/quickreply/showall` — Listar todas as respostas rápidas

### Chamadas

- ![POST](https://img.shields.io/badge/POST-blue) `/call/make` — Iniciar chamada de voz
- ![POST](https://img.shields.io/badge/POST-blue) `/call/reject` — Rejeitar chamada recebida

### Integração Chatwoot

- ![GET](https://img.shields.io/badge/GET-green) `/chatwoot/config` — Obter configuração do Chatwoot
- ![PUT](https://img.shields.io/badge/PUT-yellow) `/chatwoot/config` — Atualizar configuração do Chatwoot

### Business

- ![POST](https://img.shields.io/badge/POST-blue) `/business/get/profile` — Obter o perfil comercial
- ![GET](https://img.shields.io/badge/GET-green) `/business/get/categories` — Obter as categorias de negócios
- ![POST](https://img.shields.io/badge/POST-blue) `/business/update/profile` — Atualizar o perfil comercial
- ![POST](https://img.shields.io/badge/POST-blue) `/business/catalog/list` — Listar os produtos do catálogo
- ![POST](https://img.shields.io/badge/POST-blue) `/business/catalog/info` — Obter informações de um produto do catálogo
- ![POST](https://img.shields.io/badge/POST-blue) `/business/catalog/delete` — Deletar um produto do catálogo
- ![POST](https://img.shields.io/badge/POST-blue) `/business/catalog/show` — Mostrar um produto do catálogo
- ![POST](https://img.shields.io/badge/POST-blue) `/business/catalog/hide` — Ocultar um produto do catálogo
