# 🔵 Marcar chat como lido/não lido

`POST` `/chat/read`

Atualiza o status de leitura de um chat no WhatsApp.

Quando um chat é marcado como lido:
- O contador de mensagens não lidas é zerado
- O indicador visual de mensagens não lidas é removido
- O remetente recebe confirmação de leitura (se ativado)

Quando marcado como não lido:
- O chat aparece como pendente de leitura
- Não afeta as confirmações de leitura já enviadas


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | Identificador do chat no formato:
- Para usuários: [número]@s.whatsapp.net (ex: 5511999999999@s.whatsapp.net)
- Para grupos: [id-grupo]@g.us (ex: 123456789-987654321@g.us)
 |
| `read` | boolean | ✅ | - true: marca o chat como lido
- false: marca o chat como não lido
 |

**Exemplo:**
```json
{
  "number": "5511999999999@s.whatsapp.net",
  "read": true
}
```

## Respostas

### ✅ 200 — Status de leitura atualizado com sucesso

```json
{
  "response": "Chat read status updated successfully"
}
```

### ❌ 401 — Token de autenticação ausente ou inválido

### ❌ 404 — Chat não encontrado

### ❌ 500 — Erro ao atualizar status de leitura

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/chat/read' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999@s.whatsapp.net","read":true}'
```
