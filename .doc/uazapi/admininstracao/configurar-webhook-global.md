# 🔵 Configurar Webhook Global

`POST` `/globalwebhook`

Configura um webhook global que receberá eventos de todas as instâncias.

### 🚀 Configuração Simples (Recomendada)

**Para a maioria dos casos de uso**:
- Configure apenas URL e eventos desejados
- Modo simples por padrão (sem complexidade)
- **Recomendado**: Sempre use `"excludeMessages": ["wasSentByApi"]` para evitar loops
- **Exemplo**: `{"url": "https://webhook.cool/global", "events": ["messages", "connection"], "excludeMessages": ["wasSentByApi"]}`

### 🧪 Sites para Testes (ordenados por qualidade)

**Para testar webhooks durante desenvolvimento**:
1. **https://webhook.cool/** - ⭐ Melhor opção (sem rate limit, interface limpa)
2. **https://rbaskets.in/** - ⭐ Boa alternativa (confiável, baixo rate limit)
3. **https://webhook.site/** - ⚠️ Evitar se possível (rate limit agressivo)

### Funcionalidades Principais:
- Configuração de URL para recebimento de eventos
- Seleção granular de tipos de eventos
- Filtragem avançada de mensagens
- Parâmetros adicionais na URL

**Eventos Disponíveis**:
- `connection`: Alterações no estado da conexão
- `history`: Recebimento de histórico de mensagens
- `messages`: Novas mensagens recebidas
- `messages_update`: Atualizações em mensagens existentes
- `call`: Eventos de chamadas VoIP
- `contacts`: Atualizações na agenda de contatos
- `presence`: Alterações no status de presença
- `groups`: Modificações em grupos
- `labels`: Gerenciamento de etiquetas
- `chats`: Eventos de conversas
- `chat_labels`: Alterações em etiquetas de conversas
- `blocks`: Bloqueios/desbloqueios
- `leads`: Atualizações de leads
- `sender`: Atualizações de campanhas, quando inicia, e quando completa

**Remover mensagens com base nos filtros**:
- `wasSentByApi`: Mensagens originadas pela API ⚠️ **IMPORTANTE:** Use sempre este filtro para evitar loops em automações
- `wasNotSentByApi`: Mensagens não originadas pela API
- `fromMeYes`: Mensagens enviadas pelo usuário
- `fromMeNo`: Mensagens recebidas de terceiros
- `isGroupYes`: Mensagens em grupos
- `isGroupNo`: Mensagens em conversas individuais

💡 **Prevenção de Loops Globais**: O webhook global recebe eventos de TODAS as instâncias. Se você tem automações que enviam mensagens via API, sempre inclua `"excludeMessages": ["wasSentByApi"]`. Caso prefira receber esses eventos, certifique-se de que sua automação detecta mensagens enviadas pela própria API para não criar loops infinitos em múltiplas instâncias.

**Parâmetros de URL**:
- `addUrlEvents` (boolean): Quando ativo, adiciona o tipo do evento como path parameter na URL.
  Exemplo: `https://api.example.com/webhook/{evento}`
- `addUrlTypesMessages` (boolean): Quando ativo, adiciona o tipo da mensagem como path parameter na URL.
  Exemplo: `https://api.example.com/webhook/{tipo_mensagem}`

**Combinações de Parâmetros**:
- Ambos ativos: `https://api.example.com/webhook/{evento}/{tipo_mensagem}`
  Exemplo real: `https://api.example.com/webhook/message/conversation`
- Apenas eventos: `https://api.example.com/webhook/message`
- Apenas tipos: `https://api.example.com/webhook/conversation`

**Notas Técnicas**:
1. Os parâmetros são adicionados na ordem: evento → tipo mensagem
2. A URL deve ser configurada para aceitar esses parâmetros dinâmicos
3. Funciona com qualquer combinação de eventos/mensagens


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `url` | string | ✅ | URL para receber os eventos |
| `events` | array | ✅ | Lista de eventos monitorados |
| `excludeMessages` | array | — | Filtros para excluir tipos de mensagens |
| `addUrlEvents` | boolean | — | Adiciona o tipo do evento como parâmetro na URL.
- `false` (padrão): URL normal
- `true`: Adiciona evento na URL (ex: `/webhook/message`)
 |
| `addUrlTypesMessages` | boolean | — | Adiciona o tipo da mensagem como parâmetro na URL.
- `false` (padrão): URL normal  
- `true`: Adiciona tipo da mensagem (ex: `/webhook/conversation`)
 |

**Exemplo:**
```json
{
  "url": "https://webhook.cool/global",
  "events": [
    "messages",
    "connection"
  ],
  "excludeMessages": [
    "wasSentByApi"
  ],
  "addUrlEvents": true,
  "addUrlTypesMessages": true
}
```

## Respostas

### ✅ 200 — Webhook global configurado com sucesso

### ❌ 400 — Payload inválido

```json
{
  "error": "Invalid payload"
}
```

### ❌ 401 — Token de administrador não fornecido

```json
{
  "error": "Unauthorized"
}
```

### ❌ 403 — Token de administrador inválido ou servidor demo

```json
{
  "error": "This is a public demo server. This endpoint has been disabled."
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Failed to save global webhook to database"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/globalwebhook' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"url":"https://webhook.cool/global","events":["messages","connection"],"excludeMessages":["wasSentByApi"],"addUrlEvents":true,"addUrlTypesMessages":true}'
```
