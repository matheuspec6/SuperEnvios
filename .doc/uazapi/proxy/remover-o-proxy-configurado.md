# 🔴 Remover o proxy configurado

`DELETE` `/instance/proxy`

Desativa e apaga o proxy personalizado, voltando ao comportamento padrão (proxy interno).
Pode reiniciar a conexão para aplicar a remoção.


## Respostas

### ✅ 200 — Configuração de proxy removida com sucesso

```json
{
  "details": "Proxy removido",
  "proxy": {
    "enabled": true
  },
  "restart_requested": true
}
```

### ❌ 401 — Token inválido ou expirado

```json
{
  "error": "Unauthorized"
}
```

### ❌ 500 — Erro interno do servidor ao deletar a configuração de proxy

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X DELETE 'https://{subdomain}.uazapi.com/instance/proxy' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
