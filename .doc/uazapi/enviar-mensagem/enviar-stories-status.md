# 🔵 Enviar Stories (Status)

`POST` `/send/status`

Envia um story (status) com suporte para texto, imagem, vídeo e áudio.

**Suporte a campos de rastreamento**: Este endpoint também suporta `track_source` e `track_id` documentados na tag **"Enviar Mensagem"**.

## Tipos de Status
- text: Texto com estilo e cor de fundo
- image: Imagens com legenda opcional
- video: Vídeos com thumbnail e legenda
- audio: Áudio normal ou mensagem de voz (PTT)

## Cores de Fundo
- 1-3: Tons de amarelo
- 4-6: Tons de verde
- 7-9: Tons de azul
- 10-12: Tons de lilás
- 13: Magenta
- 14-15: Tons de rosa
- 16: Marrom claro
- 17-19: Tons de cinza (19 é o padrão)

## Fontes (para texto)
- 0: Padrão 
- 1-8: Estilos alternativos

## Limites
- Texto: Máximo 656 caracteres
- Imagem: JPG, PNG, GIF
- Vídeo: MP4, MOV
- Áudio: MP3, OGG, WAV (convertido para OGG/OPUS)

## Exemplo
```json
{
  "type": "text",
  "text": "Novidades chegando!",
  "background_color": 7,
  "font": 1
}
```


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `type` | string | ✅ | Tipo do status |
| `text` | string | — | Texto principal ou legenda |
| `background_color` | integer | — | Código da cor de fundo |
| `font` | integer | — | Estilo da fonte (apenas para type=text) |
| `file` | string | — | URL ou Base64 do arquivo de mídia |
| `thumbnail` | string | — | URL ou Base64 da miniatura (opcional para vídeos) |
| `mimetype` | string | — | MIME type do arquivo (opcional) |
| `replyid` | string | — | ID da mensagem para responder |
| `mentions` | string | — | Números para mencionar (separados por vírgula) |
| `readchat` | boolean | — | Marca conversa como lida após envio |
| `readmessages` | boolean | — | Marca últimas mensagens recebidas como lidas |
| `delay` | integer | — | Atraso em milissegundos antes do envio |
| `forward` | boolean | — | Marca a mensagem como encaminhada no WhatsApp |
| `async` | boolean | — | Se true, envia a mensagem de forma assíncrona via fila interna |
| `track_source` | string | — | Origem do rastreamento da mensagem |
| `track_id` | string | — | ID para rastreamento da mensagem (aceita valores duplicados) |

**Exemplo:**
```json
{
  "type": "text",
  "text": "Novidades chegando!",
  "background_color": 7,
  "font": 1,
  "file": "https://example.com/video.mp4",
  "thumbnail": "https://example.com/thumb.jpg",
  "mimetype": "video/mp4",
  "replyid": "3EB0538DA65A59F6D8A251",
  "mentions": "5511999999999,5511888888888",
  "readchat": true,
  "readmessages": true,
  "delay": 1000,
  "forward": false,
  "async": false,
  "track_source": "chatwoot",
  "track_id": "msg_123456789"
}
```

## Respostas

### ✅ 200 — Status enviado com sucesso

```json
{
  "Id": "ABCD1234",
  "content": {},
  "messageTimestamp": 1672531200000,
  "status": "Pending"
}
```

### ❌ 400 — Requisição inválida

```json
{
  "error": "Text too long"
}
```

### ❌ 401 — Não autorizado

```json
{
  "error": "No session"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Failed to upload media"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/send/status' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"type":"text","text":"Novidades chegando!","background_color":7,"font":1,"file":"https://example.com/video.mp4","thumbnail":"https://example.com/thumb.jpg","mimetype":"video/mp4","replyid":"3EB0538DA65A59F6D8A251","mentions":"5511999999999,5511888888888","readchat":true,"readmessages":true,"delay":1000,"forward":false,"async":false,"track_source":"chatwoot","track_id":"msg_123456789"}'
```
