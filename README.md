# Faiza's Salon — Booking System

A mobile-first booking app for Faiza's Salon (Islamabad, 4 locations).
Replaces Calendly / Mindbody / Acuity at a fraction of the cost.

## Files

- **`index.html`** — public booking page (5-step flow, mobile-first)
- **`admin.html`** — admin dashboard (PIN-locked)
- **`assets/css/style.css`** — brand stylesheet (blush / cream / gold / charcoal)
- **`assets/js/data.js`** — locations, service catalogue, localStorage layer
- **`assets/js/booking.js`** — public booking flow controller
- **`assets/js/admin.js`** — admin dashboard controller
- **`manifest.json`** — PWA manifest (installable on mobile home screen)

## Features

### Public booking page
- Pick a branch (G-10, DHA Phase 2, F-6, Bahria Town Phase 4)
- Browse 7 service categories: Hair, Skin & Facials, Threading & Waxing, Nails, Makeup, Bridal, Spa
- 50+ services with prices in PKR and durations
- 14-day date strip + 30-min time slot picker
- Returning-client autofill by phone number
- Booking confirmation with reference number
- Fully responsive, installable as PWA

### Admin dashboard
- PIN-protected login (default `1234`)
- Live stats: today's bookings, expected revenue, week count, total clients
- 7 tabs: Today · This Week · All Upcoming · Clients · Block Times · Services · Settings
- Filter by branch, search by name/phone
- Cancel appointments
- Block off lunch breaks, days off, private events
- Client directory with full history & lifetime value
- Export all data as JSON for backup
- Change PIN, reset data

## Run locally

Just open `index.html` in any browser — no build step, no server needed.
For PWA install behavior, serve over HTTP:

```powershell
# Python (any version):
python -m http.server 8000

# Node:
npx serve .
```

Then visit `http://localhost:8000`.

## Admin access

- Open `admin.html`
- Default PIN: **`1234`**
- Change it under **Settings → Change admin PIN**

## Data storage

All data lives in the browser's `localStorage`. To migrate to a real backend
later, replace the `get*` / `save*` functions in `assets/js/data.js`.

## Editing services / prices

Open `assets/js/data.js` and edit the `SERVICE_CATALOGUE` array. Each service is:

```js
{ id: "haircut", name: "Haircut", price: 2500, duration: 45 }
```

Prices are PKR, duration is minutes.
