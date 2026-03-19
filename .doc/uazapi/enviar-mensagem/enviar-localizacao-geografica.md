# 🔵 Enviar localização geográfica

`POST` `/send/location`

Envia uma localização geográfica para um contato ou grupo.

## Recursos Específicos

- **Coordenadas precisas** (latitude e longitude obrigatórias)
- **Nome do local** para identificação
- **Endereço completo** para exibição detalhada
- **Mapa interativo** no WhatsApp para navegação
- **Pin personalizado** com nome do local

## Campos Comuns

Este endpoint suporta todos os **campos opcionais comuns** documentados na tag **"Enviar Mensagem"**, incluindo:
`delay`, `readchat`, `readmessages`, `replyid`, `mentions`, `forward`, `track_source`, `track_id`, placeholders e envio para grupos.

## Exemplo Básico
```json
{
  "number": "5511999999999",
  "name": "Maracanã",
  "address": "Av. Pres. Castelo Branco - Maracanã, Rio de Janeiro - RJ",
  "latitude": -22.912982815767986,
  "longitude": -43.23028153499254
}
```


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | ID do chat para o qual a mensagem será enviada. Pode ser um número de telefone em formato internacional, um ID de grupo (`@g.us`), um ID de usuário (com `@s.whatsapp.net` ou `@lid`). |
| `name` | string | — | Nome do local |
| `address` | string | — | Endereço do local |
| `latitude` | number | ✅ | Latitude (-90 a 90) |
| `longitude` | number | ✅ | Longitude (-180 a 180) |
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
  "name": "MASP",
  "address": "Av. Paulista, 1578 - Bela Vista, São Paulo - SP",
  "latitude": -23.5616,
  "longitude": -46.6562,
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

### ✅ 200 — Localização enviada com sucesso

### ❌ 400 — Requisição inválida

```json
{
  "error": "Invalid coordinates or missing number"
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
  "error": "Failed to send location"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/send/location' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999","name":"MASP","address":"Av. Paulista, 1578 - Bela Vista, São Paulo - SP","latitude":-23.5616,"longitude":-46.6562,"replyid":"3EB0538DA65A59F6D8A251","mentions":"5511999999999,5511888888888","readchat":true,"readmessages":true,"delay":1000,"forward":true,"track_source":"chatwoot","track_id":"msg_123456789","async":false}'
```
