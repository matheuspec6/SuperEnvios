# 🟢 Get all temporary workspaces

`GET` `/v1/workspaces/temp`

Get all temporary workspaces with pagination and filtering options

## Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição |
|------|------|:-----------:|-----------|
| `page` | string | — | — |
| `limit` | number | — | — |
| `order` | string | — | — |
| `direction_order` | string | — | — |
| `name` | string | — | — |
| `search` | string | — | — |
| `type` | string | — | — |
| `plan_type` | string | — | — |
| `owner` | string | — | — |
| `partner` | string | — | — |

## Respostas

### ✅ 200 — Success

```json
{}
```

## Exemplo cURL

```bash
curl -X GET 'https://api.hablla.com/v1/workspaces/temp?page=<page>&limit=<limit>&order=<order>&direction_order=<direction_order>&name=<name>&search=<search>&type=<type>&plan_type=<plan_type>&owner=<owner>&partner=<partner>' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
