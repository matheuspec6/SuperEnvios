# 🔵 Entrar em um grupo usando código de convite

`POST` `/group/join`

Permite entrar em um grupo do WhatsApp usando um código de convite ou URL completo. 

Características:
- Suporta código de convite ou URL completo
- Valida o código antes de tentar entrar no grupo
- Retorna informações básicas do grupo após entrada bem-sucedida
- Trata possíveis erros como convite inválido ou expirado


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `invitecode` | string | ✅ | Código de convite ou URL completo do grupo. 
Formatos aceitos:
- Código completo: "IYnl5Zg9bUcJD32rJrDzO7"
- URL completa: "https://chat.whatsapp.com/IYnl5Zg9bUcJD32rJrDzO7"
 |

**Exemplo:**
```json
{
  "invitecode": "https://chat.whatsapp.com/IYnl5Zg9bUcJD32rJrDzO7"
}
```

## Respostas

### ✅ 200 — Entrada no grupo realizada com sucesso

```json
{
  "response": "Group join successful",
  "group": null,
  "needs_refresh": false
}
```

### ❌ 400 — Código de convite inválido

```json
{
  "error": "Invalid invite code"
}
```

### ❌ 403 — Usuário já está no grupo ou não tem permissão para entrar

```json
{
  "error": "Unable to join group"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Error processing group invite"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/group/join' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"invitecode":"https://chat.whatsapp.com/IYnl5Zg9bUcJD32rJrDzO7"}'
```
