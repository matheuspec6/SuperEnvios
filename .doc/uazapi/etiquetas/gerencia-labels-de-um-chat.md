# 🔵 Gerencia labels de um chat

`POST` `/chat/labels`

Atualiza as labels associadas a um chat específico. Este endpoint oferece três modos de operação:

1. **Definir todas as labels** (labelids): Define o conjunto completo de labels para o chat, substituindo labels existentes
2. **Adicionar uma label** (add_labelid): Adiciona uma única label ao chat sem afetar as existentes
3. **Remover uma label** (remove_labelid): Remove uma única label do chat sem afetar as outras

**Importante**: Use apenas um dos três parâmetros por requisição. Labels inexistentes serão rejeitadas.

As labels devem ser fornecidas no formato id ou labelid encontradas na função get labels.


## Body (JSON)

## Respostas

### ✅ 200 — Labels atualizadas com sucesso

```json
{
  "response": "string",
  "editions": [
    "string"
  ]
}
```

### ❌ 400 — Erro na requisição

```json
{
  "error": "Use only one operation: labelids, add_labelid, or remove_labelid"
}
```

### ❌ 404 — Chat não encontrado

```json
{
  "error": "Chat not found"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/chat/labels' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{}'
```
