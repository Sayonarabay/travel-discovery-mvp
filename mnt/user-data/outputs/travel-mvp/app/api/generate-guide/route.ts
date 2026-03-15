// app/api/generate-guide/route.ts
// Se invoca SOLO después de que el usuario pasa el email gate.
// Genera guía con Claude usando contexto local para reducir tokens.

import { NextRequest, NextResponse } from "next/server"
import { generateTripGuide } from "@/lib/anthropic"
import { sendTripGuide } from "@/lib/resend"
import { saveEmail } from "@/lib/db"
import { loadDestinationData } from "@/lib/knowledge-base"
import { buildAffiliateUrl } from "@/lib/travelpayouts"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, destination, destinationName, price, duration, departDate, returnDate, origin, budget } = body

    if (!email || !destination) {
      return NextResponse.json({ error: "Email y destino requeridos" }, { status: 400 })
    }

    // 1. Guardar email en DB
    await saveEmail({ email, destination, price })

    // 2. Cargar base de conocimiento local
    const localData = await loadDestinationData(destination)
    const localContext = localData
      ? JSON.stringify(localData.context)
      : `Destino popular: ${destinationName}`

    // 3. Generar guía con Claude (solo aquí se usa IA)
    const guide = await generateTripGuide({
      destination: destinationName,
      duration,
      budget: budget - price, // presupuesto restante sin el vuelo
      localContext,
    })

    // 4. Generar enlace de afiliado
    const affiliateUrl = buildAffiliateUrl(origin, destination, departDate, returnDate)

    // 5. Enviar email con la guía
    await sendTripGuide({
      to: email,
      destination: destinationName,
      affiliateUrl,
      guide,
      price,
      departDate,
    })

    return NextResponse.json({ 
      success: true,
      guide,
      affiliateUrl,
    })

  } catch (err) {
    console.error("[generate-guide/route] Error:", err)
    return NextResponse.json({ error: "Error generando la guía" }, { status: 500 })
  }
}


// app/api/capture-email/route.ts
// Email gate ligero: guarda el email ANTES de generar la guía
// para no perder el lead si falla la IA.
