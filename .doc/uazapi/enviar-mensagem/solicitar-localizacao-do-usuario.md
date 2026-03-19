# 🔵 Solicitar localização do usuário

`POST` `/send/location-button`

Este endpoint envia uma mensagem com um botão que solicita a localização do usuário.
Quando o usuário clica no botão, o WhatsApp abre a interface para compartilhar a localização atual.

## Campos Comuns

Este endpoint suporta todos os **campos opcionais comuns** documentados na tag **"Enviar Mensagem"**, incluindo:
`delay`, `readchat`, `readmessages`, `replyid`, `mentions`, `forward`, `track_source`, `track_id`, placeholders e envio para grupos.

## Estrutura do Payload

```json
{
  "number": "5511999999999",
  "text": "Por favor, compartilhe sua localização",
  "delay": 0,
  "readchat": true
}
```

## Exemplo de Uso

```json
{
  "number": "5511999999999",
  "text": "Para continuar o atendimento, clique no botão abaixo e compartilhe sua localização"
}
```

> **Nota**: O botão de localização é adicionado automaticamente à mensagem


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | ID do chat para o qual a mensagem será enviada. Pode ser um número de telefone em formato internacional, um ID de grupo (`@g.us`), um ID de usuário (com `@s.whatsapp.net` ou `@lid`). |
| `text` | string | ✅ | Texto da mensagem que será exibida |
| `delay` | integer | — | Atraso em milissegundos antes do envio |
| `readchat` | boolean | — | Se deve marcar a conversa como lida após envio |
| `readmessages` | boolean | — | Marca últimas mensagens recebidas como lidas |
| `replyid` | string | — | ID da mensagem para responder |
| `mentions` | string | — | Números para mencionar (separados por vírgula) |
| `async` | boolean | — | Se true, envia a mensagem de forma assíncrona via fila interna |
| `track_source` | string | — | Origem do rastreamento da mensagem |
| `track_id` | string | — | ID para rastreamento da mensagem (aceita valores duplicados) |

**Exemplo:**
```json
{
  "number": "5511999999999",
  "text": "Por favor, compartilhe sua localização",
  "delay": 0,
  "readchat": true,
  "readmessages": true,
  "replyid": "3EB0538DA65A59F6D8A251",
  "mentions": "5511999999999,5511888888888",
  "async": false,
  "track_source": "chatwoot",
  "track_id": "msg_123456789"
}
```

## Respostas

### ✅ 200 — Localização enviada com sucesso

### ❌ 400 — Requisição inválida

```json
{
  "error": "Missing required fields or invalid coordinates"
}
```

### ❌ 401 — Não autorizado

```json
{
  "error": "Invalid token"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Failed to send location"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/send/location-button' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999","text":"Por favor, compartilhe sua localização","delay":0,"readchat":true,"readmessages":true,"replyid":"3EB0538DA65A59F6D8A251","mentions":"5511999999999,5511888888888","async":false,"track_source":"chatwoot","track_id":"msg_123456789"}'
```
