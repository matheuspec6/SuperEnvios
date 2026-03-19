# 🔵 Atualizar nome do grupo

`POST` `/group/updateName`

Altera o nome de um grupo do WhatsApp. Apenas administradores do grupo podem realizar esta operação.
O nome do grupo deve seguir as diretrizes do WhatsApp e ter entre 1 e 25 caracteres.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `groupjid` | string | ✅ | Identificador único do grupo no formato JID |
| `name` | string | ✅ | Novo nome para o grupo |

**Exemplo:**
```json
{
  "groupjid": "120363339858396166@g.us",
  "name": "Grupo de Suporte"
}
```

## Respostas

### ✅ 200 — Nome do grupo atualizado com sucesso

```json
{
  "response": "Group name updated successfully",
  "group": null,
  "needs_refresh": false
}
```

### ❌ 400 — Erro de validação na requisição

```json
{
  "error": "Invalid payload"
}
```

### ❌ 401 — Token de autenticação ausente ou inválido

```json
{
  "error": "Unauthorized"
}
```

### ❌ 403 — Usuário não é administrador do grupo

```json
{
  "error": "User is not an admin of this group"
}
```

### ❌ 404 — Grupo não encontrado

```json
{
  "error": "Group not found"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Failed to update group name"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/group/updateName' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"groupjid":"120363339858396166@g.us","name":"Grupo de Suporte"}'
```
