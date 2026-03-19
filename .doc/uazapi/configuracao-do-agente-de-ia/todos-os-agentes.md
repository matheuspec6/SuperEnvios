# 🟢 Todos os agentes

`GET` `/agent/list`

## Respostas

### ✅ 200 — Lista de todos os agentes de IA

```json
[]
```

### ❌ 401 — Sessão não encontrada

```json
{
  "error": "No session"
}
```

### ❌ 500 — Erro ao buscar agentes

```json
{
  "error": "Failed to fetch agents"
}
```

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/agent/list' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
