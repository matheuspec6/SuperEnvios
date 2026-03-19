# 🔵 Enviar cartão de contato (vCard)

`POST` `/send/contact`

Envia um cartão de contato (vCard) para um contato ou grupo.

## Recursos Específicos

- **vCard completo** com nome, telefones, organização, email e URL
- **Múltiplos números de telefone** (separados por vírgula)
- **Cartão clicável** no WhatsApp para salvar na agenda
- **Informações profissionais** (organização/empresa)

## Campos Comuns

Este endpoint suporta todos os **campos opcionais comuns** documentados na tag **"Enviar Mensagem"**, incluindo:
`delay`, `readchat`, `readmessages`, `replyid`, `mentions`, `forward`, `track_source`, `track_id`, placeholders e envio para grupos.

## Exemplo Básico
```json
{
  "number": "5511999999999",
  "fullName": "João Silva",
  "phoneNumber": "5511999999999,5511888888888",
  "organization": "Empresa XYZ",
  "email": "joao.silva@empresa.com",
  "url": "https://empresa.com/joao"
}
```


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | ID do chat para o qual a mensagem será enviada. Pode ser um número de telefone em formato internacional, um ID de grupo (`@g.us`), um ID de usuário (com `@s.whatsapp.net` ou `@lid`). |
| `fullName` | string | ✅ | Nome completo do contato |
| `phoneNumber` | string | ✅ | Números de telefone (separados por vírgula) |
| `organization` | string | — | Nome da organização/empresa |
| `email` | string | — | Endereço de email |
| `url` | string | — | URL pessoal ou da empresa |
| `replyid` | string | — | ID da mensagem para responder |
| `mentions` | string | — | Números para mencionar (separados por vírgula) |
| `readchat` | boolean | — | Marca conversa como lida após envio |
| `readmessages` | boolean | — | Marca últimas mensagens recebidas como lidas |
| `delay` | integer | — | Atraso em milissegundos antes do envio, durante o atraso apacerá 'Digitando...' |
| `forward` | boolean | — | Marca a mensagem como encaminhada no WhatsApp |
| `track_source` | string | — | Origem do rastreamento da mensagem |
| `track_id` | string | — | ID para rastreamento da mensagem (aceita valores duplicados) |
| `async` | boolean | — | Se true, envia a mensagem de forma assíncrona via fila interna |

**Exemplo:**
```json
{
  "number": "5511999999999",
  "fullName": "João Silva",
  "phoneNumber": "5511999999999,5511888888888",
  "organization": "Empresa XYZ",
  "email": "joao@empresa.com",
  "url": "https://empresa.com/joao",
  "replyid": "3EB0538DA65A59F6D8A251",
  "mentions": "5511999999999,5511888888888",
  "readchat": true,
  "readmessages": true,
  "delay": 1000,
  "forward": true,
  "track_source": "chatwoot",
  "track_id": "msg_123456789",
  "async": false
}
```

## Respostas

### ✅ 200 — Cartão de contato enviado com sucesso

### ❌ 400 — Requisição inválida

```json
{
  "error": "Missing required fields"
}
```

### ❌ 401 — Não autorizado

```json
{
  "error": "Invalid token"
}
```

### ❌ 429 — Limite de requisições excedido

```json
{
  "error": "Rate limit exceeded"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Failed to send contact card"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/send/contact' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999","fullName":"João Silva","phoneNumber":"5511999999999,5511888888888","organization":"Empresa XYZ","email":"joao@empresa.com","url":"https://empresa.com/joao","replyid":"3EB0538DA65A59F6D8A251","mentions":"5511999999999,5511888888888","readchat":true,"readmessages":true,"delay":1000,"forward":true,"track_source":"chatwoot","track_id":"msg_123456789","async":false}'
```
