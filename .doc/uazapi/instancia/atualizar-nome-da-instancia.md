# 🔵 Atualizar nome da instância

`POST` `/instance/updateInstanceName`

Atualiza o nome de uma instância WhatsApp existente.
O nome não precisa ser único.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `name` | string | ✅ | Novo nome para a instância |

**Exemplo:**
```json
{
  "name": "Minha Nova Instância 2024!@#"
}
```

## Respostas

### ✅ 200 — Sucesso

### ❌ 401 — Token inválido/expirado

### ❌ 404 — Instância não encontrada

### ❌ 500 — Erro interno

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/instance/updateInstanceName' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"name":"Minha Nova Instância 2024!@#"}'
```
