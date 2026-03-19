# 🔴 Deletar instância

`DELETE` `/instance`

Remove a instância do sistema.


## Respostas

### ✅ 200 — Instância deletada com sucesso

```json
{
  "response": "Instance Deleted",
  "info": "O dispositivo foi desconectado com sucesso e a instância foi removida do banco de dados."
}
```

### ❌ 401 — Falha na autenticação

```json
{
  "error": "Não autorizado - Token inválido ou ausente"
}
```

### ❌ 404 — Instância não encontrada

```json
{
  "error": "Instância não encontrada"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Falha ao deletar instância"
}
```

## Exemplo cURL

```bash
curl -X DELETE 'https://{subdomain}.uazapi.com/instance' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
