# 🔵 Criar/Editar Conhecimento do Agente

`POST` `/knowledge/edit`

Gerencia o conhecimento base usado pelos agentes de IA para responder consultas.
O conhecimento pode ser fornecido como texto direto ou através de arquivos PDF/CSV.

Características principais:
- Suporta criação, edição e exclusão de conhecimento
- Aceita conteúdo em:
  - Texto puro
  - URLs públicas
  - Base64 encoded de arquivos
  - Upload direto de arquivos
- Formatos suportados: PDF, CSV, TXT, HTML
- Processa automaticamente qualquer formato de entrada
- Vetoriza automaticamente o conteúdo para busca semântica

Nota sobre URLs e Base64:
- URLs devem ser públicas e acessíveis
- Para PDFs/CSVs, especifique fileType se não for detectável da extensão
- Base64 deve incluir o encoding completo do arquivo
- O servidor detecta e processa automaticamente conteúdo Base64


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `id` | string | — | ID do conhecimento (vazio para criar novo) |
| `delete` | boolean | — | Define se é uma operação de exclusão |
| `knowledge` | object | — | — |
| `fileType` | string | — | Tipo do arquivo quando não detectado automaticamente |

**Exemplo:**
```json
{
  "id": "",
  "delete": false,
  "knowledge": {
    "active": true,
    "tittle": "Informações sobre a uazapi",
    "content": "A uazapi foi originalmente desenvolvida..."
  }
}
```

## Respostas

### ✅ 200 — Conhecimento atualizado com sucesso

### ✅ 201 — Novo conhecimento criado com sucesso

### ❌ 400 — Requisição inválida

### ❌ 404 — Conhecimento não encontrado

### ❌ 500 — Erro interno do servidor

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/knowledge/edit' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"id":"","delete":false,"knowledge":{"active":true,"tittle":"Informações sobre a uazapi","content":"A uazapi foi originalmente desenvolvida..."}}'
```
