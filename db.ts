// lib/db.ts
// Neon PostgreSQL (serverless) via @neondatabase/serverless
// Schema mínimo: solo captura de leads

import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

// Ejecutar una vez en setup:
// CREATE TABLE IF NOT EXISTS leads (
//   id SERIAL PRIMARY KEY,
//   email TEXT NOT NULL,
//   destination TEXT NOT NULL,
//   price INTEGER,
//   created_at TIMESTAMPTZ DEFAULT NOW()
// );

export async function saveEmail(data: {
  email: string
  destination: string
  price?: number
}): Promise<void> {
  try {
    await sql`
      INSERT INTO leads (email, destination, price)
      VALUES (${data.email}, ${data.destination}, ${data.price ?? null})
      ON CONFLICT DO NOTHING
    `
  } catch (err) {
    // No bloquear el flujo principal si falla la DB
    console.error("[db] saveEmail error:", err)
  }
}

export async function getLeadCount(): Promise<number> {
  const result = await sql`SELECT COUNT(*) as count FROM leads`
  return Number(result[0]?.count ?? 0)
}
