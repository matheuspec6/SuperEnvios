# 🔵 Enviar botão PIX

`POST` `/send/pix-button`

Envia um botão nativo do WhatsApp que abre para pagamento PIX com a chave informada.
O usuário visualiza o detalhe do recebedor, nome e chave.

## Regras principais
- `pixType` aceita: `CPF`, `CNPJ`, `PHONE`, `EMAIL`, `EVP` (case insensitive)
- `pixName` padrão: `"Pix"` quando não informado - nome de quem recebe o pagamento


## Campos comuns
Este endpoint herda os campos opcionais padronizados da tag **"Enviar Mensagem"**:
`delay`, `readchat`, `readmessages`, `replyid`, `mentions`, `track_source`, `track_id` e `async`.

## Exemplo de payload
```json
{
  "number": "5511999999999",
  "pixType": "EVP",
  "pixKey": "123e4567-e89b-12d3-a456-426614174000",
  "pixName": "Loja Exemplo"
}
```


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | ID do chat para o qual a mensagem será enviada. Pode ser um número de telefone em formato internacional, um ID de grupo (`@g.us`), um ID de usuário (com `@s.whatsapp.net` ou `@lid`). |
| `pixType` | string | ✅ | Tipo da chave PIX. Valores aceitos: CPF, CNPJ, PHONE, EMAIL ou EVP |
| `pixKey` | string | ✅ | Valor da chave PIX (CPF/CNPJ/telefone/email/EVP) |
| `pixName` | string | — | Nome exibido como recebedor do PIX (padrão "Pix" se vazio) |
| `async` | boolean | — | Enfileira o envio para processamento assíncrono |
| `delay` | integer | — | Atraso em milissegundos antes do envio (exibe "digitando..." no WhatsApp) |
| `readchat` | boolean | — | Marca o chat como lido após enviar a mensagem |
| `readmessages` | boolean | — | Marca mensagens recentes como lidas após o envio |
| `replyid` | string | — | ID da mensagem que será respondida |
| `mentions` | string | — | Lista de números mencionados separados por vírgula |
| `track_source` | string | — | Origem de rastreamento (ex.: chatwoot, crm-interno) |
| `track_id` | string | — | Identificador de rastreamento (aceita valores duplicados) |

**Exemplo:**
```json
{
  "number": "5511999999999",
  "pixType": "EVP",
  "pixKey": "123e4567-e89b-12d3-a456-426614174000",
  "pixName": "Loja Exemplo"
}
```

## Respostas

### ✅ 200 — Botão PIX enviado com sucesso

### ❌ 400 — Requisição inválida

```json
{
  "error": "Invalid keyType. Allowed: CPF, CNPJ, PHONE, EMAIL, EVP"
}
```

### ❌ 401 — Não autorizado

```json
{
  "error": "Invalid token"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Failed to send PIX button"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/send/pix-button' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999","pixType":"EVP","pixKey":"123e4567-e89b-12d3-a456-426614174000","pixName":"Loja Exemplo"}'
```
