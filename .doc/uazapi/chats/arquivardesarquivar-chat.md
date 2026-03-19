# 🔵 Arquivar/desarquivar chat

`POST` `/chat/archive`

Altera o estado de arquivamento de um chat do WhatsApp.
- Quando arquivado, o chat é movido para a seção de arquivados no WhatsApp
- A ação é sincronizada entre todos os dispositivos conectados
- Não afeta as mensagens ou o conteúdo do chat


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | Número do telefone (formato E.164) ou ID do grupo |
| `archive` | boolean | ✅ | true para arquivar, false para desarquivar |

**Exemplo:**
```json
{
  "number": "5511999999999",
  "archive": true
}
```

## Respostas

### ✅ 200 — Chat arquivado/desarquivado com sucesso

```json
{
  "response": "Chat updated successfully"
}
```

### ❌ 400 — Dados da requisição inválidos

```json
{
  "error": "Invalid phone number format"
}
```

### ❌ 401 — Token de autenticação ausente ou inválido

### ❌ 500 — Erro ao executar a operação

```json
{
  "error": "Error archiving chat"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/chat/archive' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999","archive":true}'
```
