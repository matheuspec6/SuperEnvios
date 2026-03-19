# 🔵 Obter Detalhes Completos

`POST` `/chat/details`

Retorna informações **completas** sobre um contato ou chat, incluindo **todos os campos disponíveis** do modelo Chat.

### Funcionalidades:
- **Retorna chat completo**: Todos os campos do modelo Chat (mais de 60 campos)
- **Busca informações para contatos individuais e grupos**
- **URLs de imagem em dois tamanhos**: preview (menor) ou full (original)
- **Combina informações de diferentes fontes**: WhatsApp, contatos salvos, leads
- **Atualiza automaticamente dados desatualizados** no banco

### Campos Retornados:
- **Informações básicas**: id, wa_fastid, wa_chatid, owner, name, phone
- **Dados do WhatsApp**: wa_name, wa_contactName, wa_archived, wa_isBlocked, etc.
- **Dados de lead/CRM**: lead_name, lead_email, lead_status, lead_field01-20, etc.
- **Informações de grupo**: wa_isGroup, wa_isGroup_admin, wa_isGroup_announce, etc.
- **Chatbot**: chatbot_summary, chatbot_lastTrigger_id, chatbot_disableUntil, etc.
- **Configurações**: wa_muteEndTime, wa_isPinned, wa_unreadCount, etc.

**Comportamento**:
- Para contatos individuais:
  - Busca nome verificado do WhatsApp
  - Verifica nome salvo nos contatos
  - Formata número internacional
  - Calcula grupos em comum
- Para grupos:
  - Busca nome do grupo
  - Verifica status de comunidade


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | Número do telefone ou ID do grupo |
| `preview` | boolean | — | Controla o tamanho da imagem de perfil retornada:
- `true`: Retorna imagem em tamanho preview (menor, otimizada para listagens)
- `false` (padrão): Retorna imagem em tamanho full (resolução original, maior qualidade)
 |

**Exemplo:**
```json
{
  "number": "5511999999999",
  "preview": true
}
```

## Respostas

### ✅ 200 — Informações completas do chat retornadas com sucesso

### ❌ 400 — Payload inválido ou número inválido

```json
{
  "error": "Invalid request payload"
}
```

### ❌ 401 — Token não fornecido

```json
{
  "error": "Unauthorized"
}
```

### ❌ 500 — Erro interno do servidor ou sessão não iniciada

```json
{
  "error": "No session"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/chat/details' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999","preview":true}'
```
