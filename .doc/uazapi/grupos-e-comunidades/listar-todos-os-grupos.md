# 🟢 Listar todos os grupos

`GET` `/group/list`

Retorna uma lista com todos os grupos disponíveis para a instância atual do WhatsApp.

Recursos adicionais:
- Suporta atualização forçada do cache de grupos
- Recupera informações detalhadas de grupos conectados


## Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição |
|------|------|:-----------:|-----------|
| `force` | boolean | — | Se definido como `true`, força a atualização do cache de grupos.
Útil para garantir que as informações mais recentes sejam recuperadas.

Comportamentos:
- `false` (padrão): Usa informações em cache
- `true`: Busca dados atualizados diretamente do WhatsApp
 |
| `noparticipants` | boolean | — | Se definido como `true`, retorna a lista de grupos sem incluir os participantes.
Útil para otimizar a resposta quando não há necessidade dos dados dos participantes.

Comportamentos:
- `false` (padrão): Retorna grupos com lista completa de participantes
- `true`: Retorna grupos sem incluir os participantes
 |

## Respostas

### ✅ 200 — Lista de grupos recuperada com sucesso

```json
{
  "groups": []
}
```

### ❌ 500 — Erro interno do servidor ao recuperar grupos

```json
{
  "error": "string"
}
```

## Exemplo cURL

```bash
curl -X GET 'https://{subdomain}.uazapi.com/group/list?force=<force>&noparticipants=<noparticipants>' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>'
```
