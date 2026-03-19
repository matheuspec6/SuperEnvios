# 🔵 Criar, atualizar ou excluir resposta rápida

`POST` `/quickreply/edit`

Gerencia templates de respostas rápidas para agilizar o atendimento. Suporta mensagens de texto e mídia.

- Para criar: não inclua o campo `id`
- Para atualizar: inclua o `id` existente
- Para excluir: defina `delete: true` e inclua o `id`

Observação: Templates originados do WhatsApp (onWhatsApp=true) não podem ser modificados ou excluídos.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id` | string | — | Necessário para atualizações/exclusões, omitir para criação |
| `delete` | boolean | — | Definir como true para excluir o template |
| `shortCut` | string | ✅ | Atalho para acesso rápido ao template |
| `type` | string | ✅ | Tipo da mensagem |
| `text` | string | — | Obrigatório para mensagens do tipo texto |
| `file` | string | — | URL ou Base64 para tipos de mídia |
| `docName` | string | — | Nome do arquivo opcional para tipo documento |

**Exemplo:**
```json
{
  "id": "rb9da9c03637452",
  "delete": true,
  "shortCut": "saudacao1",
  "type": "string",
  "text": "Olá! Como posso ajudar hoje?",
  "file": "https://exemplo.com/arquivo.pdf",
  "docName": "apresentacao.pdf"
}
```

## Respostas

### ✅ 200 — Operação concluída com sucesso

```json
{
  "message": "Operação concluída com sucesso",
  "quickReplies": []
}
```

### ❌ 400 — Requisição inválida (erro de validação)

### ❌ 403 — Não é possível modificar template originado do WhatsApp

### ❌ 404 — Template não encontrado

### ❌ 500 — Erro no servidor

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/quickreply/edit' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"id":"rb9da9c03637452","delete":true,"shortCut":"saudacao1","type":"string","text":"Olá! Como posso ajudar hoje?","file":"https://exemplo.com/arquivo.pdf","docName":"apresentacao.pdf"}'
```
