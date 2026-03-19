# 🔵 Atualizar o perfil comercial

`POST` `/business/update/profile`

Atualiza os dados do perfil comercial da instância do WhatsApp.
Todos os campos são opcionais; apenas os enviados serão atualizados.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `description` | string | — | Nova descrição do perfil comercial. |
| `address` | string | — | Novo endereço do perfil comercial. |
| `email` | string | — | Novo email do perfil comercial. |

**Exemplo:**
```json
{
  "description": "Loja de eletrônicos e acessórios",
  "address": "Rua das Flores, 123 - Centro",
  "email": "contato@empresa.com"
}
```

## Respostas

### ✅ 200 — Todos os campos enviados foram atualizados

```json
{
  "response": {},
  "results": {},
  "updated": 3,
  "failed": 0
}
```

### ✅ 207 — Sucesso parcial — ao menos um campo falhou

```json
{
  "response": {},
  "results": {},
  "updated": 1,
  "failed": 1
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

### ❌ 500 — Falha total — nenhum campo foi atualizado

```json
{
  "response": {},
  "results": {},
  "updated": 0,
  "failed": 3
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/business/update/profile' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"description":"Loja de eletrônicos e acessórios","address":"Rua das Flores, 123 - Centro","email":"contato@empresa.com"}'
```
