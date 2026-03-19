# 🔵 Configurar permissões de envio de mensagens no grupo

`POST` `/group/updateAnnounce`

Define as permissões de envio de mensagens no grupo, permitindo restringir o envio apenas para administradores.

Quando ativado (announce=true):
- Apenas administradores podem enviar mensagens
- Outros participantes podem apenas ler
- Útil para anúncios importantes ou controle de spam

Quando desativado (announce=false):
- Todos os participantes podem enviar mensagens
- Configuração padrão para grupos normais

Requer que o usuário seja administrador do grupo para fazer alterações.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `groupjid` | string | ✅ | Identificador único do grupo no formato xxxx@g.us |
| `announce` | boolean | ✅ | Controla quem pode enviar mensagens no grupo |

**Exemplo:**
```json
{
  "groupjid": "120363339858396166@g.us",
  "announce": true
}
```

## Respostas

### ✅ 200 — Configuração atualizada com sucesso

```json
{
  "response": "Group announce enabled successfully",
  "group": null,
  "needs_refresh": false
}
```

### ❌ 401 — Token de autenticação ausente ou inválido

### ❌ 403 — Usuário não é administrador do grupo

### ❌ 404 — Grupo não encontrado

### ❌ 500 — Erro interno do servidor ou falha na API do WhatsApp

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/group/updateAnnounce' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"groupjid":"120363339858396166@g.us","announce":true}'
```
