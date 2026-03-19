# 🔵 Create a workspace

`POST` `/v1/workspaces`

Required request body arguments: name, type.

## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `name` | string | — | Workspace name |
| `type` | string | — | Workspace type |

**Exemplo:**
```json
{}
```

## Respostas

### ✅ 201 — Workspace created successfully

```json
{}
```

## Exemplo cURL

```bash
curl -X POST 'https://api.hablla.com/v1/workspaces' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{}'
```
