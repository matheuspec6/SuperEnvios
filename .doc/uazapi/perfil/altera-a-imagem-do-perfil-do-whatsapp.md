# 🔵 Altera a imagem do perfil do WhatsApp

`POST` `/profile/image`

Altera a imagem de perfil da instância do WhatsApp.

O endpoint realiza:
- Atualiza a imagem do perfil usando 
- Processa a imagem (URL, base64 ou comando de remoção)
- Sincroniza a mudança com o servidor do WhatsApp
- Retorna confirmação da alteração

**Importante**: 
- A instância deve estar conectada ao WhatsApp
- A imagem será visível para todos os contatos
- A imagem deve estar em formato JPEG e tamanho 640x640 pixels


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `image` | object | ✅ | URL da imagem |

**Exemplo:**
```json
{
  "image": "https://picsum.photos/640/640.jpg"
}
```

## Respostas

### ✅ 200 — Imagem do perfil alterada com sucesso

```json
{
  "success": true,
  "message": "Imagem do perfil alterada com sucesso",
  "profile": {
    "image_updated": true,
    "image_removed": false,
    "updated_at": 1704067200
  }
}
```

### ❌ 400 — Dados inválidos na requisição

```json
{
  "error": "Formato de imagem inválido ou URL inacessível"
}
```

### ❌ 401 — Sem sessão ativa

```json
{
  "error": "No session"
}
```

### ❌ 403 — Ação não permitida

```json
{
  "error": "Limite de alterações excedido ou conta com restrições"
}
```

### ❌ 413 — Imagem muito grande

```json
{
  "error": "Imagem muito grande, tamanho máximo permitido excedido"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Erro ao alterar imagem do perfil"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/profile/image' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"image":"https://picsum.photos/640/640.jpg"}'
```
