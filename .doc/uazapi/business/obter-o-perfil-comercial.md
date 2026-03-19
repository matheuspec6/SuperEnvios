# 🔵 Obter o perfil comercial

`POST` `/business/get/profile`

Retorna o perfil comercial da instância do WhatsApp.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `jid` | string | — | JID do perfil comercial a consultar |

**Exemplo:**
```json
{
  "jid": "5511999999999@s.whatsapp.net"
}
```

## Respostas

### ✅ 200 — Perfil comercial recuperado com sucesso

```json
{
  "response": {
    "tag": "string",
    "description": "string",
    "address": "string",
    "email": "string",
    "websites": [
      "string"
    ],
    "categories": [
      {
        "id": "string",
        "localized_display_name": "string"
      }
    ]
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

### ❌ 500 — Erro interno do servidor ao recuperar o perfil comercial

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/business/get/profile' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"jid":"5511999999999@s.whatsapp.net"}'
```
