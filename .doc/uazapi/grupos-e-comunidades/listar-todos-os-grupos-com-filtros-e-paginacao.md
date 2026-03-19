# 🔵 Listar todos os grupos com filtros e paginacao

`POST` `/group/list`

Retorna uma lista com todos os grupos disponiveis para a instancia atual do WhatsApp, com opcoes de filtros e paginacao via corpo (POST).
A rota GET continua para quem prefere a listagem direta sem paginacao.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `page` | integer | — | Numero da pagina para paginacao (padrao 1) |
| `pageSize` | integer | — | Quantidade de resultados por pagina (padrao 50, maximo 1000) |
| `limit` | integer | — | Alias opcional para `pageSize` |
| `offset` | integer | — | Deslocamento base zero; se informado recalcula a pagina |
| `search` | string | — | Texto para filtrar grupos por nome/JID |
| `force` | boolean | — | Se definido como `true`, forca a atualizacao do cache de grupos.
Util para garantir que as informacoes mais recentes sejam recuperadas.
 |
| `noParticipants` | boolean | — | Se definido como `true`, retorna a lista de grupos sem incluir os participantes.
Util para otimizar a resposta quando nao ha necessidade dos dados dos participantes.
 |

**Exemplo:**
```json
{
  "page": 0,
  "pageSize": 0,
  "limit": 0,
  "offset": 0,
  "search": "string",
  "force": true,
  "noParticipants": true
}
```

## Respostas

### ✅ 200 — Lista de grupos recuperada com sucesso

```json
{
  "groups": [],
  "pagination": {
    "totalRecords": 0,
    "pageSize": 0,
    "currentPage": 0,
    "totalPages": 0,
    "hasNextPage": true,
    "hasPreviousPage": true
  }
}
```

### ❌ 500 — Erro interno do servidor ao recuperar grupos

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/group/list' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"page":0,"pageSize":0,"limit":0,"offset":0,"search":"string","force":true,"noParticipants":true}'
```
