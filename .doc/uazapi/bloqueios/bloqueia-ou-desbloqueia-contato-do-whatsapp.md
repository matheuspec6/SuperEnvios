# 🔵 Bloqueia ou desbloqueia contato do WhatsApp

`POST` `/chat/block`

Bloqueia ou desbloqueia um contato do WhatsApp. Contatos bloqueados não podem enviar mensagens 
para a instância e a instância não pode enviar mensagens para eles.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | Número do WhatsApp no formato internacional (ex. 5511999999999) |
| `block` | boolean | ✅ | True para bloquear, False para desbloquear |

**Exemplo:**
```json
{
  "number": "5511999999999",
  "block": true
}
```

## Respostas

### ✅ 200 — Operação realizada com sucesso

```json
{
  "response": "Blocked successfully",
  "blockList": [
    "5511999999999@s.whatsapp.net",
    "5511888888888@s.whatsapp.net"
  ]
}
```

### ❌ 401 — Não autorizado - token inválido

### ❌ 404 — Contato não encontrado

### ❌ 500 — Erro do servidor ao processar a requisição

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/chat/block' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999","block":true}'
```
