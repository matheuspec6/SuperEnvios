# 🟢 Listar campanhas de envio

`GET` `/sender/listfolders`

Retorna todas as campanhas de mensagens em massa com possibilidade de filtro por status

## Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição |
|------|------|:-----------:|-----------|
| `status` | string | — | Filtrar campanhas por status |

## Respostas

### ✅ 200 — Lista de campanhas retornada com sucesso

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
curl -X GET 'https://{subdomain}.uazapi.com/sender/listfolders?status=<status>' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
