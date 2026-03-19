# 🟢 Ver Webhook Global

`GET` `/globalwebhook`

Retorna a configuração atual do webhook global, incluindo:
- URL configurada
- Eventos ativos
- Filtros aplicados
- Configurações adicionais

Exemplo de resposta:
```json
{
  "enabled": true,
  "url": "https://example.com/webhook",
  "events": ["messages", "messages_update"],
  "excludeMessages": ["wasSentByApi", "isGroupNo"],
  "addUrlEvents": true,
  "addUrlTypesMessages": true
}
```


## Respostas

### ✅ 200 — Configuração atual do webhook global

### ❌ 401 — Token de administrador não fornecido

```json
{
  "error": "Unauthorized"
}
```

### ❌ 403 — Token de administrador inválido ou servidor demo

```json
{
  "error": "This is a public demo server. This endpoint has been disabled."
}
```

### ❌ 404 — Webhook global não encontrado

```json
{
  "error": "Global webhook not found"
}
```

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/globalwebhook' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
