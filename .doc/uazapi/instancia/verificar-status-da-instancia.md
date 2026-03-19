# 🟢 Verificar status da instância

`GET` `/instance/status`

Retorna o status atual de uma instância, incluindo:
- Estado da conexão (disconnected, connecting, connected)
- QR code atualizado (se em processo de conexão)
- Código de pareamento (se disponível)
- Informações da última desconexão
- Detalhes completos da instância

Este endpoint é particularmente útil para:
1. Monitorar o progresso da conexão
2. Obter QR codes atualizados durante o processo de conexão
3. Verificar o estado atual da instância
4. Identificar problemas de conexão

Estados possíveis:
- `disconnected`: Desconectado do WhatsApp
- `connecting`: Em processo de conexão (aguardando QR code ou código de pareamento)
- `connected`: Conectado e autenticado com sucesso


## Respostas

### ✅ 200 — Sucesso

```json
{
  "instance": {
    "id": "r183e2ef9597845",
    "name": "minha-instancia",
    "status": "connected",
    "profileName": "Meu WhatsApp",
    "currentTime": "2024-01-25T12:00:00.000Z"
  },
  "status": {
    "connected": true,
    "loggedIn": true,
    "jid": {
      "user": "5511999999999",
      "agent": 0,
      "device": 0,
      "server": "s.whatsapp.net"
    }
  }
}
```

### ❌ 401 — Token inválido/expirado

```json
{
  "error": "instance info not found"
}
```

### ❌ 404 — Instância não encontrada

### ❌ 500 — Erro interno

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/instance/status' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
