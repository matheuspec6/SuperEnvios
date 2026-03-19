# 🔵 Remove um contato da agenda

`POST` `/contact/remove`

Remove um contato da agenda do celular.

O endpoint realiza:
- Remove o contato da agenda usando o WhatsApp AppState
- Atualiza a lista de contatos sincronizada
- Retorna confirmação da remoção


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `phone` | string | ✅ | Número de telefone no formato internacional com código do país obrigatório. 
Para Brasil, deve começar com 55. Aceita variações com/sem símbolo +, 
com/sem parênteses, com/sem hífen e com/sem espaços. Também aceita formato 
JID do WhatsApp (@s.whatsapp.net). Não aceita contatos comerciais (@lid) 
nem grupos (@g.us).
 |

**Exemplo:**
```json
{
  "phone": "string"
}
```

## Respostas

### ✅ 200 — Contato removido com sucesso

```json
{
  "success": true,
  "message": "Contato removido com sucesso",
  "removed_contact": {
    "jid": "5511999999999@s.whatsapp.net",
    "phone": "5511999999999"
  }
}
```

### ❌ 400 — Dados inválidos na requisição

```json
{
  "error": "Número de telefone inválido"
}
```

### ❌ 401 — Sem sessão ativa

```json
{
  "error": "No session"
}
```

### ❌ 404 — Contato não encontrado

```json
{
  "error": "Contato não encontrado na agenda"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Erro ao remover contato"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/contact/remove' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"phone":"string"}'
```
