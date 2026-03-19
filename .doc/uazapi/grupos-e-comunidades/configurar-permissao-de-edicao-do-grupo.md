# 🔵 Configurar permissão de edição do grupo

`POST` `/group/updateLocked`

Define se apenas administradores podem editar as informações do grupo. 
Quando bloqueado (locked=true), apenas administradores podem alterar nome, descrição, 
imagem e outras configurações do grupo. Quando desbloqueado (locked=false), 
qualquer participante pode editar as informações.

Importante:
- Requer que o usuário seja administrador do grupo
- Afeta edições de nome, descrição, imagem e outras informações do grupo
- Não controla permissões de adição de membros


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `groupjid` | string | ✅ | Identificador único do grupo (JID) |
| `locked` | boolean | ✅ | Define permissões de edição:
- true = apenas admins podem editar infos do grupo
- false = qualquer participante pode editar infos do grupo
 |

**Exemplo:**
```json
{
  "groupjid": "120363308883996631@g.us",
  "locked": true
}
```

## Respostas

### ✅ 200 — Operação realizada com sucesso

```json
{
  "response": "Group lock status changed successfully",
  "group": null,
  "needs_refresh": false
}
```

### ❌ 403 — Usuário não é administrador do grupo

### ❌ 404 — Grupo não encontrado

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/group/updateLocked' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"groupjid":"120363308883996631@g.us","locked":true}'
```
