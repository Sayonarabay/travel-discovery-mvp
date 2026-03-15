// lib/knowledge-base.ts
// Lee archivos JSON locales por destino (IATA code).
// Permite escalar añadiendo nuevos archivos sin tocar código.

import fs from "fs"
import path from "path"

export interface DestinationData {
  iata: string
  name: string
  tagline: string
  imageSlug: string
  tags: string[]
  context: {
    highlights: string[]
    bestTime: string
    neighborhoods: { name: string; vibe: string }[]
    mustTry: string[]
    avoid: string[]
    transport: string
  }
}

const CACHE = new Map<string, DestinationData | null>()

export async function loadDestinationData(iata: string): Promise<DestinationData | null> {
  const key = iata.toUpperCase()
  
  if (CACHE.has(key)) return CACHE.get(key)!

  const filePath = path.join(process.cwd(), "data", "destinations", `${key.toLowerCase()}.json`)
  
  try {
    const raw = fs.readFileSync(filePath, "utf-8")
    const data = JSON.parse(raw) as DestinationData
    CACHE.set(key, data)
    return data
  } catch {
    CACHE.set(key, null)
    return null
  }
}
