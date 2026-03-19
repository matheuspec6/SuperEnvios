# 🔵 Listar todos os contatos com paginacao

`POST` `/contacts/list`

Retorna uma lista paginada de contatos da instancia do WhatsApp. 
Use este endpoint (POST) para controlar pagina, tamanho e offset via corpo da requisicao.
A rota GET `/contacts` continua disponivel para quem prefere a lista completa sem paginacao.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `page` | integer | — | Numero da pagina para paginacao (padrao 1) |
| `pageSize` | integer | — | Quantidade de resultados por pagina (padrao 100, maximo 1000) |
| `limit` | integer | — | Alias opcional para `pageSize` |
| `offset` | integer | — | Deslocamento base zero para paginacao; se informado recalcula a pagina |

**Exemplo:**
```json
{
  "page": 0,
  "pageSize": 0,
  "limit": 0,
  "offset": 0
}
```

## Respostas

### ✅ 200 — Lista de contatos recuperada com sucesso

```json
{
  "contacts": [
    {
      "jid": "5511999999999@s.whatsapp.net",
      "contact_name": "Joao Silva",
      "contact_FirstName": "Joao"
    }
  ],
  "pagination": {
    "totalRecords": 0,
    "totalDeviceContacts": 0,
    "pageSize": 0,
    "currentPage": 0,
    "totalPages": 0,
    "hasNextPage": true,
    "hasPreviousPage": true
  }
}
```

### ❌ 401 — Token nao fornecido ou invalido

```json
{
  "error": "No session"
}
```

### ❌ 500 — Erro interno do servidor ao recuperar contatos

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/contacts/list' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"page":0,"pageSize":0,"limit":0,"offset":0}'
```
