# 🟢 Obter as categorias de negócios

`GET` `/business/get/categories`

Retorna as categorias de negócios disponíveis.


## Respostas

### ✅ 200 — Categorias de negócios recuperadas com sucesso

```json
{
  "response": [
    {
      "id": "string",
      "localized_display_name": "string"
    }
  ]
}
```

### ❌ 401 — Token inválido ou expirado

```json
{
  "error": "client not found"
}
```

### ❌ 500 — Erro interno do servidor ao recuperar as categorias de negócios

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/business/get/categories' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
