# 🔵 Altera o nome do perfil do WhatsApp

`POST` `/profile/name`

Altera o nome de exibição do perfil da instância do WhatsApp.

O endpoint realiza:
- Atualiza o nome do perfil usando o WhatsApp AppState
- Sincroniza a mudança com o servidor do WhatsApp
- Retorna confirmação da alteração

**Importante**: 
- A instância deve estar conectada ao WhatsApp
- O nome será visível para todos os contatos
- Pode haver um limite de alterações por período (conforme WhatsApp)


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `name` | string | ✅ | Novo nome do perfil do WhatsApp |

**Exemplo:**
```json
{
  "name": "Minha Empresa - Atendimento"
}
```

## Respostas

### ✅ 200 — Nome do perfil alterado com sucesso

```json
{
  "success": true,
  "message": "Nome do perfil alterado com sucesso",
  "profile": {
    "name": "Minha Empresa - Atendimento",
    "updated_at": 1704067200
  }
}
```

### ❌ 400 — Dados inválidos na requisição

```json
{
  "error": "Nome muito longo ou inválido"
}
```

### ❌ 401 — Sem sessão ativa

```json
{
  "error": "No session"
}
```

### ❌ 403 — Ação não permitida

```json
{
  "error": "Limite de alterações excedido ou conta com restrições"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Erro ao alterar nome do perfil"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/profile/name' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"name":"Minha Empresa - Atendimento"}'
```
