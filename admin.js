// Admin dashboard controller

(function () {
  const F = window.Faiza;

  // ── PIN gate ────────────────────────────────────────────────────────────
  const pinScreen = document.getElementById("pin-screen");
  const dash = document.getElementById("dash");
  const pinInput = document.getElementById("pin");
  const pinErr = document.getElementById("pin-err");

  function tryUnlock() {
    if (pinInput.value === F.getAdminPin()) {
      sessionStorage.setItem("faizas.admin.session", "1");
      pinScreen.classList.add("hidden");
      dash.classList.remove("hidden");
      init();
    } else {
      pinErr.style.display = "block";
      pinInput.value = "";
      pinInput.focus();
    }
  }

  if (sessionStorage.getItem("faizas.admin.session") === "1") {
    pinScreen.classList.add("hidden");
    dash.classList.remove("hidden");
    setTimeout(init, 0);
  } else {
    setTimeout(() => pinInput.focus(), 100);
  }

  document.getElementById("pin-go").addEventListener("click", tryUnlock);
  pinInput.addEventListener("keydown", e => {
    if (e.key === "Enter") tryUnlock();
    if (pinInput.value.length === 4) setTimeout(tryUnlock, 100);
  });

  document.getElementById("logout").addEventListener("click", () => {
    sessionStorage.removeItem("faizas.admin.session");
    location.reload();
  });

  // ── Init ────────────────────────────────────────────────────────────────
  function init() {
    populateLocationFilters();
    bindTabs();
    bindBlockForm();
    bindSettings();
    bindClientModal();
    document.getElementById("loc-filter").addEventListener("change", refresh);
    document.getElementById("search").addEventListener("input", refresh);
    refresh();
  }

  function populateLocationFilters() {
    const sel = document.getElementById("loc-filter");
    const bsel = document.getElementById("b-loc");
    F.LOCATIONS.forEach(l => {
      sel.insertAdjacentHTML("beforeend", `<option value="${l.id}">${l.name}</option>`);
      bsel.insertAdjacentHTML("beforeend", `<option value="${l.id}">${l.name}</option>`);
    });
    // Default block date to today
    document.getElementById("b-date").value = F.toDateKey(new Date());
  }

  // ── Tabs ────────────────────────────────────────────────────────────────
  function bindTabs() {
    document.querySelectorAll(".tab").forEach(t => {
      t.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach(x => x.classList.remove("active"));
        t.classList.add("active");
        document.querySelectorAll(".pane").forEach(p => p.classList.add("hidden"));
        document.getElementById("pane-" + t.dataset.pane).classList.remove("hidden");
        // Hide filter bar on non-list panes
        const showFilter = ["today", "week", "all", "clients"].includes(t.dataset.pane);
        document.getElementById("filter-bar").style.display = showFilter ? "" : "none";
        refresh();
      });
    });
  }

  // ── Filtering helpers ───────────────────────────────────────────────────
  function activeFilter() {
    return {
      loc: document.getElementById("loc-filter").value,
      q:   document.getElementById("search").value.trim().toLowerCase()
    };
  }

  function applyFilter(list) {
    const { loc, q } = activeFilter();
    return list.filter(a => {
      if (loc && a.locationId !== loc) return false;
      if (q) {
        const hay = `${a.name} ${a.phone} ${a.email || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function sortByWhen(list) {
    return list.slice().sort((a, b) => {
      const ka = a.dateKey + "T" + a.time;
      const kb = b.dateKey + "T" + b.time;
      return ka.localeCompare(kb);
    });
  }

  // ── Renderers ───────────────────────────────────────────────────────────
  function refresh() {
    renderStats();
    renderToday();
    renderWeek();
    renderAll();
    renderClients();
    renderBlocks();
    renderCatalogue();
  }

  function renderStats() {
    const all = F.getAppointments().filter(a => a.status !== "cancelled");
    const todayKey = F.toDateKey(new Date());
    const today = all.filter(a => a.dateKey === todayKey);

    const weekEnd = new Date(); weekEnd.setDate(weekEnd.getDate() + 7);
    const weekKey = F.toDateKey(weekEnd);
    const week = all.filter(a => a.dateKey >= todayKey && a.dateKey <= weekKey);

    const revenue = today.reduce((s, a) => s + a.price, 0);
    const clients = Object.keys(F.getClients()).length;

    document.getElementById("stats").innerHTML = `
      <div class="stat"><div class="label">Today</div><div class="num">${today.length}</div><div class="sub">appointments</div></div>
      <div class="stat"><div class="label">Revenue today</div><div class="num">${F.fmtPKR(revenue).replace("PKR ", "₨")}</div><div class="sub">expected</div></div>
      <div class="stat"><div class="label">This week</div><div class="num">${week.length}</div><div class="sub">next 7 days</div></div>
      <div class="stat"><div class="label">Clients</div><div class="num">${clients}</div><div class="sub">total</div></div>
    `;
  }

  function apptHTML(a) {
    const loc = F.findLocation(a.locationId);
    const svc = F.findService(a.serviceId);
    const isCancelled = a.status === "cancelled";
    return `
      <div class="appt ${isCancelled ? "cancelled" : ""}">
        <div class="when">
          ${F.fmtTime(a.time)}
          <div class="date">${F.fmtDate(a.dateKey)}</div>
        </div>
        <div class="info">
          <div class="name">${a.name} ${isCancelled ? '<span class="pill red">Cancelled</span>' : ""}</div>
          <div class="meta">${svc?.name || "Service"} · ${F.fmtDuration(a.duration)} · ${F.fmtPKR(a.price)}</div>
          <div class="loc">📍 ${loc?.name || "—"} · ${a.phone}</div>
          ${a.notes ? `<div class="tiny mt-12">📝 ${a.notes}</div>` : ""}
        </div>
        <div class="actions">
          ${isCancelled ? "" : `<button class="btn ghost" data-cancel="${a.id}" style="padding:6px 12px;font-size:12px">Cancel</button>`}
        </div>
      </div>
    `;
  }

  function bindApptActions(container) {
    container.querySelectorAll("[data-cancel]").forEach(b => {
      b.addEventListener("click", () => {
        if (!confirm("Cancel this appointment?")) return;
        F.cancelAppointment(b.dataset.cancel);
        refresh();
      });
    });
  }

  function renderToday() {
    const todayKey = F.toDateKey(new Date());
    const list = applyFilter(F.getAppointments().filter(a => a.dateKey === todayKey));
    const sorted = sortByWhen(list);
    const el = document.getElementById("list-today");
    el.innerHTML = sorted.length
      ? sorted.map(apptHTML).join("")
      : `<div class="empty"><div class="big">○</div>No appointments today.</div>`;
    bindApptActions(el);
  }

  function renderWeek() {
    const todayKey = F.toDateKey(new Date());
    const end = new Date(); end.setDate(end.getDate() + 6);
    const endKey = F.toDateKey(end);
    const list = applyFilter(F.getAppointments().filter(a => a.dateKey >= todayKey && a.dateKey <= endKey));
    const grouped = {};
    list.forEach(a => { (grouped[a.dateKey] ||= []).push(a); });

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(); d.setDate(d.getDate() + i);
      const key = F.toDateKey(d);
      const day = grouped[key] || [];
      days.push(`
        <div class="card">
          <div class="row" style="margin-bottom:10px">
            <strong style="font-family:var(--font-display);font-size:18px">${F.fmtDate(key)}</strong>
            <span class="pill ${day.length ? "gold" : "grey"}">${day.length} booking${day.length === 1 ? "" : "s"}</span>
          </div>
          ${day.length
            ? `<div class="appt-list">${sortByWhen(day).map(apptHTML).join("")}</div>`
            : `<div class="tiny">No bookings.</div>`}
        </div>
      `);
    }
    const el = document.getElementById("list-week");
    el.innerHTML = days.join("");
    bindApptActions(el);
  }

  function renderAll() {
    const todayKey = F.toDateKey(new Date());
    const list = applyFilter(F.getAppointments().filter(a => a.dateKey >= todayKey));
    const sorted = sortByWhen(list);
    const el = document.getElementById("list-all");
    el.innerHTML = sorted.length
      ? sorted.map(apptHTML).join("")
      : `<div class="empty"><div class="big">○</div>No upcoming appointments.</div>`;
    bindApptActions(el);
  }

  // ── Clients ─────────────────────────────────────────────────────────────
  function renderClients() {
    const clients = F.getClients();
    const { q } = activeFilter();
    const items = Object.values(clients)
      .filter(c => !q || `${c.name} ${c.phone} ${c.email || ""}`.toLowerCase().includes(q))
      .sort((a, b) => (b.history.length || 0) - (a.history.length || 0));

    const el = document.getElementById("list-clients");
    if (!items.length) {
      el.innerHTML = `<div class="empty"><div class="big">○</div>No clients yet.</div>`;
      return;
    }
    el.innerHTML = items.map(c => `
      <div class="appt" data-client="${c.phone}" style="cursor:pointer">
        <div class="when" style="font-family:var(--font-display);font-size:22px">
          ${c.history.length}
          <div class="date">visit${c.history.length === 1 ? "" : "s"}</div>
        </div>
        <div class="info">
          <div class="name">${c.name}</div>
          <div class="meta">${c.phone}${c.email ? " · " + c.email : ""}</div>
        </div>
        <div class="actions"><span class="pill gold">View →</span></div>
      </div>
    `).join("");

    el.querySelectorAll("[data-client]").forEach(card => {
      card.addEventListener("click", () => openClientModal(card.dataset.client));
    });
  }

  function bindClientModal() {
    document.getElementById("close-modal").addEventListener("click", () => {
      document.getElementById("client-modal").classList.add("hidden");
    });
  }

  function openClientModal(phone) {
    const c = F.getClientByPhone(phone);
    if (!c) return;
    document.getElementById("client-name").textContent = c.name;
    const history = c.appointments
      .slice()
      .sort((a, b) => (b.dateKey + b.time).localeCompare(a.dateKey + a.time));

    const totalSpend = history.filter(a => a.status !== "cancelled").reduce((s, a) => s + a.price, 0);

    document.getElementById("client-detail").innerHTML = `
      <div class="summary">
        <div class="line"><span class="k">Phone</span><span class="v">${c.phone}</span></div>
        ${c.email ? `<div class="line"><span class="k">Email</span><span class="v">${c.email}</span></div>` : ""}
        <div class="line"><span class="k">Total visits</span><span class="v">${history.length}</span></div>
        <div class="line"><span class="k">Lifetime value</span><span class="v total">${F.fmtPKR(totalSpend)}</span></div>
      </div>
      <h3 class="mt-20">History</h3>
      <div class="appt-list">
        ${history.map(a => {
          const svc = F.findService(a.serviceId);
          const loc = F.findLocation(a.locationId);
          return `
            <div class="card">
              <div class="row">
                <div>
                  <strong>${svc?.name || "Service"}</strong>
                  <div class="tiny">${F.fmtDate(a.dateKey)} · ${F.fmtTime(a.time)} · ${loc?.name || ""}</div>
                </div>
                <span class="pill ${a.status === "cancelled" ? "red" : "green"}">${a.status === "cancelled" ? "Cancelled" : F.fmtPKR(a.price)}</span>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
    document.getElementById("client-modal").classList.remove("hidden");
  }

  // ── Block times ─────────────────────────────────────────────────────────
  function bindBlockForm() {
    document.getElementById("add-block").addEventListener("click", () => {
      const block = {
        id: "blk_" + Date.now().toString(36),
        locationId: document.getElementById("b-loc").value,
        dateKey: document.getElementById("b-date").value,
        start: document.getElementById("b-start").value,
        end: document.getElementById("b-end").value,
        reason: document.getElementById("b-reason").value.trim()
      };
      if (!block.locationId || !block.dateKey || !block.start || !block.end) {
        alert("Please fill in branch, date, and time range.");
        return;
      }
      if (F.parseTime(block.end) <= F.parseTime(block.start)) {
        alert("End time must be after start time.");
        return;
      }
      const list = F.getBlocks();
      list.push(block);
      F.saveBlocks(list);
      document.getElementById("b-reason").value = "";
      refresh();
    });
  }

  function renderBlocks() {
    const list = F.getBlocks().slice().sort((a, b) => (a.dateKey + a.start).localeCompare(b.dateKey + b.start));
    const el = document.getElementById("list-blocks");
    if (!list.length) {
      el.innerHTML = `<div class="empty"><div class="big">○</div>No blocked times.</div>`;
      return;
    }
    el.innerHTML = list.map(b => {
      const loc = F.findLocation(b.locationId);
      return `
        <div class="appt">
          <div class="when">
            ${F.fmtTime(b.start)}
            <div class="date">${F.fmtDate(b.dateKey)}</div>
          </div>
          <div class="info">
            <div class="name">${b.reason || "Blocked"} <span class="pill grey">${F.fmtTime(b.start)} – ${F.fmtTime(b.end)}</span></div>
            <div class="loc">📍 ${loc?.name || "—"}</div>
          </div>
          <div class="actions">
            <button class="btn ghost" data-del-block="${b.id}" style="padding:6px 12px;font-size:12px">Remove</button>
          </div>
        </div>
      `;
    }).join("");

    el.querySelectorAll("[data-del-block]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.delBlock;
        F.saveBlocks(F.getBlocks().filter(x => x.id !== id));
        refresh();
      });
    });
  }

  // ── Service catalogue (read-only display) ───────────────────────────────
  function renderCatalogue() {
    const el = document.getElementById("svc-catalogue");
    el.innerHTML = F.SERVICE_CATALOGUE.map(c => `
      <div class="card">
        <h3>${c.icon} ${c.name}</h3>
        ${c.services.map(s => `
          <div class="row" style="padding:8px 0;border-bottom:1px dashed var(--line)">
            <div>
              <strong>${s.name}</strong>
              <div class="tiny">${F.fmtDuration(s.duration)}</div>
            </div>
            <span class="pill gold">${F.fmtPKR(s.price)}</span>
          </div>
        `).join("")}
      </div>
    `).join("");
  }

  // ── Settings ────────────────────────────────────────────────────────────
  function bindSettings() {
    document.getElementById("save-pin").addEventListener("click", () => {
      const pin = document.getElementById("new-pin").value;
      if (!/^\d{4}$/.test(pin)) { alert("PIN must be exactly 4 digits."); return; }
      F.setAdminPin(pin);
      document.getElementById("new-pin").value = "";
      alert("PIN updated.");
    });

    document.getElementById("export").addEventListener("click", () => {
      const data = {
        exportedAt: new Date().toISOString(),
        appointments: F.getAppointments(),
        blocks: F.getBlocks(),
        clients: F.getClients()
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `faizas-backup-${F.toDateKey(new Date())}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById("reset").addEventListener("click", () => {
      if (!confirm("This will delete ALL appointments, blocks and clients. Continue?")) return;
      if (!confirm("Are you absolutely sure? This cannot be undone.")) return;
      F.saveAppointments([]);
      F.saveBlocks([]);
      F.saveClients({});
      refresh();
      alert("All data cleared.");
    });
  }
})();
