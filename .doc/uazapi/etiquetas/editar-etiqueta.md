# 🔵 Editar etiqueta

`POST` `/label/edit`

Edita uma etiqueta existente na instância.
Permite alterar nome, cor ou deletar a etiqueta.


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `labelid` | string | ✅ | ID da etiqueta a ser editada |
| `name` | string | — | Novo nome da etiqueta |
| `color` | integer | — | Código numérico da nova cor (0-19) |
| `delete` | boolean | — | Indica se a etiqueta deve ser deletada |

**Exemplo:**
```json
{
  "labelid": "25",
  "name": "responder editado",
  "color": 2,
  "delete": false
}
```

## Respostas

### ✅ 200 — Etiqueta editada com sucesso

```json
{
  "response": "Label edited"
}
```

### ❌ 400 — Payload inválido

```json
{
  "error": "invalid payload"
}
```

### ❌ 500 — Erro interno do servidor ou sessão inválida

```json
{
  "error": "error editing label"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/label/edit' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"labelid":"25","name":"responder editado","color":2,"delete":false}'
```
