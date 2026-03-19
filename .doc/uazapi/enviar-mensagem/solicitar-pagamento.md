# 🔵 Solicitar pagamento

`POST` `/send/request-payment`

Envia uma solicitação de pagamento com o botão nativo **"Revisar e pagar"** do WhatsApp.
O fluxo suporta PIX (estático, dinâmico ou desabilitado), boleto, link de pagamento e cartão,
combinando tudo em uma única mensagem interativa.

## Como funciona
- Define o valor em `amount` (BRL por padrão) e opcionalmente personaliza título, texto e nota adicional.
- Por padrão exige `pixKey`.
- O arquivo apontado por `fileUrl` é anexado como documento (boleto ou fatura em PDF, por exemplo).
- `paymentLink` habilita o botão externo.



## Campos comuns
Este endpoint também suporta os campos padrão: `delay`, `readchat`, `readmessages`, `replyid`,
`mentions`, `track_source`, `track_id` e `async`.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | ID do chat para o qual a mensagem será enviada. Pode ser um número de telefone em formato internacional, um ID de grupo (`@g.us`), um ID de usuário (com `@s.whatsapp.net` ou `@lid`). |
| `title` | string | — | Título que aparece no cabeçalho do fluxo |
| `text` | string | — | Mensagem exibida no corpo do fluxo |
| `footer` | string | — | Texto do rodapé da mensagem |
| `itemName` | string | — | Nome do item principal listado no fluxo |
| `invoiceNumber` | string | — | Identificador ou número da fatura |
| `amount` | number | ✅ | Valor da cobrança (em BRL por padrão) |
| `pixKey` | string | — | Chave PIX estático (CPF/CNPJ/telefone/email/EVP) |
| `pixType` | string | — | Tipo da chave PIX (`CPF`, `CNPJ`, `PHONE`, `EMAIL`, `EVP`). Padrão `EVP` |
| `pixName` | string | — | Nome do recebedor exibido no fluxo (padrão usa o nome do perfil da instância) |
| `paymentLink` | string | — | URL externa para checkout (somente dominios homologados; veja lista acima) |
| `fileUrl` | string | — | URL ou caminho (base64) do documento a ser anexado (ex.: boleto PDF) |
| `fileName` | string | — | Nome do arquivo exibido no WhatsApp ao anexar `fileUrl` |
| `boletoCode` | string | — | Linha digitável do boleto (habilita o método boleto automaticamente) |
| `replyid` | string | — | ID da mensagem que será respondida |
| `mentions` | string | — | Números mencionados separados por vírgula |
| `delay` | integer | — | Atraso em milissegundos antes do envio (exibe "digitando..." no WhatsApp) |
| `readchat` | boolean | — | Marca o chat como lido após enviar a mensagem |
| `readmessages` | boolean | — | Marca mensagens recentes como lidas após o envio |
| `async` | boolean | — | Enfileira o envio para processamento assíncrono |
| `track_source` | string | — | Origem de rastreamento (ex.: chatwoot, crm-interno) |
| `track_id` | string | — | Identificador de rastreamento (aceita valores duplicados) |

**Exemplo:**
```json
{
  "number": "5511999999999",
  "title": "Detalhes do pedido",
  "text": "Pedido #123 pronto para pagamento",
  "footer": "Loja Exemplo",
  "itemName": "Assinatura Plano Ouro",
  "invoiceNumber": "PED-123",
  "amount": 199.9,
  "pixKey": "123e4567-e89b-12d3-a456-426614174000",
  "pixType": "EVP",
  "pixName": "Loja Exemplo",
  "paymentLink": "https://pagamentos.exemplo.com/checkout/abc",
  "fileUrl": "https://cdn.exemplo.com/boleto-123.pdf",
  "fileName": "boleto-123.pdf",
  "boletoCode": "34191.79001 01043.510047 91020.150008 5 91070026000",
  "replyid": "string",
  "mentions": "string",
  "delay": 0,
  "readchat": true,
  "readmessages": true,
  "async": true,
  "track_source": "string",
  "track_id": "string"
}
```

## Respostas

### ✅ 200 — Solicitação de pagamento enviada com sucesso

### ❌ 400 — Requisição inválida

```json
{
  "error": "Missing pixKey or pixCode"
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
  "error": "Failed to send payment request"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/send/request-payment' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999","title":"Detalhes do pedido","text":"Pedido #123 pronto para pagamento","footer":"Loja Exemplo","itemName":"Assinatura Plano Ouro","invoiceNumber":"PED-123","amount":199.9,"pixKey":"123e4567-e89b-12d3-a456-426614174000","pixType":"EVP","pixName":"Loja Exemplo","paymentLink":"https://pagamentos.exemplo.com/checkout/abc","fileUrl":"https://cdn.exemplo.com/boleto-123.pdf","fileName":"boleto-123.pdf","boletoCode":"34191.79001 01043.510047 91020.150008 5 91070026000","replyid":"string","mentions":"string","delay":0,"readchat":true,"readmessages":true,"async":true,"track_source":"string","track_id":"string"}'
```
