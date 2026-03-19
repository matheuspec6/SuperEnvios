# 🟡 Atualizar configuração do Chatwoot

`PUT` `/chatwoot/config`

Atualiza a configuração da integração com Chatwoot para a instância.

### Funcionalidades:
- Configura todos os parâmetros da integração Chatwoot
- Reinicializa automaticamente o cliente Chatwoot quando habilitado
- Retorna URL do webhook para configurar no Chatwoot
- Sincronização bidirecional de mensagens novas entre WhatsApp e Chatwoot
- Sincronização automática de contatos (nome e telefone)
- Atualização automática LID → PN (Local ID para Phone Number)
- Sistema de nomes inteligentes com til (~)

### Configuração no Chatwoot:
1. Após configurar via API, use a URL retornada no webhook settings da inbox no Chatwoot
2. Configure como webhook URL na sua inbox do Chatwoot
3. A integração ficará ativa e sincronizará mensagens e contatos automaticamente

### 🏷️ Sistema de Nomes Inteligentes:
- **Nomes com til (~)**: São atualizados automaticamente quando o contato modifica seu nome no WhatsApp
- **Nomes específicos**: Para definir um nome fixo, remova o til (~) do nome no Chatwoot
- **Exemplo**: "~João Silva" será atualizado automaticamente, "João Silva" (sem til) permanecerá fixo
- **Atualização LID→PN**: Contatos migram automaticamente de Local ID para Phone Number quando disponível
- **Sem duplicação**: Durante a migração LID→PN, não haverá duplicação de conversas
- **Respostas nativas**: Todas as respostas dos agentes aparecem nativamente no Chatwoot

### 🚧 AVISO IMPORTANTE - INTEGRAÇÃO BETA:
- **Fase Beta**: Esta integração está em fase de desenvolvimento e testes
- **Uso por conta e risco**: O usuário assume total responsabilidade pelo uso
- **Recomendação**: Teste em ambiente não-produtivo antes de usar em produção
- **Suporte limitado**: Funcionalidades podem mudar sem aviso prévio

### ⚠️ Limitações Conhecidas:
- **Sincronização de histórico**: Não implementada - apenas mensagens novas são sincronizadas


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `enabled` | boolean | ✅ | Habilitar/desabilitar integração com Chatwoot |
| `url` | string | ✅ | URL base da instância Chatwoot (sem barra final) |
| `access_token` | string | ✅ | Token de acesso da API Chatwoot (obtido em Profile Settings > Access Token) |
| `account_id` | integer | ✅ | ID da conta no Chatwoot (visível na URL da conta) |
| `inbox_id` | integer | ✅ | ID da inbox no Chatwoot (obtido nas configurações da inbox) |
| `ignore_groups` | boolean | — | Ignorar mensagens de grupos do WhatsApp na sincronização |
| `sign_messages` | boolean | — | Assinar mensagens enviadas para WhatsApp com identificação do agente |
| `create_new_conversation` | boolean | — | Sempre criar nova conversa ao invés de reutilizar conversas existentes |

**Exemplo:**
```json
{
  "enabled": true,
  "url": "https://app.chatwoot.com",
  "access_token": "pXXGHHHyJPYHYgWHJHYHgJjj",
  "account_id": 1,
  "inbox_id": 5,
  "ignore_groups": false,
  "sign_messages": true,
  "create_new_conversation": false
}
```

## Respostas

### ✅ 200 — Configuração atualizada com sucesso

```json
{
  "message": "Chatwoot config updated successfully, put this URL in Chatwoot inbox webhook settings:",
  "chatwoot_inbox_webhook_url": "https://sua-api.com/chatwoot/webhook/inst_abc123"
}
```

### ❌ 400 — Dados inválidos no body da requisição

### ❌ 401 — Token inválido/expirado

### ❌ 500 — Erro interno ao salvar configuração

## Exemplo cURL

```bash
curl -X PUT 'https://{subdomain}.uazapi.com/chatwoot/config' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"enabled":true,"url":"https://app.chatwoot.com","access_token":"pXXGHHHyJPYHYgWHJHYHgJjj","account_id":1,"inbox_id":5,"ignore_groups":false,"sign_messages":true,"create_new_conversation":false}'
```
