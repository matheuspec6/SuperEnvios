# 🟢 Listar todas as instâncias

`GET` `/instance/all`

Retorna uma lista completa de todas as instâncias do sistema, incluindo:
- ID e nome de cada instância
- Status atual (disconnected, connecting, connected)
- Data de criação
- Última desconexão e motivo
- Informações de perfil (se conectado)

Requer permissões de administrador.


## Respostas

### ✅ 200 — Lista de instâncias retornada com sucesso

```json
[
  {
    "id": "r183e2ef9597845",
    "name": "instancia-1",
    "token": "abc123xyz",
    "status": "connected",
    "profileName": "Meu WhatsApp",
    "profilePicUrl": "https://example.com/profile.jpg",
    "isBusiness": true,
    "plataform": "Android",
    "systemName": "uazapi",
    "owner": "user@example.com",
    "created": "2024-01-01T12:00:00.000Z",
    "updated": "2024-01-01T12:30:00.000Z"
  },
  {
    "id": "r283e2ef9597846",
    "name": "instancia-2",
    "token": "def456xyz",
    "status": "disconnected",
    "lastDisconnect": "2024-01-02T12:00:00.000Z",
    "lastDisconnectReason": "manual disconnect",
    "created": "2024-01-02T12:00:00.000Z",
    "updated": "2024-01-02T12:30:00.000Z"
  }
]
```

### ❌ 401 — Token inválido ou expirado

```json
{
  "error": "Unauthorized"
}
```

### ❌ 403 — Token de administrador inválido

```json
{
  "error": "Invalid AdminToken Header"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Internal server error"
}
```

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/instance/all' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
