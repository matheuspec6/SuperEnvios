# 🔵 Deleta chat

`POST` `/chat/delete`

Deleta um chat e/ou suas mensagens do WhatsApp e/ou banco de dados. 
Você pode escolher deletar:
- Apenas do WhatsApp
- Apenas do banco de dados
- Apenas as mensagens do banco de dados
- Qualquer combinação das opções acima


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | Número do chat no formato internacional.
Para grupos use o ID completo do grupo.
 |
| `deleteChatDB` | boolean | — | Se true, deleta o chat do banco de dados |
| `deleteMessagesDB` | boolean | — | Se true, deleta todas as mensagens do chat do banco de dados |
| `deleteChatWhatsApp` | boolean | — | Se true, deleta o chat do WhatsApp |

**Exemplo:**
```json
{
  "number": "5511999999999",
  "deleteChatDB": true,
  "deleteMessagesDB": true,
  "deleteChatWhatsApp": true
}
```

## Respostas

### ✅ 200 — Operação realizada com sucesso

```json
{
  "response": "Chat deletion process completed",
  "actions": [
    "Chat deleted from WhatsApp",
    "Chat deleted from database",
    "Messages associated with chat deleted from database: 42"
  ],
  "errors": [
    "Error deleting chat from WhatsApp: connection timeout"
  ]
}
```

### ❌ 400 — Erro nos parâmetros da requisição

```json
{
  "error": "Missing number in payload"
}
```

### ❌ 401 — Token inválido ou não fornecido

### ❌ 404 — Chat não encontrado

### ❌ 500 — Erro interno do servidor

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/chat/delete' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999","deleteChatDB":true,"deleteMessagesDB":true,"deleteChatWhatsApp":true}'
```
