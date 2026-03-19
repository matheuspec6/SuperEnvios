# 🔵 Rejeitar chamada recebida

`POST` `/call/reject`

Rejeita uma chamada recebida do WhatsApp.

O body pode ser enviado vazio `{}`. Os campos `number` e `id` são opcionais e podem ser usados para especificar uma chamada específica.

Exemplo de requisição (recomendado):
```json
{}
```

Exemplo de requisição com campos opcionais:
```json
{
  "number": "5511999999999",
  "id": "ABEiGmo8oqkAcAKrBYQAAAAA_1"
}
```

Exemplo de resposta:
```json
{
  "response": "Call rejected"
}
```

Erros comuns:
- 401: Token inválido ou expirado
- 400: Número inválido
- 500: Erro ao rejeitar chamada


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | — | (Opcional) Número do contato no formato internacional (ex: 5511999999999) |
| `id` | string | — | (Opcional) ID único da chamada a ser rejeitada |

**Exemplo:**
```json
{}
```

## Respostas

### ✅ 200 — Chamada rejeitada com sucesso

```json
{
  "response": "Call rejected"
}
```

### ❌ 400 — Requisição inválida

```json
{
  "error": "string"
}
```

### ❌ 401 — Token inválido ou expirado

```json
{
  "error": "client not found"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "error rejecting call: timeout"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/call/reject' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{}'
```
