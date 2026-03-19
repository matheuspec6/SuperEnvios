# 🔵 Edita uma mensagem enviada

`POST` `/message/edit`

Edita o conteúdo de uma mensagem já enviada usando a funcionalidade nativa do WhatsApp.

O endpoint realiza:
- Busca a mensagem original no banco de dados usando o ID fornecido
- Edita o conteúdo da mensagem para o novo texto no WhatsApp
- Gera um novo ID para a mensagem editada
- Retorna objeto de mensagem completo seguindo o padrão da API
- Dispara eventos SSE/Webhook automaticamente

**Importante**: 
- Só é possível editar mensagens enviadas pela própria instância
- A mensagem deve existir no banco de dados
- O ID pode ser fornecido no formato completo (owner:messageid) ou apenas messageid
- A mensagem deve estar dentro do prazo permitido pelo WhatsApp para edição


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id` | string | ✅ | ID único da mensagem que será editada (formato owner:messageid ou apenas messageid) |
| `text` | string | ✅ | Novo conteúdo de texto da mensagem |

**Exemplo:**
```json
{
  "id": "3A12345678901234567890123456789012",
  "text": "Texto editado da mensagem"
}
```

## Respostas

### ✅ 200 — Mensagem editada com sucesso

```json
{
  "id": "5511999999999:3A12345678901234567890123456789012",
  "messageid": "3A12345678901234567890123456789012",
  "content": "Texto editado da mensagem",
  "messageTimestamp": 1704067200000,
  "messageType": "text",
  "status": "Pending",
  "owner": "5511999999999"
}
```

### ❌ 400 — Dados inválidos na requisição

```json
{
  "error": "Invalid payload"
}
```

### ❌ 401 — Sem sessão ativa

```json
{
  "error": "No session"
}
```

### ❌ 404 — Mensagem não encontrada

```json
{
  "error": "Message not found"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Error fetching message from database"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/message/edit' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"id":"3A12345678901234567890123456789012","text":"Texto editado da mensagem"}'
```
