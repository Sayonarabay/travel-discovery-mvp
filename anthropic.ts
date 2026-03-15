// lib/anthropic.ts
// Optimizado para consumir pocos tokens: prompts cortos, outputs acotados

import Anthropic from "@anthropic-ai/sdk"

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// ─── Frase editorial corta para card de resultados ─────────────────────────
// ~50-70 tokens de output. Solo se llama si NO hay base de conocimiento local.

export async function generateTagline(destination: string, budget: number): Promise<string> {
  const msg = await client.messages.create({
    model: "claude-haiku-4-5",  // Haiku: más rápido y barato para textos cortos
    max_tokens: 80,
    messages: [{
      role: "user",
      content: `Escribe UNA frase atractiva (máx 20 palabras) sobre viajar a ${destination} con ${budget}€. Solo la frase, sin comillas.`
    }]
  })
  return (msg.content[0] as any).text.trim()
}

// ─── Guía de viaje completa ────────────────────────────────────────────────
// Se llama SOLO cuando el usuario pasa el email gate.
// Input: contexto del destino desde JSON local + parámetros del usuario.

export interface TripGuideParams {
  destination: string
  duration: number
  budget: number
  localContext: string // contenido del JSON del destino
}

export interface TripGuide {
  intro: string
  zones: { name: string; description: string }[]
  experiences: string[]
  dayTrips: string[]
  budgetBreakdown: {
    accommodation: number
    food: number
    transport: number
    activities: number
  }
}

export async function generateTripGuide(params: TripGuideParams): Promise<TripGuide> {
  const { destination, duration, budget, localContext } = params

  // Prompt compacto: incluye contexto local para reducir alucinaciones y tokens
  const systemPrompt = `Eres un experto en viajes. Responde SOLO en JSON válido, sin markdown, sin explicaciones.`

  const userPrompt = `
Destino: ${destination}
Duración: ${duration} días
Presupuesto total: ${budget}€ (sin vuelo)
Contexto: ${localContext}

Genera una guía de viaje en este JSON exacto:
{
  "intro": "2-3 frases sobre el destino",
  "zones": [{"name":"zona","description":"1 frase"}],
  "experiences": ["experiencia 1","experiencia 2","experiencia 3"],
  "dayTrips": ["excursión 1","excursión 2"],
  "budgetBreakdown": {"accommodation":0,"food":0,"transport":0,"activities":0}
}
Máximo 3 zonas, 4 experiencias, 2 excursiones. Los números del budget deben sumar aprox ${budget}.`

  const msg = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 600,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }]
  })

  const text = (msg.content[0] as any).text.trim()

  try {
    return JSON.parse(text) as TripGuide
  } catch {
    // Fallback si el JSON viene mal formado
    return {
      intro: `${destination} es un destino increíble para ${duration} días con un presupuesto de ${budget}€.`,
      zones: [{ name: destination, description: "Zona principal de interés turístico." }],
      experiences: ["Explorar el centro histórico", "Probar la gastronomía local", "Visitar mercados"],
      dayTrips: ["Excursión a los alrededores"],
      budgetBreakdown: {
        accommodation: Math.round(budget * 0.4),
        food: Math.round(budget * 0.3),
        transport: Math.round(budget * 0.15),
        activities: Math.round(budget * 0.15),
      }
    }
  }
}

// ─── Estimación de tokens (para logging/control de costes) ──────────────────
export function estimateTokenCost(guide: TripGuide): string {
  // claude-sonnet-4: $3/1M input, $15/1M output (aprox)
  // Una guía completa consume ~500-600 tokens de output ≈ $0.009
  return "~$0.01 por guía generada"
}
