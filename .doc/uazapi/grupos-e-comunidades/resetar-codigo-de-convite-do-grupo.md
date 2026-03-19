# 🔵 Resetar código de convite do grupo

`POST` `/group/resetInviteCode`

Gera um novo código de convite para o grupo, invalidando o código de convite anterior. 
Somente administradores do grupo podem realizar esta ação.

Principais características:
- Invalida o link de convite antigo
- Cria um novo link único
- Retorna as informações atualizadas do grupo


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `groupjid` | string | ✅ | Identificador único do grupo (JID) |

**Exemplo:**
```json
{
  "groupjid": "120363308883996631@g.us"
}
```

## Respostas

### ✅ 200 — Código de convite resetado com sucesso

```json
{
  "InviteLink": "https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv",
  "group": null,
  "needs_refresh": false
}
```

### ❌ 400 — Erro de validação

```json
{
  "error": "Could not parse Group JID"
}
```

### ❌ 403 — Usuário sem permissão

```json
{
  "error": "User is not an admin of this group"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Failed to reset group invite link"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/group/resetInviteCode' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"groupjid":"120363308883996631@g.us"}'
```
