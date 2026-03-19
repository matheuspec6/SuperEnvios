# 🔵 Criar um novo grupo

`POST` `/group/create`

Cria um novo grupo no WhatsApp com participantes iniciais.

### Detalhes
- Requer autenticação via token da instância
- Os números devem ser fornecidos sem formatação (apenas dígitos)

### Limitações
- Mínimo de 1 participante além do criador
  
### Comportamento
- Retorna informações detalhadas do grupo criado
- Inclui lista de participantes adicionados com sucesso/falha


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `name` | string | ✅ | Nome do grupo |
| `participants` | array | ✅ | Lista de números de telefone dos participantes iniciais |

**Exemplo:**
```json
{
  "name": "uazapiGO grupo",
  "participants": [
    "5521987905995",
    "5511912345678"
  ]
}
```

## Respostas

### ✅ 200 — Grupo criado com sucesso

### ❌ 400 — Erro de payload inválido

```json
{
  "error": "Could not parse phone"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Failed to create group"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/group/create' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"name":"uazapiGO grupo","participants":["5521987905995","5511912345678"]}'
```
