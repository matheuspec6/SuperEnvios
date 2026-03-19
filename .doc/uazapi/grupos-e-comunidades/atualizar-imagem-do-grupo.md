# 🔵 Atualizar imagem do grupo

`POST` `/group/updateImage`

Altera a imagem do grupo especificado. A imagem pode ser enviada como URL ou como string base64.

Requisitos da imagem:
- Formato: JPEG
- Resolução máxima: 640x640 pixels
- Imagens maiores ou diferente de JPEG não são aceitas pelo WhatsApp

Para remover a imagem atual, envie "remove" ou "delete" no campo image.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `groupjid` | string | ✅ | JID do grupo |
| `image` | string | ✅ | URL da imagem, string base64 ou "remove"/"delete" para remover.
A imagem deve estar em formato JPEG e ter resolução máxima de 640x640.
 |

**Exemplo:**
```json
{
  "groupjid": "120363308883996631@g.us",
  "image": "string"
}
```

## Respostas

### ✅ 200 — Imagem atualizada com sucesso

```json
{
  "response": "Group image updated successfully",
  "group": null,
  "needs_refresh": false
}
```

### ❌ 400 — Erro nos parâmetros da requisição

### ❌ 401 — Token inválido ou expirado

### ❌ 403 — Usuário não é administrador do grupo

### ❌ 413 — Imagem muito grande

### ❌ 415 — Formato de imagem inválido

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/group/updateImage' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"groupjid":"120363308883996631@g.us","image":"string"}'
```
