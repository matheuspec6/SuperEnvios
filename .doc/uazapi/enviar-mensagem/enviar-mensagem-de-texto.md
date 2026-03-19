# 🔵 Enviar mensagem de texto

`POST` `/send/text`

Envia uma mensagem de texto para um contato ou grupo.

## Recursos Específicos

- **Preview de links** com suporte a personalização automática ou customizada
- **Formatação básica** do texto
- **Substituição automática de placeholders** dinâmicos

## Campos Comuns

Este endpoint suporta todos os **campos opcionais comuns** documentados na tag **"Enviar Mensagem"**, incluindo:
`delay`, `readchat`, `readmessages`, `replyid`, `mentions`, `forward`, `track_source`, `track_id`, placeholders e envio para grupos.

## Preview de Links

### Preview Automático
```json
{
  "number": "5511999999999",
  "text": "Confira: https://exemplo.com",
  "linkPreview": true
}
```

### Preview Personalizado
```json
{
  "number": "5511999999999",
  "text": "Confira nosso site! https://exemplo.com",
  "linkPreview": true,
  "linkPreviewTitle": "Título Personalizado",
  "linkPreviewDescription": "Uma descrição personalizada do link",
  "linkPreviewImage": "https://exemplo.com/imagem.jpg",
  "linkPreviewLarge": true
}
```


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | ID do chat para o qual a mensagem será enviada. Pode ser um número de telefone em formato internacional, um ID de grupo (`@g.us`), um ID de usuário (com `@s.whatsapp.net` ou `@lid`). |
| `text` | string | ✅ | Texto da mensagem (aceita placeholders) |
| `linkPreview` | boolean | — | Ativa/desativa preview de links. Se true, procura automaticamente um link no texto para gerar preview.

Comportamento:
- Se apenas linkPreview=true: gera preview automático do primeiro link encontrado no texto
- Se fornecidos campos personalizados (title, description, image): usa os valores fornecidos
- Se campos personalizados parciais: combina com dados automáticos do link como fallback
 |
| `linkPreviewTitle` | string | — | Define um título personalizado para o preview do link |
| `linkPreviewDescription` | string | — | Define uma descrição personalizada para o preview do link |
| `linkPreviewImage` | string | — | URL ou Base64 da imagem para usar no preview do link |
| `linkPreviewLarge` | boolean | — | Se true, gera um preview grande com upload da imagem. Se false, gera um preview pequeno sem upload |
| `replyid` | string | — | ID da mensagem para responder |
| `mentions` | string | — | Números para mencionar (separados por vírgula) |
| `readchat` | boolean | — | Marca conversa como lida após envio |
| `readmessages` | boolean | — | Marca últimas mensagens recebidas como lidas |
| `delay` | integer | — | Atraso em milissegundos antes do envio, durante o atraso apacerá 'Digitando...' |
| `forward` | boolean | — | Marca a mensagem como encaminhada no WhatsApp |
| `track_source` | string | — | Origem do rastreamento da mensagem |
| `track_id` | string | — | ID para rastreamento da mensagem (aceita valores duplicados) |
| `async` | boolean | — | Se true, envia a mensagem de forma assíncrona via fila interna. Útil para alto volume de mensagens. |

**Exemplo:**
```json
{
  "number": "5511999999999",
  "text": "Olá {{name}}! Como posso ajudar?",
  "linkPreview": true,
  "linkPreviewTitle": "Título Personalizado",
  "linkPreviewDescription": "Descrição personalizada do link",
  "linkPreviewImage": "https://exemplo.com/imagem.jpg",
  "linkPreviewLarge": true,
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

### ✅ 200 — Mensagem enviada com sucesso

### ❌ 400 — Requisição inválida

```json
{
  "error": "Missing number or text"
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
  "error": "Failed to send message"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/send/text' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999","text":"Olá {{name}}! Como posso ajudar?","linkPreview":true,"linkPreviewTitle":"Título Personalizado","linkPreviewDescription":"Descrição personalizada do link","linkPreviewImage":"https://exemplo.com/imagem.jpg","linkPreviewLarge":true,"replyid":"3EB0538DA65A59F6D8A251","mentions":"5511999999999,5511888888888","readchat":true,"readmessages":true,"delay":1000,"forward":true,"track_source":"chatwoot","track_id":"msg_123456789","async":false}'
```
