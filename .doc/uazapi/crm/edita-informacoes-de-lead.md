# 🔵 Edita informações de lead

`POST` `/chat/editLead`

Atualiza as informações de lead associadas a um chat. Permite modificar status do ticket, 
atribuição de atendente, posição no kanban, tags e outros campos customizados.

As alterações são refletidas imediatamente no banco de dados e disparam eventos webhook/SSE
para manter a aplicação sincronizada.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id` | string | ✅ | Identificador do chat. Pode ser:
- wa_chatid (ex: "5511999999999@s.whatsapp.net")
- wa_fastid (ex: "5511888888888:5511999999999")
 |
| `chatbot_disableUntil` | integer | — | Timestamp UTC até quando o chatbot deve ficar desativado para este chat.
Use 0 para reativar imediatamente.
 |
| `lead_isTicketOpen` | boolean | — | Status do ticket associado ao lead.
- true: Ticket está aberto/em atendimento
- false: Ticket está fechado/resolvido
 |
| `lead_assignedAttendant_id` | string | — | ID do atendente atribuído ao lead.
Use string vazia ("") para remover a atribuição.
 |
| `lead_kanbanOrder` | integer | — | Posição do card no quadro kanban.
Valores maiores aparecem primeiro.
 |
| `lead_tags` | array | — | Lista de tags associadas ao lead.
Tags inexistentes são criadas automaticamente.
Envie array vazio ([]) para remover todas as tags.
 |
| `lead_name` | string | — | Nome principal do lead |
| `lead_fullName` | string | — | Nome completo do lead |
| `lead_email` | string | — | Email do lead |
| `lead_personalid` | string | — | Documento de identificação (CPF/CNPJ)
Apenas números ou formatado
 |
| `lead_status` | string | — | Status do lead no funil de vendas |
| `lead_notes` | string | — | Anotações sobre o lead |
| `lead_field01` | string | — | Campo personalizado 1 |
| `lead_field02` | string | — | Campo personalizado 2 |
| `lead_field03` | string | — | Campo personalizado 3 |
| `lead_field04` | string | — | Campo personalizado 4 |
| `lead_field05` | string | — | Campo personalizado 5 |
| `lead_field06` | string | — | Campo personalizado 6 |
| `lead_field07` | string | — | Campo personalizado 7 |
| `lead_field08` | string | — | Campo personalizado 8 |
| `lead_field09` | string | — | Campo personalizado 9 |
| `lead_field10` | string | — | Campo personalizado 10 |
| `lead_field11` | string | — | Campo personalizado 11 |
| `lead_field12` | string | — | Campo personalizado 12 |
| `lead_field13` | string | — | Campo personalizado 13 |
| `lead_field14` | string | — | Campo personalizado 14 |
| `lead_field15` | string | — | Campo personalizado 15 |
| `lead_field16` | string | — | Campo personalizado 16 |
| `lead_field17` | string | — | Campo personalizado 17 |
| `lead_field18` | string | — | Campo personalizado 18 |
| `lead_field19` | string | — | Campo personalizado 19 |
| `lead_field20` | string | — | Campo personalizado 20 |

**Exemplo:**
```json
{
  "id": "5511999999999@s.whatsapp.net",
  "chatbot_disableUntil": 1735686000,
  "lead_isTicketOpen": true,
  "lead_assignedAttendant_id": "att_123456",
  "lead_kanbanOrder": 1000,
  "lead_tags": [
    "vip",
    "suporte",
    "prioridade-alta"
  ],
  "lead_name": "João Silva",
  "lead_fullName": "João Silva Pereira",
  "lead_email": "joao@exemplo.com",
  "lead_personalid": "123.456.789-00",
  "lead_status": "qualificado",
  "lead_notes": "Cliente interessado em plano premium",
  "lead_field01": "string",
  "lead_field02": "string",
  "lead_field03": "string",
  "lead_field04": "string",
  "lead_field05": "string",
  "lead_field06": "string",
  "lead_field07": "string",
  "lead_field08": "string",
  "lead_field09": "string",
  "lead_field10": "string",
  "lead_field11": "string",
  "lead_field12": "string",
  "lead_field13": "string",
  "lead_field14": "string",
  "lead_field15": "string",
  "lead_field16": "string",
  "lead_field17": "string",
  "lead_field18": "string",
  "lead_field19": "string",
  "lead_field20": "string"
}
```

## Respostas

### ✅ 200 — Lead atualizado com sucesso

```json
{
  "wa_fastid": "5511888888888:5511999999999",
  "wa_chatid": "5511999999999@s.whatsapp.net",
  "lead_name": "João Silva",
  "lead_status": "qualificado",
  "lead_tags": [
    "vip",
    "suporte"
  ],
  "lead_isTicketOpen": true,
  "lead_assignedAttendant_id": "att_123456"
}
```

### ❌ 400 — Payload inválido

### ❌ 404 — Chat não encontrado

### ❌ 500 — Erro interno do servidor

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/chat/editLead' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"id":"5511999999999@s.whatsapp.net","chatbot_disableUntil":1735686000,"lead_isTicketOpen":true,"lead_assignedAttendant_id":"att_123456","lead_kanbanOrder":1000,"lead_tags":["vip","suporte","prioridade-alta"],"lead_name":"João Silva","lead_fullName":"João Silva Pereira","lead_email":"joao@exemplo.com","lead_personalid":"123.456.789-00","lead_status":"qualificado","lead_notes":"Cliente interessado em plano premium","lead_field01":"string","lead_field02":"string","lead_field03":"string","lead_field04":"string","lead_field05":"string","lead_field06":"string","lead_field07":"string","lead_field08":"string","lead_field09":"string","lead_field10":"string","lead_field11":"string","lead_field12":"string","lead_field13":"string","lead_field14":"string","lead_field15":"string","lead_field16":"string","lead_field17":"string","lead_field18":"string","lead_field19":"string","lead_field20":"string"}'
```
