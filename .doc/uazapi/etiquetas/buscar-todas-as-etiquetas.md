# 🟢 Buscar todas as etiquetas

`GET` `/labels`

Retorna a lista completa de etiquetas da instância.


## Respostas

### ✅ 200 — Lista de etiquetas retornada com sucesso

```json
[]
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Failed to fetch labels from database"
}
```

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/labels' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
