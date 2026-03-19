# 🔵 Controlar campanha de envio em massa

`POST` `/sender/edit`

Permite controlar campanhas de envio de mensagens em massa através de diferentes ações:

## Ações Disponíveis:

**🛑 stop** - Pausar campanha
- Pausa uma campanha ativa ou agendada
- Altera o status para "paused" 
- Use quando quiser interromper temporariamente o envio
- Mensagens já enviadas não são afetadas

**▶️ continue** - Continuar campanha  
- Retoma uma campanha pausada
- Altera o status para "scheduled"
- Use para continuar o envio após pausar uma campanha
- Não funciona em campanhas já concluídas ("done")

**🗑️ delete** - Deletar campanha
- Remove completamente a campanha
- Deleta apenas mensagens NÃO ENVIADAS (status "scheduled")
- Mensagens já enviadas são preservadas no histórico
- Operação é executada de forma assíncrona

## Status de Campanhas:
- **scheduled**: Agendada para envio
- **sending**: Enviando mensagens  
- **paused**: Pausada pelo usuário
- **done**: Concluída (não pode ser alterada)
- **deleting**: Sendo deletada (operação em andamento)


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `folder_id` | string | ✅ | Identificador único da campanha de envio |
| `action` | string | ✅ | Ação a ser executada na campanha:
- **stop**: Pausa a campanha (muda para status "paused")
- **continue**: Retoma campanha pausada (muda para status "scheduled") 
- **delete**: Remove campanha e mensagens não enviadas (assíncrono)
 |

**Exemplo:**
```json
{
  "folder_id": "folder_123",
  "action": "stop"
}
```

## Respostas

### ✅ 200 — Ação realizada com sucesso

### ❌ 400 — Requisição inválida

```json
{
  "error": "folder_id is required"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/sender/edit' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"folder_id":"folder_123","action":"stop"}'
```
