import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

const DEFAULT_PROMPT =
  "Não altere o sentido, a intenção ou o contexto da mensagem original. O texto deve permanecer sempre em português, ser claro, fácil de entender e manter um tom profissional. As alterações precisam ser realmente perceptíveis, evitando mudanças mínimas. Mantenha o texto organizado e respeite as quebras de linha existentes."

export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY
  if (!key) {
    return NextResponse.json({ messages: [] }, { status: 200 })
  }
  try {
    const body = await request.json()
    const base: string = body.base || ""
    const count: number = Math.max(1, Math.min(50, Number(body.count) || 1))
    const baseNormalized = String(base || "").replace(/\r\n/g, "\n")
    const baseParagraphCount = baseNormalized
      .split(/\n\s*\n/)
      .map((s) => s.trim())
      .filter(Boolean).length
    let systemPrompt = DEFAULT_PROMPT
    try {
      const { data, error } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", "ai_prompt")
        .maybeSingle()
      if (!error && data && typeof data.value === "string" && data.value.trim()) {
        systemPrompt = data.value
      }
    } catch {}

    // Instruções obrigatórias para garantir o funcionamento correto das variáveis e formatação
    systemPrompt += `
    
    IMPORTANTE:
    1. Você DEVE manter TODAS as variáveis entre chaves (como {nome}, {primeiro_nome}, {saudacao}) EXATAMENTE como estão na mensagem original. Não as traduza, não as remova e não mude a caixa (maiúscula/minúscula).
    2. Respeite a formatação de texto do WhatsApp (asteriscos para negrito, underlines para itálico). Se a mensagem original usa *{nome}*, mantenha os asteriscos ao redor da variável nas variações.
    3. Mantenha a intenção principal da mensagem original, mas adapte o estilo conforme as instruções acima (se houver solicitação de rimas, humor, etc, priorize isso).
    4. Cada string no array deve ser a MENSAGEM COMPLETA reescrita. NÃO quebre a mensagem em frases soltas.
    5. Se a mensagem original tem quebras de linha, suas variações DEVEM ter quebras de linha equivalentes (use \\n).
    `

    const userPrompt = [
      `Gere ${count} variações COMPLETAS da mensagem abaixo.`,
      "Retorne APENAS um JSON array de strings válido.",
      "Cada item do array deve ser uma variação completa de todo o texto.",
      "Não devolva partes soltas ou frases isoladas.",
      "",
      "Exemplo de saída desejada:",
      `[ "Variação 1 completa\\ncom quebra de linha", "Variação 2 completa\\ncom quebra de linha" ]`,
      "",
      "Mensagem original:",
      base,
    ].join("\n")
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.7,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    })
    if (!resp.ok) {
      const errText = await resp.text()
      console.error("[AI Variations] OpenAI Error:", resp.status, errText)
      return NextResponse.json({ messages: [], error: `OpenAI Error: ${resp.status}` }, { status: 200 })
    }
    const data = await resp.json()
    const raw = data?.choices?.[0]?.message?.content || ""
    console.log("[AI Variations] Raw response:", raw)
    
    let cleaned = String(raw || "").trim()
    cleaned = cleaned.replace(/```json/gi, "").replace(/```/g, "").trim()
    let arr: any = null
    try {
      const match = cleaned.match(/\[[\s\S]*\]/)
      const candidate = match ? match[0] : cleaned
      const parsed = JSON.parse(candidate)
      if (Array.isArray(parsed)) {
        arr = parsed
      }
    } catch (e) {
      console.error("[AI Variations] JSON Parse Error:", e)
    }
    let messages: string[] = []
    if (Array.isArray(arr)) {
      messages = arr.map((s: any) => String(s).replace(/^["']|["']$/g, "").trim())
    } else {
      // Tenta capturar lista numerada ou com marcadores
      const numbered = Array.from(
        cleaned.matchAll(/(?:^|\n)\s*(?:\d+[\).\-\:]|\-|\*)\s*([\s\S]*?)(?=(?:\n\s*(?:\d+[\).\-\:]|\-|\*)\s*)|$)/g)
      )
        .map((m) => String(m[1]).trim())
        .filter((s) => !!s)
      if (numbered.length) {
        messages = numbered
      } else {
        const single = cleaned.replace(/^["']|["']$/g, "").trim()
        if (single) messages = [single]
      }
    }
    console.log(`[AI Variations] Generated ${messages.length} variations for requested ${count}`)
    
    if (baseParagraphCount > 1) {
      messages = messages.map((msg) => {
        const value = String(msg || "").replace(/\r\n/g, "\n").trim()
        if (!value) return base
        // Removida a validação estrita de parágrafos que estava rejeitando variações válidas
        // Apenas verificamos se o tamanho é razoavelmente próximo (pelo menos 30% do original para ser permissivo)
        if (value.length < base.length * 0.3) return base
        return value
      })
    }
    if (!messages.length) messages = [base]
    
    // Se gerou menos que o solicitado, completa com repetições cíclicas das variações geradas (melhor que repetir a base)
    if (messages.length < count) {
      const originalLen = messages.length
      const missing = count - originalLen
      for (let k = 0; k < missing; k++) {
        messages.push(messages[k % originalLen])
      }
    }
    
    messages = messages.slice(0, count)
    return NextResponse.json({ messages }, { status: 200 })
  } catch (err: any) {
    console.error("[AI Variations] Exception:", err)
    return NextResponse.json({ messages: [], error: err.message }, { status: 200 })
  }
}
