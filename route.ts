// app/api/flights/route.ts
// NO usa IA. Solo llama a Travelpayouts + base de conocimiento local.

import { NextRequest, NextResponse } from "next/server"
import { searchDestinations, searchFlexibleDates } from "@/lib/travelpayouts"
import { loadDestinationData } from "@/lib/knowledge-base"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { origin, departDate, returnDate, budget, flexible } = body

    // Validación básica
    if (!origin || !departDate || !budget) {
      return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 })
    }

    if (budget < 50 || budget > 10000) {
      return NextResponse.json({ error: "Presupuesto fuera de rango" }, { status: 400 })
    }

    // Buscar vuelos
    const flights = flexible
      ? await searchFlexibleDates({ origin, departDate, returnDate, budget })
      : await searchDestinations({ origin, departDate, returnDate, budget })

    if (flights.length === 0) {
      return NextResponse.json({
        results: [],
        message: "No encontramos vuelos dentro de tu presupuesto para esas fechas."
      })
    }

    // Enriquecer con datos locales (sin IA)
    const enriched = await Promise.all(
      flights.map(async (flight) => {
        const localData = await loadDestinationData(flight.destination)
        return {
          ...flight,
          tagline: localData?.tagline || `Descubre ${flight.destinationName}`,
          imageSlug: localData?.imageSlug || flight.destination.toLowerCase(),
          tags: localData?.tags || [],
          hasFullGuide: !!localData,
        }
      })
    )

    return NextResponse.json({ results: enriched })

  } catch (err) {
    console.error("[flights/route] Error:", err)
    return NextResponse.json({ error: "Error buscando vuelos" }, { status: 500 })
  }
}
