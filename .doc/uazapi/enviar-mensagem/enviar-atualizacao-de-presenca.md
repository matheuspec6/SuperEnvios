# 🔵 Enviar atualização de presença

`POST` `/message/presence`

Envia uma atualização de presença para um contato ou grupo de forma **assíncrona**.

## 🔄 Comportamento Assíncrono:
- **Execução independente**: A presença é gerenciada em background, não bloqueia o retorno da API
- **Limite máximo**: 5 minutos de duração (300 segundos)
- **Tick de atualização**: Reenvia a presença a cada 10 segundos
- **Cancelamento automático**: Presença é cancelada automaticamente ao enviar uma mensagem para o mesmo chat

## 📱 Tipos de presença suportados:
- **composing**: Indica que você está digitando uma mensagem
- **recording**: Indica que você está gravando um áudio
- **paused**: Remove/cancela a indicação de presença atual

## ⏱️ Controle de duração:
- **Sem delay**: Usa limite padrão de 5 minutos
- **Com delay**: Usa o valor especificado (máximo 5 minutos)
- **Cancelamento**: Envio de mensagem cancela presença automaticamente

## 📋 Exemplos de uso:

### Digitar por 30 segundos:
```json
{
  "number": "5511999999999",
  "presence": "composing",
  "delay": 30000
}
```

### Gravar áudio por 1 minuto:
```json
{
  "number": "5511999999999",
  "presence": "recording",
  "delay": 60000
}
```

### Cancelar presença atual:
```json
{
  "number": "5511999999999",
  "presence": "paused"
}
```

### Usar limite máximo (5 minutos):
```json
{
  "number": "5511999999999",
  "presence": "composing"
}
```


## Body (JSON)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|:-----------:|-----------|
| `number` | string | ✅ | Número do destinatário no formato internacional (ex: 5511999999999) |
| `presence` | string | ✅ | Tipo de presença a ser enviada |
| `delay` | integer | — | Duração em milissegundos que a presença ficará ativa (máximo 5 minutos = 300000ms).
Se não informado ou valor maior que 5 minutos, usa o limite padrão de 5 minutos.
A presença é reenviada a cada 10 segundos durante este período.
 |

**Exemplo:**
```json
{
  "number": "5511999999999",
  "presence": "composing",
  "delay": 30000
}
```

## Respostas

### ✅ 200 — Presença atualizada com sucesso

```json
{
  "response": "Chat presence sent successfully"
}
```

### ❌ 400 — Requisição inválida

```json
{
  "error": "Número inválido ou tipo de presença inválido"
}
```

### ❌ 401 — Token inválido ou expirado

```json
{
  "error": "Token inválido ou expirado"
}
```

### ❌ 500 — Erro interno do servidor

```json
{
  "error": "Erro ao enviar presença"
}
```

## Exemplo cURL

```bash
curl -X POST 'https://{subdomain}.uazapi.com/message/presence' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <seu-token>' \
  -d '{"number":"5511999999999","presence":"composing","delay":30000}'
```
