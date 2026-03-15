// lib/resend.ts

import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = "Viajes <hola@tuviajes.com>"

export interface TripEmailParams {
  to: string
  destination: string
  affiliateUrl: string
  guide: {
    intro: string
    zones: { name: string; description: string }[]
    experiences: string[]
    dayTrips: string[]
    budgetBreakdown: Record<string, number>
  }
  price: number
  departDate: string
}

export async function sendTripGuide(params: TripEmailParams): Promise<boolean> {
  const { to, destination, affiliateUrl, guide, price, departDate } = params

  const html = buildEmailHtml({ destination, affiliateUrl, guide, price, departDate })

  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: `Tu guía de viaje a ${destination} 🌍`,
    html,
  })

  if (error) {
    console.error("Resend error:", error)
    return false
  }

  return true
}

export async function captureEmailOnly(email: string, destination: string): Promise<boolean> {
  // Email de confirmación mínimo — envía la guía completa por separado
  const { error } = await resend.emails.send({
    from: FROM,
    to: email,
    subject: `Preparando tu guía de ${destination}...`,
    html: `<p>¡Hola! Tu guía de <strong>${destination}</strong> está casi lista. Te la enviamos en segundos.</p>`,
  })
  return !error
}

function buildEmailHtml(params: Omit<TripEmailParams, "to">): string {
  const { destination, affiliateUrl, guide, price, departDate } = params
  const formattedDate = new Date(departDate).toLocaleDateString("es-ES", {
    day: "numeric", month: "long", year: "numeric"
  })

  const zonesHtml = guide.zones
    .map(z => `<li><strong>${z.name}</strong>: ${z.description}</li>`)
    .join("")

  const experiencesHtml = guide.experiences
    .map(e => `<li>${e}</li>`)
    .join("")

  const budgetHtml = Object.entries(guide.budgetBreakdown)
    .map(([k, v]) => `<tr><td style="padding:4px 8px;text-transform:capitalize">${k}</td><td style="padding:4px 8px;text-align:right"><strong>${v}€</strong></td></tr>`)
    .join("")

  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tu guía de viaje a ${destination}</title>
</head>
<body style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#1a1a1a;background:#fff">
  
  <div style="background:#f0f7ff;border-radius:12px;padding:24px;margin-bottom:24px;text-align:center">
    <h1 style="margin:0 0 8px;font-size:28px">${destination}</h1>
    <p style="margin:0;color:#555">Salida: ${formattedDate} · Vuelo desde <strong>${price}€</strong></p>
  </div>

  <p style="font-size:16px;line-height:1.6">${guide.intro}</p>

  <h2 style="font-size:18px;margin-top:32px">📍 Zonas a explorar</h2>
  <ul style="padding-left:20px;line-height:1.8">${zonesHtml}</ul>

  <h2 style="font-size:18px;margin-top:32px">✨ Experiencias recomendadas</h2>
  <ul style="padding-left:20px;line-height:1.8">${experiencesHtml}</ul>

  <h2 style="font-size:18px;margin-top:32px">💰 Presupuesto estimado (sin vuelo)</h2>
  <table style="width:100%;border-collapse:collapse;background:#f9f9f9;border-radius:8px;overflow:hidden">
    ${budgetHtml}
  </table>

  <div style="text-align:center;margin-top:40px">
    <a href="${affiliateUrl}" 
       style="display:inline-block;background:#0066ff;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;font-size:16px">
      Reservar vuelo →
    </a>
    <p style="margin-top:12px;font-size:12px;color:#888">
      Enlace de reserva con nuestro socio Aviasales
    </p>
  </div>

  <hr style="margin:40px 0;border:none;border-top:1px solid #eee">
  <p style="font-size:12px;color:#aaa;text-align:center">
    Recibiste este email porque lo solicitaste en tuviajes.com
  </p>
</body>
</html>`
}
