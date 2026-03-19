# 🔵 Atualizar campos personalizados de leads

`POST` `/instance/updateFieldsMap`

Atualiza os campos personalizados (custom fields) de uma instância. 
Permite configurar até 20 campos personalizados para armazenamento de 
informações adicionais sobre leads.

Cada campo pode armazenar até 255 caracteres e aceita qualquer tipo de dado.

Campos disponíveis:
- lead_field01 a lead_field20

Exemplo de uso:
1. Armazenar informações adicionais sobre leads
2. Criar campos personalizados para integração com outros sistemas
3. Armazenar tags ou categorias personalizadas
4. Manter histórico de interações com o lead

Exemplo de requisição:
```json
{
  "lead_field01": "nome",
  "lead_field02": "email",
  "lead_field03": "telefone",
  "lead_field04": "cidade",
  "lead_field05": "estado",
  "lead_field06": "idade",
  "lead_field07": "interesses",
  "lead_field08": "origem",
  "lead_field09": "status",
  "lead_field10": "valor",
  "lead_field11": "observacoes",
  "lead_field12": "ultima_interacao",
  "lead_field13": "proximo_contato",
  "lead_field14": "vendedor",
  "lead_field15": "produto_interesse",
  "lead_field16": "fonte_captacao",
  "lead_field17": "score",
  "lead_field18": "tags",
  "lead_field19": "historico",
  "lead_field20": "custom"
}
```

Exemplo de resposta:
```json
{
  "success": true,
  "message": "Custom fields updated successfully",
  "instance": {
    "id": "r183e2ef9597845",
    "name": "minha-instancia",
    "fieldsMap": {
      "lead_field01": "nome",
      "lead_field02": "email",
      "lead_field03": "telefone",
      "lead_field04": "cidade",
      "lead_field05": "estado",
      "lead_field06": "idade",
      "lead_field07": "interesses",
      "lead_field08": "origem",
      "lead_field09": "status",
      "lead_field10": "valor",
      "lead_field11": "observacoes",
      "lead_field12": "ultima_interacao",
      "lead_field13": "proximo_contato",
      "lead_field14": "vendedor",
      "lead_field15": "produto_interesse",
      "lead_field16": "fonte_captacao",
      "lead_field17": "score",
      "lead_field18": "tags",
      "lead_field19": "historico",
      "lead_field20": "custom"
    }
  }
}
```

Erros comuns:
- 400: Campos inválidos ou payload mal formatado
- 401: Token inválido ou expirado
- 404: Instância não encontrada
- 500: Erro ao atualizar campos no banco de dados

Restrições:
- Cada campo pode ter no máximo 255 caracteres
- Campos vazios serão mantidos com seus valores atuais
- Apenas os campos enviados serão atualizados


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `lead_field01` | string | — | Campo personalizado 01 |
| `lead_field02` | string | — | Campo personalizado 02 |
| `lead_field03` | string | — | Campo personalizado 03 |
| `lead_field04` | string | — | Campo personalizado 04 |
| `lead_field05` | string | — | Campo personalizado 05 |
| `lead_field06` | string | — | Campo personalizado 06 |
| `lead_field07` | string | — | Campo personalizado 07 |
| `lead_field08` | string | — | Campo personalizado 08 |
| `lead_field09` | string | — | Campo personalizado 09 |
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

### ✅ 200 — Sucesso

### ❌ 401 — Token inválido/expirado

### ❌ 404 — Instância não encontrada

### ❌ 500 — Erro interno

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/instance/updateFieldsMap' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"lead_field01":"string","lead_field02":"string","lead_field03":"string","lead_field04":"string","lead_field05":"string","lead_field06":"string","lead_field07":"string","lead_field08":"string","lead_field09":"string","lead_field10":"string","lead_field11":"string","lead_field12":"string","lead_field13":"string","lead_field14":"string","lead_field15":"string","lead_field16":"string","lead_field17":"string","lead_field18":"string","lead_field19":"string","lead_field20":"string"}'
```
