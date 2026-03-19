# 🟢 Obter configuração de proxy da instância

`GET` `/instance/proxy`

A uazapiGO opera com um proxy interno como padrão.
Observação: nossos IPs são brasileiros. Se você atende clientes internacionais, considere usar um proxy do país/região do seu cliente (via `proxy_url`).
Você pode:
  (1) continuar no proxy interno padrão;
  (2) usar um proxy próprio informando `proxy_url`. Se nada for definido, seguimos no proxy interno; ou
  (3) usar seu celular android como proxy instalando o aplicativo disponibilizado pela uazapi em https://github.com/uazapi/silver_proxy_apk (APK direto: https://github.com/uazapi/silver_proxy_apk/raw/refs/heads/main/silver_proxy.apk).

A resposta desse endpoint traz o estado atual do proxy e o último teste de conectividade.


## Respostas

### ✅ 200 — Configuração de proxy recuperada com sucesso

```json
{
  "enabled": true,
  "proxy_url": "string",
  "last_test_at": 0,
  "last_test_error": "string",
  "validation_error": true
}
```

### ❌ 401 — Token inválido ou expirado

```json
{
  "error": "Unauthorized"
}
```

### ❌ 500 — Erro interno do servidor ao recuperar a configuração

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/instance/proxy' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
