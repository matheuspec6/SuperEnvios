# 🔵 Criar nova campanha (Simples)

`POST` `/sender/simple`

Cria uma nova campanha de envio com configurações básicas

## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `numbers` | array | ✅ | Lista de números para envio |
| `type` | string | ✅ | Tipo da mensagem |
| `folder` | string | — | Nome da campanha de envio |
| `delayMin` | integer | ✅ | Delay mínimo entre mensagens em segundos |
| `delayMax` | integer | ✅ | Delay máximo entre mensagens em segundos |
| `scheduled_for` | integer | ✅ | Timestamp em milissegundos ou minutos a partir de agora para agendamento |
| `info` | string | — | Informações adicionais sobre a campanha |
| `delay` | integer | — | Delay fixo entre mensagens (opcional) |
| `mentions` | string | — | Menções na mensagem em formato JSON |
| `text` | string | — | Texto da mensagem |
| `linkPreview` | boolean | — | Habilitar preview de links em mensagens de texto. O preview será gerado automaticamente a partir da URL contida no texto. |
| `linkPreviewTitle` | string | — | Título personalizado para o preview do link (opcional) |
| `linkPreviewDescription` | string | — | Descrição personalizada para o preview do link (opcional) |
| `linkPreviewImage` | string | — | URL ou dados base64 da imagem para o preview do link (opcional) |
| `linkPreviewLarge` | boolean | — | Se deve usar preview grande ou pequeno (opcional, padrão false) |
| `file` | string | — | URL da mídia ou arquivo (quando type é image, video, audio, document, etc.) |
| `docName` | string | — | Nome do arquivo (quando type é document) |
| `fullName` | string | — | Nome completo (quando type é contact) |
| `phoneNumber` | string | — | Número do telefone (quando type é contact) |
| `organization` | string | — | Organização (quando type é contact) |
| `email` | string | — | Email (quando type é contact) |
| `url` | string | — | URL (quando type é contact) |
| `latitude` | number | — | Latitude (quando type é location) |
| `longitude` | number | — | Longitude (quando type é location) |
| `name` | string | — | Nome do local (quando type é location) |
| `address` | string | — | Endereço (quando type é location) |
| `footerText` | string | — | Texto do rodapé (quando type é list, button, poll ou carousel) |
| `buttonText` | string | — | Texto do botão (quando type é list, button, poll ou carousel) |
| `listButton` | string | — | Texto do botão da lista (quando type é list) |
| `selectableCount` | integer | — | Quantidade de opções selecionáveis (quando type é poll) |
| `choices` | array | — | Lista de opções (quando type é list, button, poll ou carousel). Para carousel, use formato específico com [texto], {imagem} e botões |
| `imageButton` | string | — | URL da imagem para o botão (quando type é button) |

**Exemplo:**
```json
{
  "numbers": [
    "5511999999999@s.whatsapp.net"
  ],
  "type": "string",
  "folder": "Campanha Janeiro",
  "delayMin": 10,
  "delayMax": 30,
  "scheduled_for": 1706198400000,
  "info": "string",
  "delay": 0,
  "mentions": "string",
  "text": "string",
  "linkPreview": true,
  "linkPreviewTitle": "string",
  "linkPreviewDescription": "string",
  "linkPreviewImage": "string",
  "linkPreviewLarge": true,
  "file": "string",
  "docName": "string",
  "fullName": "string",
  "phoneNumber": "string",
  "organization": "string",
  "email": "string",
  "url": "string",
  "latitude": 0,
  "longitude": 0,
  "name": "string",
  "address": "string",
  "footerText": "string",
  "buttonText": "string",
  "listButton": "string",
  "selectableCount": 0,
  "choices": [
    "string"
  ],
  "imageButton": "string"
}
```

## Respostas

### ✅ 200 — campanha criada com sucesso

```json
{
  "folder_id": "string",
  "count": 0,
  "status": "queued"
}
```

### ❌ 400 — Erro nos parâmetros da requisição

```json
{
  "error": "string"
}
```

### ❌ 401 — Erro de autenticação

```json
{
  "error": "string"
}
```

### ❌ 409 — Conflito - campanha já existe

```json
{
  "error": "string"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/sender/simple' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"numbers":["5511999999999@s.whatsapp.net"],"type":"string","folder":"Campanha Janeiro","delayMin":10,"delayMax":30,"scheduled_for":1706198400000,"info":"string","delay":0,"mentions":"string","text":"string","linkPreview":true,"linkPreviewTitle":"string","linkPreviewDescription":"string","linkPreviewImage":"string","linkPreviewLarge":true,"file":"string","docName":"string","fullName":"string","phoneNumber":"string","organization":"string","email":"string","url":"string","latitude":0,"longitude":0,"name":"string","address":"string","footerText":"string","buttonText":"string","listButton":"string","selectableCount":0,"choices":["string"],"imageButton":"string"}'
```
