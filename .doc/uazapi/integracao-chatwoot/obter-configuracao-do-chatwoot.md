# 🟢 Obter configuração do Chatwoot

`GET` `/chatwoot/config`

Retorna a configuração atual da integração com Chatwoot para a instância.

### Funcionalidades:
- Retorna todas as configurações do Chatwoot incluindo credenciais
- Mostra status de habilitação da integração
- Útil para verificar configurações atuais antes de fazer alterações


## Respostas

### ✅ 200 — Configuração obtida com sucesso

```json
{
  "chatwoot_enabled": true,
  "chatwoot_url": "https://app.chatwoot.com",
  "chatwoot_account_id": 1,
  "chatwoot_inbox_id": 5,
  "chatwoot_access_token": "pXXGHHHyJPYHYgWHJHYHgJjj",
  "chatwoot_ignore_groups": false,
  "chatwoot_sign_messages": true,
  "chatwoot_create_new_conversation": false
}
```

### ❌ 401 — Token inválido/expirado

### ❌ 500 — Erro interno do servidor

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/chatwoot/config' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
