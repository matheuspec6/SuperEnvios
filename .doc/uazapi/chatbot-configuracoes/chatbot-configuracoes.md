# 🔵 Chatbot Configurações

`POST` `/instance/updatechatbotsettings`

Explicação dos campos:


- `openai_apikey`: Chave da API OpenAI (começa com "sk-")  

- `chatbot_enabled`: Habilita/desabilita o chatbot  

- `chatbot_ignoreGroups`: Define se o chatbot deve ignorar mensagens de grupos  

- `chatbot_stopConversation`: Palavra-chave que os usuários podem usar para parar o chatbot  

- `chatbot_stopMinutes`: Por quantos minutos o chatbot deve ficar desativado após receber o comando de parada  

- `chatbot_stopWhenYouSendMsg`: Por quantos minutos o chatbot deve ficar desativado após você enviar uma mensagem fora da API, 0 desliga.


## Body (JSON)

**Exemplo:**
```json
{
  "openai_apikey": "sk-1234567890abcdefghijklmnopqrstuvwxyz",
  "chatbot_enabled": true,
  "chatbot_ignoreGroups": true,
  "chatbot_stopConversation": "stop",
  "chatbot_stopMinutes": 30,
  "chatbot_stopWhenYouSendMsg": 5
}
```

## Respostas

### ✅ 200 — Sucesso

### ❌ 401 — Token inválido/expirado

### ❌ 404 — Instância não encontrada

### ❌ 500 — Erro interno

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/instance/updatechatbotsettings' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"openai_apikey":"sk-1234567890abcdefghijklmnopqrstuvwxyz","chatbot_enabled":true,"chatbot_ignoreGroups":true,"chatbot_stopConversation":"stop","chatbot_stopMinutes":30,"chatbot_stopWhenYouSendMsg":5}'
```
