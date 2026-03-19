# 🔵 Sair de um grupo

`POST` `/group/leave`

Remove o usuário atual de um grupo específico do WhatsApp.

Requisitos:
- O usuário deve estar conectado a uma instância válida
- O usuário deve ser um membro do grupo

Comportamentos:
- Se o usuário for o último administrador, o grupo será dissolvido
- Se o usuário for um membro comum, será removido do grupo


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `groupjid` | string | ✅ | Identificador único do grupo (JID)
- Formato: número@g.us
- Exemplo válido: 120363324255083289@g.us
 |

**Exemplo:**
```json
{
  "groupjid": "120363324255083289@g.us"
}
```

## Respostas

### ✅ 200 — Saída do grupo realizada com sucesso

```json
{
  "response": "Group leave successful"
}
```

### ❌ 400 — Erro de payload inválido

```json
{
  "error": "invalid payload"
}
```

### ❌ 500 — Erro interno do servidor ou falha na conexão

```json
{
  "error": "error leaving group"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/group/leave' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"groupjid":"120363324255083289@g.us"}'
```
