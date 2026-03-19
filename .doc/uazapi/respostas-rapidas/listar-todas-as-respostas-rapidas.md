# 🟢 Listar todas as respostas rápidas

`GET` `/quickreply/showall`

Retorna todas as respostas rápidas cadastradas para a instância autenticada

## Respostas

### ✅ 200 — Lista de respostas rápidas

```json
[]
```

### ❌ 500 — Erro no servidor

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/quickreply/showall' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
