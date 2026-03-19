# 🔵 Iniciar chamada de voz

`POST` `/call/make`

Inicia uma chamada de voz para um contato específico. Este endpoint permite:
1. Iniciar chamadas de voz para contatos
2. Funciona apenas com números válidos do WhatsApp
3. O contato receberá uma chamada de voz

**Nota**: O telefone do contato tocará normalmente, mas ao contato atender, ele não ouvirá nada, e você também não ouvirá nada. 
Este endpoint apenas inicia a chamada, não estabelece uma comunicação de voz real.

Exemplo de requisição:
```json
{
  "number": "5511999999999"
}
```

Exemplo de resposta:
```json
{
  "response": "Call successful"
}
```

Erros comuns:
- 401: Token inválido ou expirado
- 400: Número inválido ou ausente
- 500: Erro ao iniciar chamada


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | Número do contato no formato internacional (ex: 5511999999999) |

**Exemplo:**
```json
{
  "number": "5511999999999"
}
```

## Respostas

### ✅ 200 — Chamada iniciada com sucesso

```json
{
  "response": "Call successful"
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
  "error": "error making call: network timeout"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/call/make' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999"}'
```
