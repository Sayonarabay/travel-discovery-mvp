// lib/travelpayouts.ts
// Docs: https://www.travelpayouts.com/developers/api

const BASE_URL = "https://api.travelpayouts.com/v1"
const TOKEN = process.env.TRAVELPAYOUTS_TOKEN!
const MARKER = process.env.TRAVELPAYOUTS_MARKER!

export interface FlightResult {
  destination: string
  destinationName: string
  price: number
  airline: string
  departDate: string
  returnDate: string
  duration: number
  affiliateUrl: string
}

export interface SearchParams {
  origin: string       // IATA code, e.g. "MAD"
  departDate: string   // "YYYY-MM-DD"
  returnDate: string   // "YYYY-MM-DD"
  budget: number       // EUR
  currency?: string
  limit?: number
}

// Endpoint: precios más baratos desde un origen a todos los destinos
// https://api.travelpayouts.com/v1/prices/cheap
export async function searchDestinations(params: SearchParams): Promise<FlightResult[]> {
  const { origin, departDate, returnDate, budget, currency = "EUR", limit = 10 } = params

  const url = new URL(`${BASE_URL}/prices/cheap`)
  url.searchParams.set("origin", origin)
  url.searchParams.set("depart_date", departDate.slice(0, 7)) // YYYY-MM
  url.searchParams.set("return_date", returnDate.slice(0, 7))
  url.searchParams.set("currency", currency)
  url.searchParams.set("token", TOKEN)
  url.searchParams.set("limit", String(limit))

  const res = await fetch(url.toString(), {
    next: { revalidate: 3600 }, // cache 1 hora
  })

  if (!res.ok) throw new Error(`Travelpayouts error: ${res.status}`)

  const json = await res.json()

  // La API devuelve { data: { "BCN": { price, airline, departure_at, ... }, ... } }
  const results: FlightResult[] = []

  for (const [iata, data] of Object.entries<any>(json.data || {})) {
    if (data.price > budget) continue

    results.push({
      destination: iata,
      destinationName: await resolveDestinationName(iata),
      price: data.price,
      airline: data.airline,
      departDate: data.departure_at,
      returnDate: data.return_at,
      duration: calculateDuration(data.departure_at, data.return_at),
      affiliateUrl: buildAffiliateUrl(origin, iata, departDate, returnDate),
    })
  }

  // Ordenar por precio ascendente, devolver top 5
  return results.sort((a, b) => a.price - b.price).slice(0, 5)
}

// Endpoint alternativo: prices/calendar — útil con flexibilidad de fechas
export async function searchFlexibleDates(params: SearchParams): Promise<FlightResult[]> {
  const { origin, departDate, budget, currency = "EUR" } = params

  const url = new URL(`${BASE_URL}/prices/calendar`)
  url.searchParams.set("origin", origin)
  url.searchParams.set("destination", "-") // todos los destinos
  url.searchParams.set("depart_date", departDate.slice(0, 7))
  url.searchParams.set("currency", currency)
  url.searchParams.set("token", TOKEN)

  const res = await fetch(url.toString(), { next: { revalidate: 3600 } })
  if (!res.ok) throw new Error(`Travelpayouts calendar error: ${res.status}`)

  const json = await res.json()
  const results: FlightResult[] = []

  for (const [iata, days] of Object.entries<any>(json.data || {})) {
    const cheapestDay = Object.values<any>(days).sort((a, b) => a.price - b.price)[0]
    if (!cheapestDay || cheapestDay.price > budget) continue

    results.push({
      destination: iata,
      destinationName: await resolveDestinationName(iata),
      price: cheapestDay.price,
      airline: cheapestDay.airline || "",
      departDate: cheapestDay.depart_date,
      returnDate: cheapestDay.return_date,
      duration: calculateDuration(cheapestDay.depart_date, cheapestDay.return_date),
      affiliateUrl: buildAffiliateUrl(origin, iata, cheapestDay.depart_date, cheapestDay.return_date),
    })
  }

  return results.sort((a, b) => a.price - b.price).slice(0, 5)
}

// Genera enlace de afiliado de Aviasales
// Formato: https://www.aviasales.com/search/{ORIGIN}{DD}{MM}{DEST}{DD}{MM}?marker=XXXX
export function buildAffiliateUrl(
  origin: string,
  destination: string,
  departDate: string,
  returnDate: string
): string {
  const dep = formatDateForAviasales(departDate)
  const ret = returnDate ? formatDateForAviasales(returnDate) : ""
  const search = `${origin}${dep}${destination}${ret}1`
  return `https://www.aviasales.com/search/${search}?marker=${MARKER}`
}

function formatDateForAviasales(date: string): string {
  // "2024-06-15" → "1506"
  const d = new Date(date)
  const day = String(d.getDate()).padStart(2, "0")
  const month = String(d.getMonth() + 1).padStart(2, "0")
  return `${day}${month}`
}

function calculateDuration(depart: string, ret: string): number {
  if (!depart || !ret) return 7
  const days = Math.round(
    (new Date(ret).getTime() - new Date(depart).getTime()) / (1000 * 60 * 60 * 24)
  )
  return Math.max(1, days)
}

// Cache simple de nombres de destinos
const destinationNames: Record<string, string> = {
  BCN: "Barcelona", CDG: "París", LIS: "Lisboa", AMS: "Ámsterdam",
  FCO: "Roma", DUB: "Dublín", BKK: "Bangkok", DPS: "Bali",
  JFK: "Nueva York", MIA: "Miami", CUN: "Cancún", MEX: "Ciudad de México",
  NRT: "Tokio", SIN: "Singapur", DXB: "Dubái", MAR: "Marrakech",
}

async function resolveDestinationName(iata: string): Promise<string> {
  return destinationNames[iata] || iata
}
