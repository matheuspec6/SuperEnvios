# 🔵 Limpar mensagens enviadas

`POST` `/sender/cleardone`

Inicia processo de limpeza de mensagens antigas em lote que já foram enviadas com sucesso. Por padrão, remove mensagens mais antigas que 7 dias.

## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `hours` | integer | — | Quantidade de horas para manter mensagens. Mensagens mais antigas que esse valor serão removidas. |

**Exemplo:**
```json
{
  "hours": 168
}
```

## Respostas

### ✅ 200 — Limpeza iniciada com sucesso

```json
{
  "status": "cleanup started"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/sender/cleardone' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"hours":168}'
```
