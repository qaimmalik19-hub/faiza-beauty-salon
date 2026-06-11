// Faiza's Salon — data layer (locations, services, storage)
// All persistence is in localStorage. Single-tenant, browser-only.

const SALON = {
  name: "Faiza's Salon",
  tagline: "A House of Perfection",
  founded: 2000,
  instagram: "@faizas.salon",
  email: "info@faizas.com"
};

const LOCATIONS = [
  {
    id: "g10",
    name: "G-10 Markaz (Flagship)",
    address: "8-11 AAA Plaza, Bela Road, G-10 Markaz, Islamabad",
    phone: "051-2353572",
    hours: "Mon–Sun 10:30 AM – 8:30 PM",
    open: "10:30",
    close: "20:30"
  },
  {
    id: "dha2",
    name: "DHA Phase 2",
    address: "Plaza 30, 30 Jinnah Boulevard, Sector E, DHA Phase II, Islamabad",
    phone: "051-2311554",
    hours: "Mon–Sun 10:30 AM – 8:30 PM",
    open: "10:30",
    close: "20:30"
  },
  {
    id: "f6",
    name: "F-6 Super Market",
    address: "First Floor, Plot 19, Agha Khan Road, Super Market, F-6 Markaz, Islamabad",
    phone: "051-2726762",
    hours: "Mon–Sun 10:30 AM – 8:30 PM",
    open: "10:30",
    close: "20:30"
  },
  {
    id: "bahria4",
    name: "Bahria Town Phase 4",
    address: "Plaza 26, Civic Centre, Phase 4, Bahria Town (near KFC)",
    phone: "051-5731778",
    hours: "Mon–Sun 10:30 AM – 8:30 PM",
    open: "10:30",
    close: "20:30"
  }
];

// Service catalogue. Prices in PKR, duration in minutes.
const SERVICE_CATALOGUE = [
  {
    id: "hair",
    name: "Hair",
    icon: "✂",
    services: [
      { id: "haircut",       name: "Haircut",                price: 2500,  duration: 45 },
      { id: "blowdry",       name: "Blow Dry",               price: 2000,  duration: 45 },
      { id: "hair-color",    name: "Hair Color (full)",      price: 8500,  duration: 120 },
      { id: "balayage",      name: "Balayage",               price: 18000, duration: 180 },
      { id: "highlights",    name: "Highlights",             price: 12000, duration: 150 },
      { id: "glossing",      name: "Hair Glossing",          price: 6500,  duration: 75 },
      { id: "keratin",       name: "Keratin Treatment",      price: 22000, duration: 180 },
      { id: "hair-botox",    name: "Hair Botox",             price: 18000, duration: 150 },
      { id: "rebonding",     name: "Rebonding / Straightening", price: 25000, duration: 240 },
      { id: "extensions",    name: "Hair Extensions",        price: 35000, duration: 180 },
      { id: "updo",          name: "Updo / Hairstyle",       price: 5500,  duration: 60 }
    ]
  },
  {
    id: "skin",
    name: "Skin & Facials",
    icon: "✦",
    services: [
      { id: "hydrafacial",   name: "HydraFacial",            price: 12000, duration: 75 },
      { id: "vino",          name: "Red Wine / Vino Facial", price: 7500,  duration: 60 },
      { id: "glow",          name: "Glow Facial",            price: 6000,  duration: 60 },
      { id: "cleansing",     name: "Cleansing",              price: 3500,  duration: 45 },
      { id: "face-polish",   name: "Face Polishing",         price: 4500,  duration: 45 },
      { id: "body-polish",   name: "Body Polishing",         price: 9500,  duration: 90 }
    ]
  },
  {
    id: "threading",
    name: "Threading & Waxing",
    icon: "❀",
    services: [
      { id: "eyebrows",      name: "Eyebrow Threading",      price: 500,   duration: 15 },
      { id: "upperlip",      name: "Upper Lip",              price: 300,   duration: 10 },
      { id: "full-face",     name: "Full Face Threading",    price: 1500,  duration: 30 },
      { id: "full-arms",     name: "Full Arms Wax",          price: 2000,  duration: 30 },
      { id: "full-legs",     name: "Full Legs Wax",          price: 3000,  duration: 45 },
      { id: "full-body",     name: "Full Body Wax",          price: 8500,  duration: 120 }
    ]
  },
  {
    id: "nails",
    name: "Nails",
    icon: "✿",
    services: [
      { id: "manicure",      name: "Manicure",               price: 2500,  duration: 45 },
      { id: "pedicure",      name: "Pedicure",               price: 3000,  duration: 60 },
      { id: "gel-nails",     name: "Gel Nails",              price: 5500,  duration: 75 },
      { id: "acrylic",       name: "Acrylic Extensions",     price: 8500,  duration: 90 },
      { id: "nail-art",      name: "Nail Art",               price: 4500,  duration: 60 }
    ]
  },
  {
    id: "makeup",
    name: "Makeup",
    icon: "♛",
    services: [
      { id: "party",         name: "Party Makeup",           price: 10000, duration: 75 },
      { id: "signature",     name: "Signature Makeup",       price: 18000, duration: 90 },
      { id: "engagement",    name: "Engagement Makeup",      price: 22000, duration: 90 },
      { id: "nikah",         name: "Nikah Makeup",           price: 28000, duration: 105 },
      { id: "mehndi",        name: "Mehndi Makeup",          price: 25000, duration: 90 },
      { id: "model",         name: "Model / Shoot Makeup",   price: 15000, duration: 75 },
      { id: "lash-ext",      name: "Lash Extensions",        price: 6500,  duration: 60 }
    ]
  },
  {
    id: "bridal",
    name: "Bridal",
    icon: "♥",
    services: [
      { id: "bridal-sig",    name: "Bridal — Signature (Barat)", price: 45000, duration: 180 },
      { id: "bridal-faiza",  name: "Bridal — Makeup by Faiza",   price: 68250, duration: 210 },
      { id: "walima",        name: "Walima Makeup",              price: 35000, duration: 150 },
      { id: "bridal-pkg",    name: "Bridal Package (Mehndi + Barat + Walima)", price: 120000, duration: 240 }
    ]
  },
  {
    id: "spa",
    name: "Spa",
    icon: "❁",
    services: [
      { id: "head-massage",  name: "Head Massage",           price: 2500,  duration: 30 },
      { id: "body-massage",  name: "Full Body Massage",      price: 7500,  duration: 60 },
      { id: "hot-oil",       name: "Hot Oil Treatment",      price: 3500,  duration: 45 }
    ]
  }
];

// ── Storage layer ─────────────────────────────────────────────────────────────

const STORE = {
  APPTS:   "faizas.appointments.v1",
  BLOCKS:  "faizas.blocks.v1",
  CLIENTS: "faizas.clients.v1",
  ADMIN_PIN: "faizas.admin.pin.v1"
};

function _read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function _write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

function getAppointments() { return _read(STORE.APPTS, []); }
function saveAppointments(list) { _write(STORE.APPTS, list); }

function getBlocks() { return _read(STORE.BLOCKS, []); }
function saveBlocks(list) { _write(STORE.BLOCKS, list); }

function getClients() { return _read(STORE.CLIENTS, {}); }
function saveClients(map) { _write(STORE.CLIENTS, map); }

function getAdminPin() { return localStorage.getItem(STORE.ADMIN_PIN) || "1234"; }
function setAdminPin(pin) { localStorage.setItem(STORE.ADMIN_PIN, pin); }

// ── Helpers ───────────────────────────────────────────────────────────────────

function findService(serviceId) {
  for (const cat of SERVICE_CATALOGUE) {
    const s = cat.services.find(x => x.id === serviceId);
    if (s) return { ...s, category: cat.name };
  }
  return null;
}

function findLocation(locationId) {
  return LOCATIONS.find(l => l.id === locationId);
}

function fmtPKR(n) {
  return "PKR " + n.toLocaleString("en-PK");
}

function fmtDuration(min) {
  if (min < 60) return min + " min";
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

function fmtDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-PK", { weekday: "short", month: "short", day: "numeric" });
}

function fmtTime(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  const ap = h >= 12 ? "PM" : "AM";
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, "0")} ${ap}`;
}

function toDateKey(date) {
  // Local YYYY-MM-DD
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseTime(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
function formatTime(mins) {
  const h = Math.floor(mins / 60), m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Generate 30-minute time slots for a given location & date, excluding
// already-booked slots and admin-blocked ranges.
function getAvailableSlots(locationId, dateKey, durationMin) {
  const loc = findLocation(locationId);
  if (!loc) return [];

  const start = parseTime(loc.open);
  const end   = parseTime(loc.close);
  const step  = 30;

  const appts  = getAppointments().filter(a => a.locationId === locationId && a.dateKey === dateKey && a.status !== "cancelled");
  const blocks = getBlocks().filter(b => b.locationId === locationId && b.dateKey === dateKey);

  const busy = [
    ...appts.map(a => ({ s: parseTime(a.time), e: parseTime(a.time) + a.duration })),
    ...blocks.map(b => ({ s: parseTime(b.start), e: parseTime(b.end) }))
  ];

  // If booking for today, hide slots earlier than now + 15min buffer
  const now = new Date();
  const todayKey = toDateKey(now);
  const minStart = (dateKey === todayKey)
    ? (now.getHours() * 60 + now.getMinutes() + 15)
    : 0;

  const slots = [];
  for (let t = start; t + durationMin <= end; t += step) {
    if (t < minStart) continue;
    const slotEnd = t + durationMin;
    const overlaps = busy.some(b => t < b.e && slotEnd > b.s);
    if (!overlaps) slots.push(formatTime(t));
  }
  return slots;
}

function createAppointment(payload) {
  const list = getAppointments();
  const id = "apt_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const appt = {
    id,
    createdAt: new Date().toISOString(),
    status: "confirmed",
    ...payload
  };
  list.push(appt);
  saveAppointments(list);

  // Update client history (keyed by phone — most reliable identifier in PK)
  const clients = getClients();
  const key = payload.phone.trim();
  if (!clients[key]) {
    clients[key] = { name: payload.name, phone: payload.phone, email: payload.email, history: [] };
  }
  clients[key].name = payload.name;
  clients[key].email = payload.email;
  clients[key].history.push(id);
  saveClients(clients);

  return appt;
}

function cancelAppointment(id) {
  const list = getAppointments();
  const i = list.findIndex(a => a.id === id);
  if (i >= 0) { list[i].status = "cancelled"; saveAppointments(list); }
}

function getClientByPhone(phone) {
  const clients = getClients();
  const c = clients[phone.trim()];
  if (!c) return null;
  const appts = getAppointments().filter(a => c.history.includes(a.id));
  return { ...c, appointments: appts };
}

// Expose to window for non-module scripts
window.Faiza = {
  SALON, LOCATIONS, SERVICE_CATALOGUE,
  getAppointments, saveAppointments,
  getBlocks, saveBlocks,
  getClients, saveClients,
  getAdminPin, setAdminPin,
  findService, findLocation,
  fmtPKR, fmtDuration, fmtDate, fmtTime,
  toDateKey, parseTime, formatTime,
  getAvailableSlots, createAppointment, cancelAppointment, getClientByPhone
};
