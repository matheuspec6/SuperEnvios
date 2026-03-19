# 🟢 Lista todas as funções de API

`GET` `/function/list`

Retorna todas as funções de API configuradas para a instância atual

## Respostas

### ✅ 200 — Lista de funções recuperada com sucesso

```json
[]
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/function/list' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
