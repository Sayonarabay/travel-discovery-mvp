"use client"
// app/page.tsx — Formulario de búsqueda + resultados en una sola página (MVP)

import { useState } from "react"
import { SearchForm } from "@/components/SearchForm"
import { DestinationCard } from "@/components/DestinationCard"
import { EmailGate } from "@/components/EmailGate"
import { TripPage } from "@/components/TripPage"

type Step = "search" | "loading" | "results" | "email-gate" | "trip"

interface FlightResult {
  destination: string
  destinationName: string
  price: number
  duration: number
  departDate: string
  returnDate: string
  affiliateUrl: string
  tagline: string
  tags: string[]
}

export default function Home() {
  const [step, setStep] = useState<Step>("search")
  const [results, setResults] = useState<FlightResult[]>([])
  const [selected, setSelected] = useState<FlightResult | null>(null)
  const [guide, setGuide] = useState<any>(null)
  const [searchParams, setSearchParams] = useState<any>(null)

  // Paso 1: buscar vuelos (sin IA)
  async function handleSearch(params: any) {
    setSearchParams(params)
    setStep("loading")

    const res = await fetch("/api/flights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    })

    const data = await res.json()
    setResults(data.results || [])
    setStep("results")
  }

  // Paso 2: usuario selecciona destino
  function handleSelectDestination(result: FlightResult) {
    setSelected(result)
    setStep("email-gate")
  }

  // Paso 3: usuario da su email → generar guía con IA
  async function handleEmailSubmit(email: string) {
    setStep("loading")

    const res = await fetch("/api/generate-guide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        destination: selected!.destination,
        destinationName: selected!.destinationName,
        price: selected!.price,
        duration: selected!.duration,
        departDate: selected!.departDate,
        returnDate: selected!.returnDate,
        origin: searchParams.origin,
        budget: searchParams.budget,
      }),
    })

    const data = await res.json()
    setGuide(data.guide)
    setStep("trip")
  }

  return (
    <main className="min-h-screen">
      {step === "search" && (
        <SearchForm onSearch={handleSearch} />
      )}

      {step === "loading" && (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-600">Buscando los mejores vuelos...</p>
          </div>
        </div>
      )}

      {step === "results" && (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <h2 className="text-3xl font-bold mb-2">
            {results.length > 0
              ? `${results.length} destinos dentro de tu presupuesto`
              : "Sin resultados"}
          </h2>
          <p className="text-gray-500 mb-8">
            Desde {searchParams?.origin} · {searchParams?.budget}€ máximo
          </p>

          {results.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xl text-gray-500 mb-4">
                No encontramos vuelos para esas fechas y presupuesto.
              </p>
              <button
                onClick={() => setStep("search")}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg"
              >
                Intentar con otro presupuesto
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {results.map((result) => (
                <DestinationCard
                  key={result.destination}
                  result={result}
                  onSelect={() => handleSelectDestination(result)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {step === "email-gate" && selected && (
        <EmailGate
          destination={selected.destinationName}
          price={selected.price}
          onSubmit={handleEmailSubmit}
        />
      )}

      {step === "trip" && selected && guide && (
        <TripPage
          destination={selected.destinationName}
          price={selected.price}
          duration={selected.duration}
          departDate={selected.departDate}
          affiliateUrl={selected.affiliateUrl}
          guide={guide}
        />
      )}
    </main>
  )
}
