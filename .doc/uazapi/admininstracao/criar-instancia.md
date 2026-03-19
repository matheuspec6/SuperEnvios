# 🔵 Criar Instancia

`POST` `/instance/init`

Cria uma nova instância do WhatsApp. Para criar uma instância você precisa:

1. Ter um admintoken válido
2. Enviar pelo menos o nome da instância
3. A instância será criada desconectada
4. Será gerado um token único para autenticação

Após criar a instância, guarde o token retornado pois ele será necessário
para todas as outras operações.

Estados possíveis da instância:

- `disconnected`: Desconectado do WhatsApp
- `connecting`: Em processo de conexão
- `connected`: Conectado e autenticado

Campos administrativos (adminField01/adminField02) são opcionais e podem ser usados para armazenar metadados personalizados. 
OS valores desses campos são vísiveis para o dono da instancia via token, porém apenas o administrador da api (via admin token) pode editá-los.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `name` | string | ✅ | Nome da instância |
| `systemName` | string | — | Nome do sistema (opcional, padrão 'uazapiGO' se não informado) |
| `adminField01` | string | — | Campo administrativo 1 para metadados personalizados (opcional) |
| `adminField02` | string | — | Campo administrativo 2 para metadados personalizados (opcional) |
| `fingerprintProfile` | string | — | Perfil de fingerprint para emulação de navegador (opcional) |
| `browser` | string | — | Tipo de navegador para emulação (opcional) |

**Exemplo:**
```json
{
  "name": "minha-instancia",
  "systemName": "apilocal",
  "adminField01": "custom-metadata-1",
  "adminField02": "custom-metadata-2",
  "fingerprintProfile": "chrome",
  "browser": "chrome"
}
```

## Respostas

### ✅ 200 — Sucesso

```json
{
  "response": "Instance created successfully",
  "instance": null,
  "connected": false,
  "loggedIn": false,
  "name": "minha-instancia",
  "token": "123e4567-e89b-12d3-a456-426614174000",
  "info": "This instance will be automatically disconnected and deleted after 1 hour."
}
```

### ❌ 401 — Token inválido/expirado

### ❌ 404 — Instância não encontrada

### ❌ 500 — Erro interno

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/instance/init' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"name":"minha-instancia","systemName":"apilocal","adminField01":"custom-metadata-1","adminField02":"custom-metadata-2","fingerprintProfile":"chrome","browser":"chrome"}'
```
