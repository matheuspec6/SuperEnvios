# 🔵 Enviar reação a uma mensagem

`POST` `/message/react`

Envia uma reação (emoji) a uma mensagem específica. Este endpoint permite:

1. Adicionar ou remover reações em mensagens

2. Usar qualquer emoji Unicode válido

3. Reagir a mensagens em chats individuais ou grupos

4. Remover reações existentes

5. Verificar o status da reação enviada


Tipos de reações suportados:

- Qualquer emoji Unicode válido (👍, ❤️, 😂, etc)

- String vazia para remover reação


Exemplo de requisição básica:

```json

{
  "number": "5511999999999@s.whatsapp.net",
  "text": "👍",
  "id": "3EB0538DA65A59F6D8A251"
}

```


Exemplo de requisição para remover reação:

```json

{
  "number": "5511999999999@s.whatsapp.net",
  "text": "",
  "id": "3EB0538DA65A59F6D8A251"
}

```


Exemplo de resposta:

```json

{
  "success": true,
  "message": "Reaction sent",
  "reaction": {
    "id": "3EB0538DA65A59F6D8A251",
    "emoji": "👍",
    "timestamp": 1672531200000,
    "status": "sent"
  }
}

```


Exemplo de resposta ao remover reação:

```json

{
  "success": true,
  "message": "Reaction removed",
  "reaction": {
    "id": "3EB0538DA65A59F6D8A251",
    "emoji": null,
    "timestamp": 1672531200000,
    "status": "removed"
  }
}

```


Parâmetros disponíveis:

- number: Número do chat no formato internacional (ex:
5511999999999@s.whatsapp.net)

- text: Emoji Unicode da reação (ou string vazia para remover reação)

- id: ID da mensagem que receberá a reação


Erros comuns:

- 401: Token inválido ou expirado

- 400: Número inválido ou emoji não suportado

- 404: Mensagem não encontrada

- 500: Erro ao enviar reação


Limitações:

- Só é possível reagir a mensagens enviadas por outros usuários

- Não é possível reagir a mensagens antigas (mais de 7 dias)

- O mesmo usuário só pode ter uma reação ativa por mensagem


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | Número do chat no formato internacional |
| `text` | string | ✅ | Emoji Unicode da reação (ou string vazia para remover reação) |
| `id` | string | ✅ | ID da mensagem que receberá a reação |

**Exemplo:**
```json
{
  "number": "5511999999999@s.whatsapp.net",
  "text": "👍",
  "id": "3EB0538DA65A59F6D8A251"
}
```

## Respostas

### ✅ 200 — Reação enviada com sucesso

```json
{
  "id": "owner:generated_message_id",
  "messageid": "generated_message_id",
  "content": {},
  "messageTimestamp": 1672531200000,
  "messageType": "reaction",
  "status": "Pending",
  "owner": "instance_owner"
}
```

### ❌ 400 — Erro nos dados da requisição

```json
{
  "error": "Missing Id in Payload"
}
```

### ❌ 401 — Não autorizado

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
  "error": "Error sending message"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/message/react' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999@s.whatsapp.net","text":"👍","id":"3EB0538DA65A59F6D8A251"}'
```
