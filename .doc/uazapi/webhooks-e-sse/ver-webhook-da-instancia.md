# 🟢 Ver Webhook da Instância

`GET` `/webhook`

Retorna a configuração atual do webhook da instância, incluindo:
- URL configurada
- Eventos ativos
- Filtros aplicados
- Configurações adicionais

Exemplo de resposta:
```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "enabled": true,
    "url": "https://example.com/webhook",
    "events": ["messages", "messages_update"],
    "excludeMessages": ["wasSentByApi", "isGroupNo"],
    "addUrlEvents": true,
    "addUrlTypesMessages": true
  },
  {
    "id": "987fcdeb-51k3-09j8-x543-864297539100",
    "enabled": true,
    "url": "https://outro-endpoint.com/webhook",
    "events": ["connection", "presence"],
    "excludeMessages": [],
    "addUrlEvents": false,
    "addUrlTypesMessages": false
  }
]
```

A resposta é sempre um array, mesmo quando há apenas um webhook configurado.


## Respostas

### ✅ 200 — Configuração do webhook retornada com sucesso

```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "enabled": true,
    "url": "https://example.com/webhook",
    "events": [
      "messages",
      "messages_update"
    ],
    "excludeMessages": [
      "wasSentByApi",
      "isGroupNo"
    ],
    "addUrlEvents": true,
    "addUrlTypesMessages": true
  },
  {
    "id": "987fcdeb-51k3-09j8-x543-864297539100",
    "enabled": true,
    "url": "https://outro-endpoint.com/webhook",
    "events": [
      "connection",
      "presence"
    ],
    "excludeMessages": [],
    "addUrlEvents": false,
    "addUrlTypesMessages": false
  }
]
```

### ❌ 401 — Token inválido ou não fornecido

```json
{
  "error": "missing token"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Failed to process webhook data"
}
```

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/webhook' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
