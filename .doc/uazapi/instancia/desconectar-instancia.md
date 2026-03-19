# 🔵 Desconectar instância

`POST` `/instance/disconnect`

Desconecta a instância do WhatsApp, encerrando a sessão atual.
Esta operação:

- Encerra a conexão ativa

- Requer novo QR code para reconectar


Diferenças entre desconectar e hibernar:

- Desconectar: Encerra completamente a sessão, exigindo novo login

- Hibernar: Mantém a sessão ativa, apenas pausa a conexão


Use este endpoint para:

1. Encerrar completamente uma sessão

2. Forçar uma nova autenticação

3. Limpar credenciais de uma instância

4. Reiniciar o processo de conexão


Estados possíveis após desconectar:

- `disconnected`: Desconectado do WhatsApp

- `connecting`: Em processo de reconexão (após usar /instance/connect)


## Respostas

### ✅ 200 — Sucesso

```json
{
  "instance": null,
  "response": "Disconnected",
  "info": "The device has been successfully disconnected from WhatsApp. A new QR code will be required for the next connection."
}
```

### ❌ 401 — Token inválido/expirado

### ❌ 404 — Instância não encontrada

### ❌ 500 — Erro interno

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/instance/disconnect' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
