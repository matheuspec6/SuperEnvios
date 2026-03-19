# 🔴 Limpar toda fila de mensagens

`DELETE` `/sender/clearall`

Remove todas as mensagens da fila de envio em massa, incluindo mensagens pendentes e já enviadas.
Esta é uma operação irreversível.


## Respostas

### ✅ 200 — Fila de mensagens limpa com sucesso

```json
{
  "status": "processed",
  "messages_deleted": 150,
  "folders_deleted": 3
}
```

### ❌ 401 — Não autorizado - token inválido ou ausente

```json
{
  "error": "Token inválido ou ausente"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X DELETE 'https://{subdomain}.uazapi.com/sender/clearall' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
