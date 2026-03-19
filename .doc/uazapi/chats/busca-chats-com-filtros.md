# 🔵 Busca chats com filtros

`POST` `/chat/find`

Busca chats com diversos filtros e ordenação. Suporta filtros em todos os campos do chat, 
paginação e ordenação customizada.

Operadores de filtro:
- `~` : LIKE (contém)
- `!~` : NOT LIKE (não contém)
- `!=` : diferente
- `>=` : maior ou igual
- `>` : maior que
- `<=` : menor ou igual
- `<` : menor que
- Sem operador: LIKE (contém)


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `operator` | string | — | Operador lógico entre os filtros |
| `sort` | string | — | Campo para ordenação (+/-campo). Ex -wa_lastMsgTimestamp |
| `limit` | integer | — | Quantidade máxima de resultados a retornar |
| `offset` | integer | — | Número de registros a pular (para paginação) |
| `wa_fastid` | string | — | — |
| `wa_chatid` | string | — | — |
| `wa_archived` | boolean | — | — |
| `wa_contactName` | string | — | — |
| `wa_name` | string | — | — |
| `name` | string | — | — |
| `wa_isBlocked` | boolean | — | — |
| `wa_isGroup` | boolean | — | — |
| `wa_isGroup_admin` | boolean | — | — |
| `wa_isGroup_announce` | boolean | — | — |
| `wa_isGroup_member` | boolean | — | — |
| `wa_isPinned` | boolean | — | — |
| `wa_label` | string | — | — |
| `lead_tags` | string | — | — |
| `lead_isTicketOpen` | boolean | — | — |
| `lead_assignedAttendant_id` | string | — | — |
| `lead_status` | string | — | — |

**Exemplo:**
```json
{
  "operator": "AND",
  "sort": "-wa_lastMsgTimestamp",
  "limit": 50,
  "offset": 0,
  "wa_isGroup": true,
  "lead_status": "~novo",
  "wa_label": "~importante"
}
```

## Respostas

### ✅ 200 — Lista de chats encontrados

```json
{
  "chats": [],
  "totalChatsStats": {},
  "pagination": {
    "totalRecords": 0,
    "currentPage": 0,
    "totalPages": 0,
    "pageSize": 0,
    "hasNextPage": true,
    "hasPreviousPage": true
  }
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/chat/find' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"operator":"AND","sort":"-wa_lastMsgTimestamp","limit":50,"offset":0,"wa_isGroup":true,"lead_status":"~novo","wa_label":"~importante"}'
```
