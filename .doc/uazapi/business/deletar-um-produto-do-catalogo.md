# 🔵 Deletar um produto do catálogo

`POST` `/business/catalog/delete`

Deleta um produto específico do catálogo.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id` | string | ✅ | O ID do produto. |

**Exemplo:**
```json
{
  "id": "string"
}
```

## Respostas

### ✅ 200 — Produto deletado com sucesso

```json
{
  "response": "Deleted product"
}
```

### ❌ 400 — Requisição inválida

```json
{
  "error": "invalid payload"
}
```

### ❌ 401 — Token inválido ou expirado

```json
{
  "error": "client not found"
}
```

### ❌ 500 — Erro interno do servidor ao deletar o produto

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/business/catalog/delete' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"id":"string"}'
```
