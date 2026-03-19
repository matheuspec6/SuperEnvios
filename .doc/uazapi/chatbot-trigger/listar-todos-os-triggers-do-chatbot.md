# 🟢 Listar todos os triggers do chatbot

`GET` `/trigger/list`

Retorna a lista completa de triggers configurados para a instância atual

## Respostas

### ✅ 200 — Lista de triggers retornada com sucesso

```json
[]
```

### ❌ 401 — Não autorizado

```json
{
  "error": "No session"
}
```

### ❌ 500 — Erro no servidor

```json
{
  "error": "Failed to fetch triggers"
}
```

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/trigger/list' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
