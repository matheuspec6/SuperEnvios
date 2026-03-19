# 🔵 Delay na fila de mensagens

`POST` `/instance/updateDelaySettings`

Configura o intervalo de tempo entre mensagens diretas (async=true).

### Detalhes
- Configuração aplicada apenas para mensagens diretas (não afeta campanhas)
- Delay mínimo (msg_delay_min): 0 ou mais segundos (0 = sem delay)
- Delay máximo (msg_delay_max): se menor que min, será ajustado para o mesmo valor de min
- Sistema ajusta automaticamente valores negativos para 0

### Exemplo
```json
{
  "msg_delay_min": 0,
  "msg_delay_max": 2
}
```


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `msg_delay_min` | integer | ✅ | Delay mínimo em segundos (0 = sem delay) |
| `msg_delay_max` | integer | ✅ | Delay máximo em segundos |

**Exemplo:**
```json
{
  "msg_delay_min": 0,
  "msg_delay_max": 2
}
```

## Respostas

### ✅ 200 — Sucesso

```json
{
  "instance": null
}
```

### ❌ 400 — Requisição inválida

```json
{
  "error": "Invalid request payload"
}
```

### ❌ 401 — Token inválido ou expirado

```json
{
  "error": "client not found"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Failed to update delay settings"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/instance/updateDelaySettings' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"msg_delay_min":0,"msg_delay_max":2}'
```
