# 🔵 Criar, atualizar ou excluir um trigger do chatbot

`POST` `/trigger/edit`

Endpoint para gerenciar triggers do chatbot. Suporta:
- Criação de novos triggers
- Atualização de triggers existentes
- Exclusão de triggers por ID


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id` | string | — | ID do trigger. Vazio para criação, obrigatório para atualização/exclusão |
| `delete` | boolean | — | Quando verdadeiro, exclui o trigger especificado pelo id |
| `trigger` | object | ✅ | — |

**Exemplo:**
```json
{
  "id": "string",
  "delete": true,
  "trigger": null
}
```

## Respostas

### ✅ 200 — Trigger atualizado com sucesso

### ✅ 201 — Trigger criado com sucesso

### ❌ 400 — Corpo da requisição inválido ou campos obrigatórios ausentes

```json
{
  "error": "string"
}
```

### ❌ 404 — Trigger não encontrado

```json
{
  "error": "string"
}
```

### ❌ 500 — Erro no servidor

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/trigger/edit' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"id":"string","delete":true,"trigger":null}'
```
