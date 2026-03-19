# 🟢 Retorna lista de contatos do WhatsApp

`GET` `/contacts`

Retorna a lista de contatos salvos na agenda do celular e que estão no WhatsApp.

O endpoint realiza:
- Busca todos os contatos armazenados
- Retorna dados formatados incluindo JID e informações de nome


## Respostas

### ✅ 200 — Lista de contatos retornada com sucesso

```json
[
  {
    "jid": "5511999999999@s.whatsapp.net",
    "contactName": "João Silva",
    "contact_FirstName": "João"
  }
]
```

### ❌ 401 — Sem sessão ativa

```json
{
  "error": "No session"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Internal server error"
}
```

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/contacts' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
