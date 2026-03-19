# 🔵 Apagar Mensagem Para Todos

`POST` `/message/delete`

Apaga uma mensagem para todos os participantes da conversa.

### Funcionalidades:
- Apaga mensagens em conversas individuais ou grupos
- Funciona com mensagens enviadas pelo usuário ou recebidas
- Atualiza o status no banco de dados
- Envia webhook de atualização

**Notas Técnicas**:
1. O ID da mensagem pode ser fornecido em dois formatos:
   - ID completo (contém ":"): usado diretamente
   - ID curto: concatenado com o owner para busca
2. Gera evento webhook do tipo "messages_update"
3. Atualiza o status da mensagem para "Deleted"


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id` | string | ✅ | ID da mensagem a ser apagada |

**Exemplo:**
```json
{
  "id": "string"
}
```

## Respostas

### ✅ 200 — Mensagem apagada com sucesso

```json
{
  "timestamp": "string",
  "id": "string"
}
```

### ❌ 400 — Payload inválido ou ID de chat/sender inválido

```json
{
  "error": "invalid payload"
}
```

### ❌ 401 — Token não fornecido

```json
{
  "error": "Unauthorized"
}
```

### ❌ 404 — Mensagem não encontrada

```json
{
  "error": "message not found"
}
```

### ❌ 500 — Erro interno do servidor ou sessão não iniciada

```json
{
  "error": "No session"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/message/delete' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"id":"string"}'
```
