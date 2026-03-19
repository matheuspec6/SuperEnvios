# 🔵 Fixar/desafixar chat

`POST` `/chat/pin`

Fixa ou desafixa um chat no topo da lista de conversas. Chats fixados permanecem 
no topo mesmo quando novas mensagens são recebidas em outros chats.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | Número do chat no formato internacional completo (ex: "5511999999999") 
ou ID do grupo (ex: "123456789-123456@g.us")
 |
| `pin` | boolean | ✅ | Define se o chat deve ser fixado (true) ou desafixado (false)
 |

**Exemplo:**
```json
{
  "number": "5511999999999",
  "pin": true
}
```

## Respostas

### ✅ 200 — Chat fixado/desafixado com sucesso

```json
{
  "response": "Chat pinned"
}
```

### ❌ 400 — Erro na requisição

```json
{
  "error": "Could not parse phone"
}
```

### ❌ 401 — Não autorizado

```json
{
  "error": "Invalid token"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/chat/pin' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999","pin":true}'
```
