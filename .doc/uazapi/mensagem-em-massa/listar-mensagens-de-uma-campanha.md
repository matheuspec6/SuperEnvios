# 🔵 Listar mensagens de uma campanha

`POST` `/sender/listmessages`

Retorna a lista de mensagens de uma campanha específica, com opções de filtro por status e paginação

## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `folder_id` | string | ✅ | ID da campanha a ser consultada |
| `messageStatus` | string | — | Status das mensagens para filtrar |
| `page` | integer | — | Número da página para paginação |
| `pageSize` | integer | — | Quantidade de itens por página |

**Exemplo:**
```json
{
  "folder_id": "string",
  "messageStatus": "string",
  "page": 0,
  "pageSize": 0
}
```

## Respostas

### ✅ 200 — Lista de mensagens retornada com sucesso

```json
{
  "messages": [],
  "pagination": {
    "total": 0,
    "page": 0,
    "pageSize": 0,
    "lastPage": 0
  }
}
```

### ❌ 400 — Requisição inválida

```json
{
  "error": "folder_id is required"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Failed to fetch messages"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/sender/listmessages' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"folder_id":"string","messageStatus":"string","page":0,"pageSize":0}'
```
