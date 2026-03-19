# 🔵 Gerenciar participantes do grupo

`POST` `/group/updateParticipants`

Gerencia participantes do grupo através de diferentes ações:
- Adicionar ou remover participantes
- Promover ou rebaixar administradores
- Aprovar ou rejeitar solicitações pendentes

Requer que o usuário seja administrador do grupo para executar as ações.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `groupjid` | string | ✅ | JID (identificador) do grupo |
| `action` | string | ✅ | Ação a ser executada:
- add: Adicionar participantes ao grupo
- remove: Remover participantes do grupo
- promote: Promover participantes a administradores
- demote: Remover privilégios de administrador
- approve: Aprovar solicitações pendentes de entrada
- reject: Rejeitar solicitações pendentes de entrada
 |
| `participants` | array | ✅ | Lista de números de telefone ou JIDs dos participantes.
Para números de telefone, use formato internacional sem '+' ou espaços.
 |

**Exemplo:**
```json
{
  "groupjid": "120363308883996631@g.us",
  "action": "promote",
  "participants": [
    "5521987654321",
    "5511999887766"
  ]
}
```

## Respostas

### ✅ 200 — Sucesso na operação

```json
{
  "groupUpdated": [
    {
      "JID": "string",
      "Error": 0
    }
  ],
  "group": null,
  "needs_refresh": false
}
```

### ❌ 400 — Erro nos parâmetros da requisição

### ❌ 403 — Usuário não é administrador do grupo

### ❌ 500 — Erro interno do servidor

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/group/updateParticipants' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"groupjid":"120363308883996631@g.us","action":"promote","participants":["5521987654321","5511999887766"]}'
```
