// components/SearchForm.tsx
"use client"
import { useState } from "react"

const AIRPORTS = [
  { code: "MAD", name: "Madrid" },
  { code: "BCN", name: "Barcelona" },
  { code: "LIS", name: "Lisboa" },
  { code: "CDG", name: "París" },
  { code: "LHR", name: "Londres" },
  { code: "AMS", name: "Ámsterdam" },
  { code: "FCO", name: "Roma" },
  { code: "BER", name: "Berlín" },
]

export function SearchForm({ onSearch }: { onSearch: (p: any) => void }) {
  const [form, setForm] = useState({
    origin: "MAD",
    departDate: "",
    returnDate: "",
    budget: 500,
    flexible: false,
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSearch(form)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="w-full max-w-lg">
        <h1 className="text-4xl font-bold text-gray-900 mb-2 text-center">
          ¿A dónde puedes volar?
        </h1>
        <p className="text-gray-500 text-center mb-8">
          Dinos tu presupuesto y te decimos los destinos posibles.
        </p>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-xl p-8 space-y-5"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ciudad de origen
            </label>
            <select
              value={form.origin}
              onChange={e => setForm(f => ({ ...f, origin: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {AIRPORTS.map(a => (
                <option key={a.code} value={a.code}>
                  {a.name} ({a.code})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha de ida
              </label>
              <input
                type="date"
                required
                value={form.departDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={e => setForm(f => ({ ...f, departDate: e.target.value }))}
                className="w-full border border-gray-200 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha de vuelta
              </label>
              <input
                type="date"
                value={form.returnDate}
                min={form.departDate}
                onChange={e => setForm(f => ({ ...f, returnDate: e.target.value }))}
                className="w-full border border-gray-200 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Presupuesto máximo total: <strong>{form.budget}€</strong>
            </label>
            <input
              type="range"
              min={100}
              max={3000}
              step={50}
              value={form.budget}
              onChange={e => setForm(f => ({ ...f, budget: Number(e.target.value) }))}
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>100€</span>
              <span>3.000€</span>
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.flexible}
              onChange={e => setForm(f => ({ ...f, flexible: e.target.checked }))}
              className="w-5 h-5 accent-blue-600"
            />
            <span className="text-sm text-gray-700">
              Soy flexible con las fechas (±3 días)
            </span>
          </label>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-xl transition-colors text-lg"
          >
            Buscar destinos →
          </button>
        </form>
      </div>
    </div>
  )
}


// ─── DestinationCard ────────────────────────────────────────────────────────

interface FlightResult {
  destination: string
  destinationName: string
  price: number
  duration: number
  departDate: string
  tagline: string
  tags: string[]
}

export function DestinationCard({
  result,
  onSelect,
}: {
  result: FlightResult
  onSelect: () => void
}) {
  const date = new Date(result.departDate).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
  })

  return (
    <div
      className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow p-6 cursor-pointer group border border-gray-100"
      onClick={onSelect}
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-xl font-bold text-gray-900">{result.destinationName}</h3>
        <span className="bg-blue-50 text-blue-700 font-bold px-3 py-1 rounded-full text-sm">
          {result.price}€
        </span>
      </div>

      <p className="text-gray-500 text-sm mb-4 leading-relaxed">{result.tagline}</p>

      <div className="flex gap-2 flex-wrap mb-4">
        {result.tags.slice(0, 3).map(tag => (
          <span
            key={tag}
            className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="flex justify-between items-center text-sm text-gray-400 border-t pt-3">
        <span>{date}</span>
        <span>{result.duration} días</span>
        <span className="text-blue-600 font-medium group-hover:underline">
          Ver guía →
        </span>
      </div>
    </div>
  )
}


// ─── EmailGate ──────────────────────────────────────────────────────────────

export function EmailGate({
  destination,
  price,
  onSubmit,
}: {
  destination: string
  price: number
  onSubmit: (email: string) => void
}) {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    await onSubmit(email)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="bg-white rounded-2xl shadow-xl p-10">
          <div className="text-5xl mb-4">✈️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Tu guía de {destination} está lista
          </h2>
          <p className="text-gray-500 mb-2">
            Vuelo desde <strong className="text-blue-600">{price}€</strong>
          </p>
          <p className="text-gray-400 text-sm mb-8">
            Introduce tu email para recibir la guía completa con zonas, experiencias y presupuesto detallado.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              required
              placeholder="tu@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-center text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-4 rounded-xl transition-colors text-lg"
            >
              {loading ? "Generando tu guía..." : "Ver guía de viaje →"}
            </button>
          </form>

          <p className="text-xs text-gray-400 mt-4">
            Sin spam. Solo tu guía de viaje.
          </p>
        </div>
      </div>
    </div>
  )
}


// ─── TripPage ───────────────────────────────────────────────────────────────

interface TripGuide {
  intro: string
  zones: { name: string; description: string }[]
  experiences: string[]
  dayTrips: string[]
  budgetBreakdown: Record<string, number>
}

export function TripPage({
  destination,
  price,
  duration,
  departDate,
  affiliateUrl,
  guide,
}: {
  destination: string
  price: number
  duration: number
  departDate: string
  affiliateUrl: string
  guide: TripGuide
}) {
  const date = new Date(departDate).toLocaleDateString("es-ES", {
    day: "numeric", month: "long", year: "numeric"
  })

  const total = Object.values(guide.budgetBreakdown).reduce((a, b) => a + b, 0)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-3">{destination}</h1>
          <p className="text-blue-100 text-lg">
            {duration} días · Salida {date} · Vuelo desde {price}€
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12 space-y-12">
        {/* Intro */}
        <section>
          <p className="text-xl text-gray-700 leading-relaxed">{guide.intro}</p>
        </section>

        {/* Zonas */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-5">📍 Zonas a explorar</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {guide.zones.map(zone => (
              <div key={zone.name} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-1">{zone.name}</h3>
                <p className="text-gray-500 text-sm">{zone.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Experiencias */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-5">✨ Experiencias imprescindibles</h2>
          <ul className="space-y-3">
            {guide.experiences.map(exp => (
              <li key={exp} className="flex items-start gap-3">
                <span className="text-blue-500 mt-0.5">→</span>
                <span className="text-gray-700">{exp}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Excursiones */}
        {guide.dayTrips.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-5">🗺️ Excursiones cercanas</h2>
            <ul className="space-y-3">
              {guide.dayTrips.map(trip => (
                <li key={trip} className="flex items-start gap-3">
                  <span className="text-indigo-500 mt-0.5">→</span>
                  <span className="text-gray-700">{trip}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Presupuesto */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-5">💰 Presupuesto estimado</h2>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="divide-y divide-gray-100">
              <div className="flex justify-between px-5 py-3 bg-blue-50">
                <span className="font-medium text-blue-800">Vuelo (ida y vuelta)</span>
                <span className="font-bold text-blue-800">{price}€</span>
              </div>
              {Object.entries(guide.budgetBreakdown).map(([key, value]) => (
                <div key={key} className="flex justify-between px-5 py-3">
                  <span className="text-gray-600 capitalize">{key}</span>
                  <span className="font-medium text-gray-900">{value}€</span>
                </div>
              ))}
              <div className="flex justify-between px-5 py-4 bg-gray-50">
                <span className="font-bold text-gray-900">Total estimado</span>
                <span className="font-bold text-gray-900 text-lg">{price + total}€</span>
              </div>
            </div>
          </div>
        </section>

        {/* CTA afiliado */}
        <section className="text-center">
          <a
            href={affiliateUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold text-xl px-10 py-5 rounded-2xl shadow-lg transition-colors"
          >
            Reservar vuelo desde {price}€ →
          </a>
          <p className="text-xs text-gray-400 mt-3">
            Enlace de reserva seguro via Aviasales
          </p>
        </section>
      </div>
    </div>
  )
}
