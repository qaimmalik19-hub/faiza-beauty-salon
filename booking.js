// Booking flow controller — public page

(function () {
  const F = window.Faiza;

  // ── State ───────────────────────────────────────────────────────────────
  const state = {
    step: 1,
    locationId: null,
    categoryId: null,
    serviceId: null,
    dateKey: null,
    time: null
  };

  // ── Step navigation ─────────────────────────────────────────────────────
  function goto(step) {
    document.querySelectorAll(".step").forEach(s => s.classList.add("hidden"));
    const el = document.getElementById("step-" + step);
    if (el) el.classList.remove("hidden");

    document.querySelectorAll("#stepper .dot").forEach(d => {
      const n = +d.dataset.step;
      d.classList.toggle("active", n === step);
      d.classList.toggle("done", n < step);
    });
    state.step = step;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-back]").forEach(b => {
    b.addEventListener("click", () => goto(+b.dataset.back));
  });

  // ── Step 1: Locations ───────────────────────────────────────────────────
  function renderLocations() {
    const wrap = document.getElementById("locations");
    wrap.innerHTML = F.LOCATIONS.map(l => `
      <div class="card tap" data-loc="${l.id}">
        <div class="row">
          <div class="col">
            <strong>${l.name}</strong>
            <div class="tiny">${l.address}</div>
            <div class="tiny">${l.hours}</div>
          </div>
          <span class="pill gold">→</span>
        </div>
      </div>
    `).join("");

    wrap.querySelectorAll("[data-loc]").forEach(card => {
      card.addEventListener("click", () => {
        state.locationId = card.dataset.loc;
        renderCategories();
        goto(2);
      });
    });
  }

  // ── Step 2: Categories ──────────────────────────────────────────────────
  function renderCategories() {
    const wrap = document.getElementById("categories");
    wrap.innerHTML = F.SERVICE_CATALOGUE.map(c => `
      <div class="cat-tile" data-cat="${c.id}">
        <div class="icon">${c.icon}</div>
        <div class="name">${c.name}</div>
        <div class="count">${c.services.length} services</div>
      </div>
    `).join("");

    wrap.querySelectorAll("[data-cat]").forEach(t => {
      t.addEventListener("click", () => {
        state.categoryId = t.dataset.cat;
        renderServices();
        goto(3);
      });
    });
  }

  // ── Step 3: Services ────────────────────────────────────────────────────
  function renderServices() {
    const cat = F.SERVICE_CATALOGUE.find(c => c.id === state.categoryId);
    document.getElementById("cat-title").textContent = cat.name;
    const wrap = document.getElementById("services");
    wrap.innerHTML = cat.services.map(s => `
      <div class="card tap" data-svc="${s.id}">
        <div class="row">
          <div class="col">
            <strong>${s.name}</strong>
            <div class="tiny">${F.fmtDuration(s.duration)}</div>
          </div>
          <div class="col" style="align-items:flex-end">
            <span class="pill gold">${F.fmtPKR(s.price)}</span>
          </div>
        </div>
      </div>
    `).join("");

    wrap.querySelectorAll("[data-svc]").forEach(card => {
      card.addEventListener("click", () => {
        state.serviceId = card.dataset.svc;
        state.dateKey = null;
        state.time = null;
        renderDates();
        renderSlots();
        updateDateSummary();
        goto(4);
      });
    });
  }

  // ── Step 4: Dates & slots ───────────────────────────────────────────────
  function renderDates() {
    const wrap = document.getElementById("dates");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const chips = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const key = F.toDateKey(d);
      const label = d.toLocaleDateString("en-PK", { weekday: "short" });
      const day = d.getDate();
      chips.push(`
        <div class="date-chip" data-date="${key}">
          <div class="d">${label}</div>
          <div class="n">${day}</div>
        </div>
      `);
    }
    wrap.innerHTML = chips.join("");

    wrap.querySelectorAll("[data-date]").forEach(chip => {
      chip.addEventListener("click", () => {
        state.dateKey = chip.dataset.date;
        state.time = null;
        wrap.querySelectorAll(".date-chip").forEach(c => c.classList.remove("selected"));
        chip.classList.add("selected");
        renderSlots();
        updateDateSummary();
      });
    });
  }

  function renderSlots() {
    const wrap = document.getElementById("slots");
    if (!state.dateKey) {
      wrap.innerHTML = `<div class="slot empty">Pick a date first.</div>`;
      return;
    }
    const svc = F.findService(state.serviceId);
    const slots = F.getAvailableSlots(state.locationId, state.dateKey, svc.duration);
    if (slots.length === 0) {
      wrap.innerHTML = `<div class="slot empty">No slots available — try another day.</div>`;
      return;
    }
    wrap.innerHTML = slots.map(s => `<div class="slot" data-time="${s}">${F.fmtTime(s)}</div>`).join("");
    wrap.querySelectorAll("[data-time]").forEach(slot => {
      slot.addEventListener("click", () => {
        state.time = slot.dataset.time;
        wrap.querySelectorAll(".slot").forEach(s => s.classList.remove("selected"));
        slot.classList.add("selected");
        renderPreSummary();
        setTimeout(() => goto(5), 250);
      });
    });
  }

  function updateDateSummary() {
    const loc = F.findLocation(state.locationId);
    const svc = F.findService(state.serviceId);
    document.getElementById("dt-summary").innerHTML =
      `${svc.name} · ${F.fmtDuration(svc.duration)} · ${loc.name}`;
  }

  // ── Step 5: Details ─────────────────────────────────────────────────────
  function renderPreSummary() {
    const loc = F.findLocation(state.locationId);
    const svc = F.findService(state.serviceId);
    document.getElementById("pre-summary").innerHTML = `
      <div class="line"><span class="k">Service</span><span class="v">${svc.name}</span></div>
      <div class="line"><span class="k">Branch</span><span class="v">${loc.name}</span></div>
      <div class="line"><span class="k">Date</span><span class="v">${F.fmtDate(state.dateKey)}</span></div>
      <div class="line"><span class="k">Time</span><span class="v">${F.fmtTime(state.time)}</span></div>
      <div class="line"><span class="k">Duration</span><span class="v">${F.fmtDuration(svc.duration)}</span></div>
      <div class="line"><span class="k">Total</span><span class="v total">${F.fmtPKR(svc.price)}</span></div>
    `;
  }

  // Returning client lookup as they type their phone number
  document.getElementById("phone").addEventListener("blur", e => {
    const phone = e.target.value.trim();
    const banner = document.getElementById("returning-banner");
    if (!phone) { banner.classList.add("hidden"); return; }
    const client = F.getClientByPhone(phone);
    if (client && client.appointments.length > 0) {
      document.getElementById("name").value ||= client.name;
      if (client.email) document.getElementById("email").value ||= client.email;
      const last = client.appointments[client.appointments.length - 1];
      const lastSvc = F.findService(last.serviceId);
      document.getElementById("returning-name").textContent = client.name;
      document.getElementById("returning-meta").textContent =
        `Last visit: ${F.fmtDate(last.dateKey)} — ${lastSvc?.name || "service"}.`;
      banner.classList.remove("hidden");
    } else {
      banner.classList.add("hidden");
    }
  });

  // Form submit
  document.getElementById("details-form").addEventListener("submit", e => {
    e.preventDefault();
    const name  = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const notes = document.getElementById("notes").value.trim();

    let ok = true;
    setInvalid("f-name", !name); ok &&= !!name;
    setInvalid("f-phone", !/^[0-9 +\-()]{7,}$/.test(phone)); ok &&= /^[0-9 +\-()]{7,}$/.test(phone);
    setInvalid("f-email", email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email));
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) ok = false;
    if (!ok) return;

    const svc = F.findService(state.serviceId);
    const apt = F.createAppointment({
      name, phone, email, notes,
      locationId: state.locationId,
      serviceId: state.serviceId,
      dateKey: state.dateKey,
      time: state.time,
      duration: svc.duration,
      price: svc.price
    });

    renderFinal(apt);
    goto(6);
  });

  function setInvalid(id, bad) {
    document.getElementById(id).classList.toggle("invalid", !!bad);
  }

  function renderFinal(apt) {
    const loc = F.findLocation(apt.locationId);
    const svc = F.findService(apt.serviceId);
    document.getElementById("apt-id").textContent = apt.id.toUpperCase().replace("APT_", "#");
    document.getElementById("final-summary").innerHTML = `
      <div class="line"><span class="k">Name</span><span class="v">${apt.name}</span></div>
      <div class="line"><span class="k">Service</span><span class="v">${svc.name}</span></div>
      <div class="line"><span class="k">Branch</span><span class="v">${loc.name}</span></div>
      <div class="line"><span class="k">Date</span><span class="v">${F.fmtDate(apt.dateKey)}</span></div>
      <div class="line"><span class="k">Time</span><span class="v">${F.fmtTime(apt.time)}</span></div>
      <div class="line"><span class="k">Branch phone</span><span class="v">${loc.phone}</span></div>
      <div class="line"><span class="k">Total</span><span class="v total">${F.fmtPKR(apt.price)}</span></div>
    `;
  }

  // ── Init ────────────────────────────────────────────────────────────────
  renderLocations();
})();
