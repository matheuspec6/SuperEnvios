# 🔵 Obter informações de um produto do catálogo

`POST` `/business/catalog/info`

Retorna as informações de um produto específico do catálogo.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `jid` | string | ✅ | JID do catálogo a consultar |
| `id` | string | ✅ | O ID do produto. |

**Exemplo:**
```json
{
  "jid": "5511999999999@s.whatsapp.net",
  "id": "string"
}
```

## Respostas

### ✅ 200 — Informações do produto recuperadas com sucesso

```json
{
  "response": {
    "id": "string",
    "name": "string",
    "description": "string",
    "price": "string",
    "currency": "string"
  }
}
```

### ❌ 400 — Requisição inválida

```json
{
  "error": "invalid payload"
}
```

### ❌ 401 — Token inválido ou expirado

```json
{
  "error": "client not found"
}
```

### ❌ 500 — Erro interno do servidor ao recuperar as informações do produto

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/business/catalog/info' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"jid":"5511999999999@s.whatsapp.net","id":"string"}'
```
