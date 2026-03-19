# 🟢 Lista contatos bloqueados

`GET` `/chat/blocklist`

Retorna a lista completa de contatos que foram bloqueados pela instância.
Esta lista é atualizada em tempo real conforme contatos são bloqueados/desbloqueados.


## Respostas

### ✅ 200 — Lista de contatos bloqueados recuperada com sucesso

```json
{
  "blockList": [
    "5511999999999@s.whatsapp.net",
    "5511888888888@s.whatsapp.net"
  ]
}
```

### ❌ 401 — Token inválido ou não fornecido

### ❌ 500 — Erro interno do servidor ou instância não conectada

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/chat/blocklist' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
