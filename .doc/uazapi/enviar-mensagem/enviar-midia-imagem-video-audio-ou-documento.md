# 🔵 Enviar mídia (imagem, vídeo, áudio ou documento)

`POST` `/send/media`

Envia diferentes tipos de mídia para um contato ou grupo. Suporta URLs ou arquivos base64.

## Tipos de Mídia Suportados
- **`image`**: Imagens (JPG preferencialmente)
- **`video`**: Vídeos (apenas MP4)
- **`document`**: Documentos (PDF, DOCX, XLSX, etc)
- **`audio`**: Áudio comum (MP3 ou OGG)
- **`myaudio`**: Mensagem de voz (alternativa ao PTT)
- **`ptt`**: Mensagem de voz (Push-to-Talk)
- **`ptv`**: Mensagem de vídeo (Push-to-Video)
- **`sticker`**: Figurinha/Sticker

## Recursos Específicos
- **Upload por URL ou base64**
- **Caption/legenda** opcional com suporte a placeholders
- **Nome personalizado** para documentos (`docName`)
- **Geração automática de thumbnails**
- **Compressão otimizada** conforme o tipo

## Campos Comuns

Este endpoint suporta todos os **campos opcionais comuns** documentados na tag **"Enviar Mensagem"**, incluindo:
`delay`, `readchat`, `readmessages`, `replyid`, `mentions`, `forward`, `track_source`, `track_id`, placeholders e envio para grupos.

## Exemplos Básicos

### Imagem Simples
```json
{
  "number": "5511999999999",
  "type": "image",
  "file": "https://exemplo.com/foto.jpg"
}
```

### Documento com Nome
```json
{
  "number": "5511999999999",
  "type": "document",
  "file": "https://exemplo.com/contrato.pdf",
  "docName": "Contrato.pdf",
  "text": "Segue o documento solicitado"
}
```


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | ID do chat para o qual a mensagem será enviada. Pode ser um número de telefone em formato internacional, um ID de grupo (`@g.us`), um ID de usuário (com `@s.whatsapp.net` ou `@lid`). |
| `type` | string | ✅ | Tipo de mídia (image, video, document, audio, myaudio, ptt, ptv, sticker) |
| `file` | string | ✅ | URL ou base64 do arquivo |
| `text` | string | — | Texto descritivo (caption) - aceita placeholders |
| `docName` | string | — | Nome do arquivo (apenas para documents) |
| `thumbnail` | string | — | URL ou base64 de thumbnail personalizado para vídeos e documentos |
| `mimetype` | string | — | MIME type do arquivo (opcional, detectado automaticamente) |
| `replyid` | string | — | ID da mensagem para responder |
| `mentions` | string | — | Números para mencionar (separados por vírgula) |
| `readchat` | boolean | — | Marca conversa como lida após envio |
| `readmessages` | boolean | — | Marca últimas mensagens recebidas como lidas |
| `delay` | integer | — | Atraso em milissegundos antes do envio, durante o atraso apacerá 'Digitando...' ou 'Gravando áudio...' |
| `forward` | boolean | — | Marca a mensagem como encaminhada no WhatsApp |
| `track_source` | string | — | Origem do rastreamento da mensagem |
| `track_id` | string | — | ID para rastreamento da mensagem (aceita valores duplicados) |
| `async` | boolean | — | Se true, envia a mensagem de forma assíncrona via fila interna |

**Exemplo:**
```json
{
  "number": "5511999999999",
  "type": "image",
  "file": "https://exemplo.com/imagem.jpg",
  "text": "Veja esta foto!",
  "docName": "relatorio.pdf",
  "thumbnail": "https://exemplo.com/thumb.jpg",
  "mimetype": "application/pdf",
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

### ✅ 200 — Mídia enviada com sucesso

### ❌ 400 — Requisição inválida

```json
{
  "error": "Invalid media type or file format"
}
```

### ❌ 401 — Não autorizado

```json
{
  "error": "Invalid token"
}
```

### ❌ 413 — Arquivo muito grande

```json
{
  "error": "File size exceeds limit"
}
```

### ❌ 415 — Formato de mídia não suportado

```json
{
  "error": "Unsupported media format"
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
curl -X POST 'https://{subdomain}.uazapi.com/send/media' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999","type":"image","file":"https://exemplo.com/imagem.jpg","text":"Veja esta foto!","docName":"relatorio.pdf","thumbnail":"https://exemplo.com/thumb.jpg","mimetype":"application/pdf","replyid":"3EB0538DA65A59F6D8A251","mentions":"5511999999999,5511888888888","readchat":true,"readmessages":true,"delay":1000,"forward":true,"track_source":"chatwoot","track_id":"msg_123456789","async":false}'
```
