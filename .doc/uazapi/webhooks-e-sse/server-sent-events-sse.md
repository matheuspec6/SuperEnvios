# 🟢 Server-Sent Events (SSE)

`GET` `/sse`

Receber eventos em tempo real via Server-Sent Events (SSE)

### Funcionalidades Principais:
- Configuração de URL para recebimento de eventos
- Seleção granular de tipos de eventos
- Filtragem avançada de mensagens
- Parâmetros adicionais na URL
- Gerenciamento múltiplo de webhooks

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


Estabelece uma conexão persistente para receber eventos em tempo real. Este
endpoint:

1. Requer autenticação via token

2. Mantém uma conexão HTTP aberta com o cliente

3. Envia eventos conforme ocorrem no servidor

4. Suporta diferentes tipos de eventos

Exemplo de uso:

```javascript

const eventSource = new
EventSource('/sse?token=SEU_TOKEN&events=chats,messages');


eventSource.onmessage = function(event) {
  const data = JSON.parse(event.data);
  console.log('Novo evento:', data);
};


eventSource.onerror = function(error) {
  console.error('Erro na conexão SSE:', error);
};

```


Estrutura de um evento:

```json

{
  "type": "message",
  "data": {
    "id": "3EB0538DA65A59F6D8A251",
    "from": "5511999999999@s.whatsapp.net",
    "to": "5511888888888@s.whatsapp.net",
    "text": "Olá!",
    "timestamp": 1672531200000
  }
}

```

## Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição |
|------|------|:-----------:|-----------|
| `token` | string | ✅ | Token de autenticação da instância |
| `events` | string | ✅ | Tipos de eventos a serem recebidos. Suporta dois formatos:
- Separados por vírgula: `?events=chats,messages`
- Parâmetros repetidos: `?events=chats&events=messages`
 |
| `excludeMessages` | string | — | Tipos de mensagens a serem excluídas do evento `messages`. Suporta dois formatos:
- Separados por vírgula: `?excludeMessages=poll,reaction`
- Parâmetros repetidos: `?excludeMessages=poll&excludeMessages=reaction`
 |

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/sse?token=<token>&events=<events>&excludeMessages=<excludeMessages>' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
