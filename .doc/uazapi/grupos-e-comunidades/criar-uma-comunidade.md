# 🔵 Criar uma comunidade

`POST` `/community/create`

Cria uma nova comunidade no WhatsApp. Uma comunidade é uma estrutura que permite agrupar múltiplos grupos relacionados sob uma única administração. 

A comunidade criada inicialmente terá apenas o grupo principal (announcements), e grupos adicionais podem ser vinculados posteriormente usando o endpoint `/community/updategroups`.

**Observações importantes:**
- O número que cria a comunidade torna-se automaticamente o administrador
- A comunidade terá um grupo principal de anúncios criado automaticamente


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `name` | string | ✅ | Nome da comunidade |

**Exemplo:**
```json
{
  "name": "Comunidade do Bairro"
}
```

## Respostas

### ✅ 200 — Comunidade criada com sucesso

```json
{
  "group": null,
  "failed": [
    "string"
  ]
}
```

### ❌ 400 — Erro na requisição

```json
{
  "error": "invalid payload"
}
```

### ❌ 401 — Token inválido ou não fornecido

### ❌ 403 — Sem permissão para criar comunidades

### ❌ 429 — Limite de criação de comunidades atingido

### ❌ 500 — Erro interno do servidor

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/community/create' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"name":"Comunidade do Bairro"}'
```
