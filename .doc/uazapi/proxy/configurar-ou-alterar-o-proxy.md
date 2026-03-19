# 🔵 Configurar ou alterar o proxy

`POST` `/instance/proxy`

Permite habilitar ou trocar para:
- Um proxy próprio (`proxy_url`), usando sua infraestrutura ou o aplicativo de celular para proxy próprio.
- O proxy interno padrão (nenhum `proxy_url` enviado).

Se nada for enviado, seguimos no proxy interno. A URL é validada antes de salvar. A conexão pode ser reiniciada automaticamente para aplicar a mudança.

Opcional: você pode usar seu celular android como proxy instalando o aplicativo disponibilizado pela uazapi em https://github.com/uazapi/silver_proxy_apk (APK direto: https://github.com/uazapi/silver_proxy_apk/raw/refs/heads/main/silver_proxy.apk).


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `enable` | boolean | ✅ | Define se o proxy deve ser habilitado; se `false`, remove o proxy atual |
| `proxy_url` | string | — | URL do proxy a ser usado (obrigatória se `enable=true` e quiser usar um proxy próprio) |

**Exemplo:**
```json
{
  "enable": true,
  "proxy_url": "http://usuario:senha@ip:porta"
}
```

## Respostas

### ✅ 200 — Proxy configurado com sucesso

```json
{
  "details": "Proxy configurado",
  "proxy": {
    "enabled": true,
    "proxy_url": "string",
    "last_test_at": 0,
    "last_test_error": "string",
    "validation_error": true
  },
  "restart_requested": true
}
```

### ❌ 400 — Payload inválido ou falha na validação do proxy

```json
{
  "error": "Falha ao validar proxy: ..."
}
```

### ❌ 401 — Token inválido ou expirado

```json
{
  "error": "Unauthorized"
}
```

### ❌ 500 — Erro interno do servidor ao configurar o proxy

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/instance/proxy' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"enable":true,"proxy_url":"http://usuario:senha@ip:porta"}'
```
