# 🔵 Obter informações detalhadas de um grupo

`POST` `/group/info`

Recupera informações completas de um grupo do WhatsApp, incluindo:
- Detalhes do grupo
- Participantes
- Configurações
- Link de convite (opcional)


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `groupjid` | string | ✅ | Identificador único do grupo (JID) |
| `getInviteLink` | boolean | — | Recuperar link de convite do grupo |
| `getRequestsParticipants` | boolean | — | Recuperar lista de solicitações pendentes de participação |
| `force` | boolean | — | Forçar atualização, ignorando cache |

**Exemplo:**
```json
{
  "groupjid": "120363153742561022@g.us",
  "getInviteLink": true,
  "getRequestsParticipants": false,
  "force": false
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
curl -X POST 'https://{subdomain}.uazapi.com/group/info' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"groupjid":"120363153742561022@g.us","getInviteLink":true,"getRequestsParticipants":false,"force":false}'
```
