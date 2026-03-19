# 🟢 Buscar configurações de privacidade

`GET` `/instance/privacy`

Busca as configurações de privacidade atuais da instância do WhatsApp.

**Importante - Diferença entre Status e Broadcast:**

- **Status**: Refere-se ao recado personalizado que aparece embaixo do nome do usuário (ex: "Disponível", "Ocupado", texto personalizado)
- **Broadcast**: Refere-se ao envio de "stories/reels" (fotos/vídeos temporários)

**Limitação**: As configurações de privacidade do broadcast (stories/reels) não estão disponíveis para alteração via API.

Retorna todas as configurações de privacidade como quem pode:
- Adicionar aos grupos
- Ver visto por último
- Ver status (recado embaixo do nome)
- Ver foto de perfil
- Receber confirmação de leitura
- Ver status online
- Fazer chamadas


## Respostas

### ✅ 200 — Configurações de privacidade obtidas com sucesso

```json
{
  "groupadd": "contacts",
  "last": "contacts",
  "status": "contacts",
  "profile": "contacts",
  "readreceipts": "all",
  "online": "all",
  "calladd": "all"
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
  "error": "No session"
}
```

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/instance/privacy' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
