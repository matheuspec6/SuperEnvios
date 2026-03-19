# 🟢 Listar Base de Conhecimento

`GET` `/knowledge/list`

Retorna todos os conhecimentos cadastrados para o agente de IA da instância.
Estes conhecimentos são utilizados pelo chatbot para responder perguntas
e interagir com os usuários de forma contextualizada.


## Respostas

### ✅ 200 — Lista de conhecimentos recuperada com sucesso

```json
[]
```

### ❌ 401 — Token de autenticação ausente ou inválido

### ❌ 500 — Erro interno do servidor ao buscar conhecimentos

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/knowledge/list' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
