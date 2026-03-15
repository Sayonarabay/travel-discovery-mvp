# Lanzar en producción en 3 días

## Día 1 — Setup (2-3 horas)

### 1. Crear proyecto
```bash
npx create-next-app@latest travel-mvp --typescript --tailwind --app
cd travel-mvp
npm install @anthropic-ai/sdk resend @neondatabase/serverless
```

### 2. Cuentas necesarias (todas tienen free tier)
- [ ] **Travelpayouts** → travelpayouts.com → API token + Marker ID
- [ ] **Anthropic** → console.anthropic.com → API key
- [ ] **Resend** → resend.com → API key + verificar dominio
- [ ] **Neon** → neon.tech → crear DB + copiar DATABASE_URL
- [ ] **Vercel** → vercel.com → conectar repo

### 3. Setup DB (Neon)
```sql
CREATE TABLE leads (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL,
  destination TEXT NOT NULL,
  price INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 4. Copiar archivos del MVP
Copiar todos los archivos de `/lib`, `/app/api`, `/components`, `/data` al proyecto.

## Día 2 — Contenido y pruebas (3-4 horas)

### Añadir destinos populares (JSON en /data/destinations/)
Empezar con los 10 más populares desde el aeropuerto de origen:
- Barcelona (BCN), Lisboa (LIS), París (CDG), Roma (FCO), Ámsterdam (AMS)
- Bangkok (BKK), Bali (DPS), Cancún (CUN), Dubái (DXB), Marrakech (RAK)

### Test de integración Travelpayouts
```bash
# Verificar token en:
curl "https://api.travelpayouts.com/v1/prices/cheap?origin=MAD&currency=EUR&token=TU_TOKEN"
```

### Test local completo
```bash
npm run dev
# Probar flujo: formulario → resultados → email → guía
```

## Día 3 — Deploy y ajustes

### Deploy a Vercel
```bash
git push origin main
# Vercel detecta Next.js automáticamente
```

### Variables de entorno en Vercel
Dashboard → Settings → Environment Variables → añadir todas las de .env.example

### Verificar dominio en Resend
Añadir registros DNS para que los emails no caigan en spam.

### Checklist pre-lanzamiento
- [ ] Formulario de búsqueda funciona
- [ ] Resultados muestran ≥3 destinos
- [ ] Email gate captura correctamente
- [ ] Guía se genera y envía por email
- [ ] Enlace de afiliado funciona (incluye tu marker)
- [ ] Mobile responsive
- [ ] Errores muestran mensaje amigable

## Escalar después del lanzamiento

### Añadir destinos
Solo crear un nuevo JSON en `/data/destinations/XXX.json` — sin tocar código.

### Optimizar conversión
- A/B test en el texto del email gate
- Añadir imagen del destino en las cards
- Email de seguimiento a los 3 días

### Monetización adicional
- Booking.com affiliate para hoteles (añadir en la guía)
- GetYourGuide para actividades
- TravelInsurance affiliate

## Costes estimados (por mes, 1000 usuarios)

| Servicio | Free tier | Coste estimado |
|----------|-----------|----------------|
| Vercel | 100GB bandwidth | $0 |
| Neon DB | 3GB storage | $0 |
| Resend | 3000 emails/mes | $0 → $20 |
| Anthropic | - | ~$10-20 (1000 guías × $0.01-0.02) |
| Travelpayouts | - | $0 (afiliado, cobras comisión) |
| **Total** | | **$10-40/mes** |
