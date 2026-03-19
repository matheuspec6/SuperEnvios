# 🔵 Atualizar descrição do grupo

`POST` `/group/updateDescription`

Altera a descrição (tópico) do grupo WhatsApp especificado.
Requer que o usuário seja administrador do grupo.
A descrição aparece na tela de informações do grupo e pode ser visualizada por todos os participantes.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `groupjid` | string | ✅ | JID (ID) do grupo no formato xxxxx@g.us |
| `description` | string | ✅ | Nova descrição/tópico do grupo |

**Exemplo:**
```json
{
  "groupjid": "120363339858396166@g.us",
  "description": "Grupo oficial de suporte"
}
```

## Respostas

### ✅ 200 — Descrição atualizada com sucesso

```json
{
  "response": "Group description updated successfully",
  "group": null,
  "needs_refresh": false
}
```

### ❌ 401 — Token inválido ou ausente

### ❌ 403 — Usuário não é administrador do grupo

### ❌ 404 — Grupo não encontrado

### ❌ 413 — Descrição excede o limite máximo permitido

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/group/updateDescription' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"groupjid":"120363339858396166@g.us","description":"Grupo oficial de suporte"}'
```
