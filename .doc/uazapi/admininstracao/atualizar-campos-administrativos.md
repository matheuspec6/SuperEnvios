# 🔵 Atualizar campos administrativos

`POST` `/instance/updateAdminFields`

Atualiza os campos administrativos (adminField01/adminField02) de uma instância.

Campos administrativos são opcionais e podem ser usados para armazenar metadados personalizados. 
Estes campos são persistidos no banco de dados e podem ser utilizados para integrações com outros sistemas ou para armazenamento de informações internas.
OS valores desses campos são vísiveis para o dono da instancia via token, porém apenas o administrador da api (via admin token) pode editá-los.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id` | string | ✅ | ID da instância |
| `adminField01` | string | — | Campo administrativo 1 |
| `adminField02` | string | — | Campo administrativo 2 |

**Exemplo:**
```json
{
  "id": "inst_123456",
  "adminField01": "clientId_456",
  "adminField02": "integration_xyz"
}
```

## Respostas

### ✅ 200 — Campos atualizados com sucesso

### ❌ 401 — Token de administrador inválido

### ❌ 404 — Instância não encontrada

### ❌ 500 — Erro interno

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/instance/updateAdminFields' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"id":"inst_123456","adminField01":"clientId_456","adminField02":"integration_xyz"}'
```
