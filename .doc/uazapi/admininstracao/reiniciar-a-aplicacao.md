# 🔵 Reiniciar a aplicação

`POST` `/admin/restart`

Reinicia toda a aplicação para forçar a reconexão de todas as instâncias de uma vez.

Use apenas em situações realmente necessárias, como instabilidades gerais.
Após o restart, os números entram em reconexão automática e não ficam desconectados permanentemente.


## Respostas

### ✅ 202 — Reinicio agendado com sucesso

```json
{
  "message": "string"
}
```

### ❌ 500 — Erro interno do servidor ao agendar o reinicio

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/admin/restart' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
