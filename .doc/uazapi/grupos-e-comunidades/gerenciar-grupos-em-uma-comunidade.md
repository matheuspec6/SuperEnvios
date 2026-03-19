# 🔵 Gerenciar grupos em uma comunidade

`POST` `/community/editgroups`

Adiciona ou remove grupos de uma comunidade do WhatsApp. Apenas administradores da comunidade podem executar estas operações.

## Funcionalidades
- Adicionar múltiplos grupos simultaneamente a uma comunidade
- Remover grupos de uma comunidade existente
- Suporta operações em lote

## Limitações
- Os grupos devem existir previamente
- A comunidade deve existir e o usuário deve ser administrador
- Grupos já vinculados não podem ser adicionados novamente
- Grupos não vinculados não podem ser removidos

## Ações Disponíveis
- `add`: Adiciona os grupos especificados à comunidade
- `remove`: Remove os grupos especificados da comunidade


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `community` | string | ✅ | JID (identificador único) da comunidade |
| `action` | string | ✅ | Tipo de operação a ser realizada:
* add - Adiciona grupos à comunidade
* remove - Remove grupos da comunidade
 |
| `groupjids` | array | ✅ | Lista de JIDs dos grupos para adicionar ou remover |

**Exemplo:**
```json
{
  "community": "120363153742561022@g.us",
  "action": "string",
  "groupjids": [
    "120363324255083289@g.us",
    "120363308883996631@g.us"
  ]
}
```

## Respostas

### ✅ 200 — Operação realizada com sucesso

```json
{
  "message": "community updated",
  "success": [
    "string"
  ],
  "failed": [
    "string"
  ]
}
```

### ❌ 400 — Requisição inválida

### ❌ 401 — Não autorizado

### ❌ 403 — Usuário não é administrador da comunidade

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/community/editgroups' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"community":"120363153742561022@g.us","action":"string","groupjids":["120363324255083289@g.us","120363308883996631@g.us"]}'
```
