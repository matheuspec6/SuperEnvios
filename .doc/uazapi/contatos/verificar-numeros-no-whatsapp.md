# 🔵 Verificar Números no WhatsApp

`POST` `/chat/check`

Verifica se números fornecidos estão registrados no WhatsApp e retorna informações detalhadas.

### Funcionalidades:
- Verifica múltiplos números simultaneamente
- Suporta números individuais e IDs de grupo
- Retorna nome verificado quando disponível
- Identifica grupos e comunidades
- Verifica subgrupos de comunidades

**Comportamento específico**:
- Para números individuais:
  - Verifica registro no WhatsApp
  - Retorna nome verificado se disponível
  - Normaliza formato do número
- Para grupos:
  - Verifica existência
  - Retorna nome do grupo
  - Retorna id do grupo de anúncios se buscado por id de comunidade


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `numbers` | array | — | Lista de números ou IDs de grupo para verificar |

**Exemplo:**
```json
{
  "numbers": [
    "5511999999999",
    "123456789@g.us"
  ]
}
```

## Respostas

### ✅ 200 — Resultado da verificação

```json
[
  {
    "query": "string",
    "jid": "string",
    "lid": "string",
    "isInWhatsapp": true,
    "verifiedName": "string",
    "groupName": "string",
    "error": "string"
  }
]
```

### ❌ 400 — Payload inválido ou sem números

```json
{
  "error": "Missing numbers in payload"
}
```

### ❌ 401 — Sem sessão ativa

```json
{
  "error": "No active session"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "WhatsApp client is not connected"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/chat/check' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"numbers":["5511999999999","123456789@g.us"]}'
```
