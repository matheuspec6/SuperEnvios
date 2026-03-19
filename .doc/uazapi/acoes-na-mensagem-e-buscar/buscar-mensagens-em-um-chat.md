# 🔵 Buscar mensagens em um chat

`POST` `/message/find`

Busca mensagens com múltiplos filtros disponíveis. Este endpoint permite:

1. **Busca por ID específico**: Use `id` para encontrar uma mensagem exata
2. **Filtrar por chat**: Use `chatid` para mensagens de uma conversa específica
3. **Filtrar por rastreamento**: Use `track_source` e `track_id` para mensagens com dados de tracking
4. **Limitar resultados**: Use `limit` para controlar quantas mensagens retornar
5. **Ordenação**: Resultados ordenados por data (mais recentes primeiro)


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id` | string | — | ID específico da mensagem para busca exata |
| `chatid` | string | — | ID do chat no formato internacional |
| `track_source` | string | — | Origem do rastreamento para filtrar mensagens |
| `track_id` | string | — | ID de rastreamento para filtrar mensagens |
| `limit` | integer | — | Numero maximo de mensagens a retornar (padrao 100) |
| `offset` | integer | — | Deslocamento para paginacao (0 retorna as mensagens mais recentes) |

**Exemplo:**
```json
{
  "id": "user123:r3EB0538",
  "chatid": "5511999999999@s.whatsapp.net",
  "track_source": "chatwoot",
  "track_id": "msg_123456789",
  "limit": 20,
  "offset": 0
}
```

## Respostas

### ✅ 200 — Lista de mensagens encontradas com metadados de paginacao

```json
{
  "returnedMessages": 0,
  "messages": [],
  "limit": 0,
  "offset": 0,
  "nextOffset": 0,
  "hasMore": true
}
```

### ❌ 400 — Parametros invalidos

### ❌ 401 — Token invalido ou expirado

### ❌ 404 — Chat nao encontrado

### ❌ 500 — Erro interno do servidor

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/message/find' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"id":"user123:r3EB0538","chatid":"5511999999999@s.whatsapp.net","track_source":"chatwoot","track_id":"msg_123456789","limit":20,"offset":0}'
```
