# 🔵 Silenciar chat

`POST` `/chat/mute`

Silencia notificações de um chat por um período específico. 
As opções de silenciamento são:
* 0 - Remove o silenciamento
* 8 - Silencia por 8 horas
* 168 - Silencia por 1 semana (168 horas)
* -1 - Silencia permanentemente


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | ID do chat no formato 123456789@s.whatsapp.net ou 123456789-123456@g.us |
| `muteEndTime` | integer | ✅ | Duração do silenciamento:
* 0 = Remove silenciamento
* 8 = Silencia por 8 horas
* 168 = Silencia por 1 semana
* -1 = Silencia permanentemente
 |

**Exemplo:**
```json
{
  "number": "5511999999999@s.whatsapp.net",
  "muteEndTime": 8
}
```

## Respostas

### ✅ 200 — Chat silenciado com sucesso

```json
{
  "response": "Chat mute settings updated successfully"
}
```

### ❌ 400 — Duração inválida ou formato de número incorreto

### ❌ 401 — Token inválido ou ausente

### ❌ 404 — Chat não encontrado

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/chat/mute' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999@s.whatsapp.net","muteEndTime":8}'
```
