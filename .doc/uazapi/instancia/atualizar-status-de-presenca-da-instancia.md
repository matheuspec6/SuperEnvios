# 🔵 Atualizar status de presença da instância

`POST` `/instance/presence`

Atualiza o status de presença global da instância do WhatsApp. Este endpoint permite:
1. Definir se a instância está disponível (Aparece "online") ou indisponível
2. Controlar o status de presença para todos os contatos
3. Salvar o estado atual da presença na instância

Tipos de presença suportados:
- available: Marca a instância como disponível/online
- unavailable: Marca a instância como indisponível/offline

**Atenção**:
- O status de presença pode ser temporariamente alterado para "available" (online) em algumas situações internas da API, e com isso o visto por último também pode ser atualizado.
- Caso isso for um problema, considere alterar suas configurações de privacidade no WhatsApp para não mostrar o visto por último e/ou quem pode ver seu status "online".

**⚠️ Importante - Limitação do Presence "unavailable"**:
- **Quando a API é o único dispositivo ativo**: Confirmações de entrega/leitura (ticks cinzas/azuis) não são enviadas nem recebidas
- **Impacto**: Eventos `message_update` com status de entrega podem não ser recebidos
- **Solução**: Se precisar das confirmações, mantenha WhatsApp Web ou aplicativo móvel ativo ou use presence "available" 

Exemplo de requisição:
```json
{
  "presence": "available"
}
```

Exemplo de resposta:
```json
{
  "response": "Presence updated successfully"
}
```

Erros comuns:
- 401: Token inválido ou expirado
- 400: Valor de presença inválido
- 500: Erro ao atualizar presença


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `presence` | string | ✅ | Status de presença da instância |

**Exemplo:**
```json
{
  "presence": "available"
}
```

## Respostas

### ✅ 200 — Presença atualizada com sucesso

```json
{
  "response": "Presence updated successfully"
}
```

### ❌ 400 — Requisição inválida

```json
{
  "error": "string"
}
```

### ❌ 401 — Token inválido ou expirado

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
curl -X POST 'https://{subdomain}.uazapi.com/instance/presence' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"presence":"available"}'
```
