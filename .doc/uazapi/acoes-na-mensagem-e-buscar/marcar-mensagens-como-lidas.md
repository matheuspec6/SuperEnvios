# 🔵 Marcar mensagens como lidas

`POST` `/message/markread`

Marca uma ou mais mensagens como lidas. Este endpoint permite:
1. Marcar múltiplas mensagens como lidas de uma vez
2. Atualizar o status de leitura no WhatsApp
3. Sincronizar o status de leitura entre dispositivos

Exemplo de requisição básica:
```json
{
  "id": [
    "62AD1AD844E518180227BF68DA7ED710",
    "ECB9DE48EB41F77BFA8491BFA8D6EF9B"  
  ]
}
```

Exemplo de resposta:
```json
{
  "success": true,
  "message": "Messages marked as read",
  "markedMessages": [
    {
      "id": "62AD1AD844E518180227BF68DA7ED710",
      "timestamp": 1672531200000
    },
    {
      "id": "ECB9DE48EB41F77BFA8491BFA8D6EF9B",
      "timestamp": 1672531300000
    }
  ]
}
```

Parâmetros disponíveis:
- id: Lista de IDs das mensagens a serem marcadas como lidas

Erros comuns:
- 401: Token inválido ou expirado
- 400: Lista de IDs vazia ou inválida
- 404: Uma ou mais mensagens não encontradas
- 500: Erro ao marcar mensagens como lidas


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id` | array | ✅ | Lista de IDs das mensagens a serem marcadas como lidas |

**Exemplo:**
```json
{
  "id": [
    "62AD1AD844E518180227BF68DA7ED710",
    "ECB9DE48EB41F77BFA8491BFA8D6EF9B"
  ]
}
```

## Respostas

### ✅ 200 — Messages successfully marked as read

```json
{
  "results": [
    {
      "message_id": "62AD1AD844E518180227BF68DA7ED710",
      "status": "success"
    },
    {
      "message_id": "ECB9DE48EB41F77BFA8491BFA8D6EF9B",
      "status": "error",
      "error": "Message not found"
    }
  ]
}
```

### ❌ 400 — Invalid request payload or missing required fields

```json
{
  "error": "Missing Id in Payload"
}
```

### ❌ 401 — Unauthorized - invalid or missing token

### ❌ 500 — Server error while processing the request

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/message/markread' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"id":["62AD1AD844E518180227BF68DA7ED710","ECB9DE48EB41F77BFA8491BFA8D6EF9B"]}'
```
