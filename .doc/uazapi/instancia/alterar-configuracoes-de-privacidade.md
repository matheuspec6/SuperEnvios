# 🔵 Alterar configurações de privacidade

`POST` `/instance/privacy`

Altera uma ou múltiplas configurações de privacidade da instância do WhatsApp de forma otimizada.

**Importante - Diferença entre Status e Broadcast:**

- **Status**: Refere-se ao recado personalizado que aparece embaixo do nome do usuário (ex: "Disponível", "Ocupado", texto personalizado)
- **Broadcast**: Refere-se ao envio de "stories/reels" (fotos/vídeos temporários)

**Limitação**: As configurações de privacidade do broadcast (stories/reels) não estão disponíveis para alteração via API.

**Características:**
- ✅ **Eficiência**: Altera apenas configurações que realmente mudaram
- ✅ **Flexibilidade**: Pode alterar uma ou múltiplas configurações na mesma requisição
- ✅ **Feedback completo**: Retorna todas as configurações atualizadas

**Formato de entrada:**
```json
{
  "groupadd": "contacts",
  "last": "none",
  "status": "contacts"
}
```

**Tipos de privacidade disponíveis:**
- `groupadd`: Quem pode adicionar aos grupos
- `last`: Quem pode ver visto por último
- `status`: Quem pode ver status (recado embaixo do nome)
- `profile`: Quem pode ver foto de perfil
- `readreceipts`: Confirmação de leitura
- `online`: Quem pode ver status online
- `calladd`: Quem pode fazer chamadas

**Valores possíveis:**
- `all`: Todos
- `contacts`: Apenas contatos
- `contact_blacklist`: Contatos exceto bloqueados
- `none`: Ninguém
- `match_last_seen`: Corresponder ao visto por último (apenas para online)
- `known`: Números conhecidos (apenas para calladd)


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `groupadd` | string | — | Quem pode adicionar aos grupos. Valores - all, contacts, contact_blacklist, none |
| `last` | string | — | Quem pode ver visto por último. Valores - all, contacts, contact_blacklist, none |
| `status` | string | — | Quem pode ver status (recado embaixo do nome). Valores - all, contacts, contact_blacklist, none |
| `profile` | string | — | Quem pode ver foto de perfil. Valores - all, contacts, contact_blacklist, none |
| `readreceipts` | string | — | Confirmação de leitura. Valores - all, none |
| `online` | string | — | Quem pode ver status online. Valores - all, match_last_seen |
| `calladd` | string | — | Quem pode fazer chamadas. Valores - all, known |

**Exemplo:**
```json
{
  "groupadd": "string",
  "last": "string",
  "status": "string",
  "profile": "string",
  "readreceipts": "string",
  "online": "string",
  "calladd": "string"
}
```

## Respostas

### ✅ 200 — Configuração de privacidade alterada com sucesso

```json
{
  "groupadd": "string",
  "last": "string",
  "status": "string",
  "profile": "string",
  "readreceipts": "string",
  "online": "string",
  "calladd": "string"
}
```

### ❌ 400 — Dados de entrada inválidos

```json
{
  "error": "string"
}
```

### ❌ 401 — Token de autenticação inválido

```json
{
  "error": "client not found"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/instance/privacy' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"groupadd":"string","last":"string","status":"string","profile":"string","readreceipts":"string","online":"string","calladd":"string"}'
```
