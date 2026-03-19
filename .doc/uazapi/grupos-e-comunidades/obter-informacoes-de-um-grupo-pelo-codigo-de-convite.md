# 🔵 Obter informações de um grupo pelo código de convite

`POST` `/group/inviteInfo`

Retorna informações detalhadas de um grupo usando um código de convite ou URL completo do WhatsApp.

Esta rota permite:
- Recuperar informações básicas sobre um grupo antes de entrar
- Validar um link de convite
- Obter detalhes como nome do grupo, número de participantes e restrições de entrada


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `invitecode` | string | ✅ | Código de convite ou URL completo do grupo.
Pode ser um código curto ou a URL completa do WhatsApp.
 |

**Exemplo:**
```json
{
  "invitecode": "string"
}
```

## Respostas

### ✅ 200 — Informações do grupo obtidas com sucesso

```json
{
  "JID": "120363153742561022@g.us",
  "Name": "uazapiGO Community",
  "Participants": [
    {
      "JID": "5521987654321@s.whatsapp.net",
      "IsAdmin": true
    }
  ],
  "IsLocked": false,
  "IsAnnounce": false
}
```

### ❌ 400 — Código de convite inválido ou mal formatado

```json
{
  "error": "Invalid invite code"
}
```

### ❌ 404 — Grupo não encontrado ou link de convite expirado

```json
{
  "error": "Group invite link is invalid or has expired"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Failed to retrieve group information"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/group/inviteInfo' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"invitecode":"string"}'
```
