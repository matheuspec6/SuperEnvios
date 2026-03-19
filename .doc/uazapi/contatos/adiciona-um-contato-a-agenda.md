# 🔵 Adiciona um contato à agenda

`POST` `/contact/add`

Adiciona um novo contato à agenda do celular.

O endpoint realiza:
- Adiciona o contato à agenda usando o WhatsApp
- Usa o campo 'name' tanto para o nome completo quanto para o primeiro nome
- Salva as informações do contato na agenda do WhatsApp
- Retorna informações do contato adicionado


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `phone` | string | ✅ | Número de telefone no formato internacional com código do país obrigatório. 
Para Brasil, deve começar com 55. Aceita variações com/sem símbolo +, 
com/sem parênteses, com/sem hífen e com/sem espaços. Também aceita formato 
JID do WhatsApp (@s.whatsapp.net). Não aceita contatos comerciais (@lid) 
nem grupos (@g.us).
 |
| `name` | string | ✅ | Nome completo do contato (será usado como primeiro nome e nome completo) |

**Exemplo:**
```json
{
  "phone": "string",
  "name": "João Silva"
}
```

## Respostas

### ✅ 200 — Contato adicionado com sucesso

```json
{
  "success": true,
  "message": "Contato adicionado com sucesso",
  "contact": {
    "jid": "5511999999999@s.whatsapp.net",
    "name": "João Silva",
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

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Erro ao adicionar contato"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/contact/add' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"phone":"string","name":"João Silva"}'
```
