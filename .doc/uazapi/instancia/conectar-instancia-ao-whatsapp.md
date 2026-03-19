# 🔵 Conectar instância ao WhatsApp

`POST` `/instance/connect`

Inicia o processo de conexão de uma instância ao WhatsApp. Este endpoint:
1. Requer o token de autenticação da instância
2. Recebe o número de telefone associado à conta WhatsApp
3. Gera um QR code caso não passe o campo `phone`
4. Ou Gera código de pareamento se passar o o campo `phone`
5. Atualiza o status da instância para "connecting"

O processo de conexão permanece pendente até que:
- O QR code seja escaneado no WhatsApp do celular, ou
- O código de pareamento seja usado no WhatsApp
- Timeout de 2 minutos para QRCode seja atingido ou 5 minutos para o código de pareamento

Use o endpoint /instance/status para monitorar o progresso da conexão.

Estados possíveis da instância:
- `disconnected`: Desconectado do WhatsApp
- `connecting`: Em processo de conexão
- `connected`: Conectado e autenticado

Sincronização e armazenamento de mensagens:
- Todas as mensagens recebidas da Meta durante a sincronização da conexão (leitura do QR code) são enviadas no evento `history` do webhook.
- As mensagens dos últimos 7 dias são armazenadas no banco de dados e ficam acessíveis pelos endpoints: `POST /message/find` e `POST /chat/find`.
- Depois que a instância conecta, todas as mensagens enviadas ou recebidas são armazenadas no banco de dados.
- Mensagens mais antigas do que 7 dias são excluídas durante a madrugada.

Exemplo de requisição:
```json
{
  "phone": "5511999999999"
}
```


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `phone` | string | — | Número de telefone no formato internacional (ex: 5511999999999). Se informado, gera código de pareamento. Se omitido, gera QR code. |

**Exemplo:**
```json
{
  "phone": "5511999999999"
}
```

## Respostas

### ✅ 200 — Sucesso

```json
{
  "connected": false,
  "loggedIn": false,
  "jid": null,
  "instance": null
}
```

### ❌ 401 — Token inválido/expirado

### ❌ 404 — Instância não encontrada

### ❌ 429 — Limite de conexões simultâneas atingido

### ❌ 500 — Erro interno

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/instance/connect' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"phone":"5511999999999"}'
```
