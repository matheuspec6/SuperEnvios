# 🔵 Listar os produtos do catálogo

`POST` `/business/catalog/list`

Lista os produtos do catálogo da instância do WhatsApp.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `jid` | string | ✅ | JID do catálogo a consultar |

**Exemplo:**
```json
{
  "jid": "5511999999999@s.whatsapp.net"
}
```

## Respostas

### ✅ 200 — Produtos do catálogo recuperados com sucesso

```json
{
  "response": [
    {
      "id": "string",
      "name": "string",
      "description": "string",
      "price": "string",
      "currency": "string"
    }
  ]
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

### ❌ 500 — Erro interno do servidor ao recuperar os produtos do catálogo

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/business/catalog/list' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"jid":"5511999999999@s.whatsapp.net"}'
```
