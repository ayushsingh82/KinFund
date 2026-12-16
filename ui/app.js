// Kinfund UI: plain DOM, hash routes, polls the backend every few seconds.
const view = document.getElementById("view");
const state = { list: [], rates: {}, health: {}, tab: "live", token: "CKB" };

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const usd = (n) => "$" + Number(n ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
const num = (n) => Number(n ?? 0).toLocaleString("en-US", { maximumFractionDigits: 8 });
const clock = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`);
const isLive = (c) => !["released", "refunded"].includes(c.state);
const STATE = { open: "Collecting", releasing: "Sending", refunding: "Refunding", released: "Sent", refunded: "Refunded" };
const STATUS = { Open: "Waiting for payment", Received: "Held", Paid: "Sent", Cancelled: "Refunded", Expired: "Expired" };
const WHO = { family: "Family node", "relative-a": "Relative A", "relative-b": "Relative B" };

// Keys live only in this browser.
const saved = (k) => localStorage.getItem("kinfund." + k) ?? "";
const remember = (k, v) => localStorage.setItem("kinfund." + k, v);

async function api(path, body, headers = {}) {
  const res = await fetch("/api" + path, body === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error ?? `request failed (${res.status})`);
  return out;
}

let toastTimer;
function toast(message, bad = false) {
  const t = document.getElementById("toast");
  t.textContent = message;
  t.className = "toast show" + (bad ? " bad" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = "toast"), 4000);
}

// Only touches the DOM when the markup changed, so polling never flickers or drops focus.
const painted = new WeakMap();
function paint(id, html) {
  const el = document.getElementById(id);
  if (el && painted.get(el) !== html) {
    painted.set(el, html);
    el.innerHTML = html;
  }
}

const chip = (token) => `<span class="coin ${esc(token)}">${esc(token[0])}</span>`;

// One segment per token, sized by its share of the goal.
function mix(c) {
  const parts = Object.entries(c.byToken ?? {}).map(([t, amount]) => [t, amount * (state.rates[t]?.usd ?? 0)]);
  const held = parts.reduce((s, [, v]) => s + v, 0);
  const full = Math.max(c.goalUsd, held);
  const bars = c.state === "refunded" ? "" : parts.map(([t, v]) => `<i class="${esc(t)}" style="width:${(v / full) * 100}%" title="${esc(t)} ${usd(v)}"></i>`).join("");
  return `<div class="mix" role="img" aria-label="${c.progressPercent}% of the goal">${bars}</div>`;
}

const potRow = (c) => `
  <a class="row" href="#/pot/${esc(c.id)}">
    <span class="badge ${esc(c.state)}">${esc(c.title.trim()[0].toUpperCase())}</span>
    <span class="grow"><b>${esc(c.title)}</b><small>${c.beneficiary ? "For " + esc(c.beneficiary) : "Family pot"}</small></span>
    <span class="bar">${mix(c)}<small>${isLive(c) ? (c.secondsLeft ? clock(c.secondsLeft) + " left" : STATE[c.state]) : STATE[c.state]}</small></span>
    <span class="amount"><b>${usd(c.raisedUsd)}</b><small>of ${usd(c.goalUsd)}</small></span>
  </a>`;

/* ---------- overview ---------- */

function homeShell() {
  view.innerHTML = `
    <header class="top"><div><h1>Everyone brings something.</h1><p>Relatives chip in with any token. The money moves only if the whole goal is met.</p></div><a class="btn" href="#/new">Start a pot</a></header>
    <section class="hero-grid"><div id="feature"></div><div id="ready"></div></section>
    <section class="tiles" id="tiles"></section>
    <section class="panel">
      <div class="panel-head"><h2>Pots</h2><div class="tabs"><button data-tab="live">Live</button><button data-tab="closed">Closed</button></div></div>
      <div id="rows"></div>
    </section>`;
  view.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { state.tab = b.dataset.tab; homePaint(); }));
}

function homePaint() {
  const live = state.list.filter(isLive);
  const closed = state.list.filter((c) => !isLive(c)).sort((a, b) => b.createdAt - a.createdAt);
  const top = [...live].sort((a, b) => a.deadline - b.deadline)[0];
  paint("feature", top
    ? `<a class="hero" href="#/pot/${esc(top.id)}">
         <span class="kicker"><span class="dot"></span>Closing soonest · ${clock(top.secondsLeft)}</span>
         <strong>${usd(top.raisedUsd)}<em> of ${usd(top.goalUsd)}</em></strong>
         <span>${esc(top.title)}</span>
         ${mix(top)}
       </a>`
    : `<div class="hero">
         <span class="kicker">No pot is open</span>
         <strong>${usd(0)}</strong>
         <span>Start one for a school fee, a medical bill or a repair back home.</span>
         <a class="btn light" href="#/new">Start a pot</a>
       </div>`);

  const senders = Object.entries(state.health).filter(([n]) => n !== "family");
  paint("ready", `<div class="side"><span class="kicker">Ready to send</span>${senders.map(([n, h]) => `
    <div class="who"><b>${esc(WHO[n] ?? n)}</b>
      <span>${h.up ? h.channels.filter((c) => c.ready).map((c) => `<span class="pill">${chip(c.token)}${num(c.canSend)} ${esc(c.token)}</span>`).join("") || "No ready channel" : "Offline"}</span>
    </div>`).join("") || "<p>Waiting for the nodes…</p>"}</div>`);

  const held = live.reduce((s, c) => s + c.raisedUsd, 0);
  const sent = closed.filter((c) => c.state === "released");
  const tiles = [
    ["apricot", "Open pots", live.length, "collecting right now"],
    ["sage", "Held, not yet moved", usd(held), "released only at 100%"],
    ["lilac", "Sent home", usd(sent.reduce((s, c) => s + c.raisedUsd, 0)), `${sent.length} pot${sent.length === 1 ? "" : "s"} reached the goal`],
    ["sky", "Refunded pots", closed.length - sent.length, "nothing was taken"],
  ];
  paint("tiles", tiles.map(([tone, label, value, note]) => `<div class="tile ${tone}"><span>${label}</span><strong>${value}</strong><small>${note}</small></div>`).join(""));

  const rows = state.tab === "live" ? live : closed;
  view.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === state.tab));
  paint("rows", rows.map(potRow).join("") || `<p class="empty">${state.tab === "live" ? "Nothing is collecting. Start a pot to see it here." : "No closed pots yet."}</p>`);
}

/* ---------- new pot ---------- */

function newShell() {
  view.innerHTML = `
    <header class="top"><div><h1>Start a pot</h1><p>All or nothing: if the goal is not met in time, every payment goes back.</p></div></header>
    <section class="split">
      <form class="panel" id="create">
        <label>What is it for?<input name="title" maxlength="100" required placeholder="Asha's school fee"></label>
        <label>Who receives it?<input name="beneficiary" maxlength="100" placeholder="Mum, in Pune"></label>
        <label>A note for the family<textarea name="description" maxlength="500" rows="3" placeholder="Term starts Monday"></textarea></label>
        <div class="two">
          <label>Goal in US dollars<input name="goalUsd" type="number" min="0.0001" step="any" required value="1"></label>
          <label>Open for (minutes)<input name="minutes" type="number" min="1" max="120" required value="60"></label>
        </div>
        <button class="btn">Open the pot</button>
      </form>
      <div class="ticket" id="preview"></div>
    </section>`;
  const form = document.getElementById("create");
  const preview = () => {
    const f = Object.fromEntries(new FormData(form));
    paint("preview", `<span class="kicker">Preview</span><h2>${esc(f.title || "Your pot")}</h2><p>${esc(f.beneficiary ? "For " + f.beneficiary : "Family pot")}</p>
      <strong>${usd(f.goalUsd)}</strong><p>closes ${esc(f.minutes || 0)} minutes after you open it</p><div class="mix"></div>
      <ul><li>Goal met: every held payment is released.</li><li>Goal missed: every held payment is returned.</li></ul>`);
  };
  form.oninput = preview;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    try {
      const c = await api("/campaigns", { title: f.title, beneficiary: f.beneficiary || undefined, description: f.description || undefined, goalUsd: Number(f.goalUsd), minutes: Number(f.minutes) });
      remember("organiser." + c.id, c.organiserKey);
      toast("Pot opened. The organiser key is saved in this browser.");
      location.hash = "#/pot/" + c.id;
    } catch (err) {
      toast(err.message, true);
    }
  };
  preview();
}

/* ---------- one pot ---------- */

function potShell(id) {
  view.innerHTML = `
    <a class="back" href="#/">← All pots</a>
    <div id="pot-head"><p class="empty">Loading…</p></div>
    <section class="split">
      <div>
        <div class="panel"><div class="panel-head"><h2>Who chipped in</h2><span id="count"></span></div><div id="pledges"></div></div>
      </div>
      <div>
        <form class="panel" id="pledge">
          <h2>Chip in</h2>
          <label>Your name<input name="name" maxlength="100" required></label>
          <div class="choices" id="choices"></div>
          <label>Amount<input name="amount" type="number" min="0.00000001" step="any" required></label>
          <small id="worth"></small>
          <button class="btn">Get my invoice</button>
        </form>
        <details class="panel"><summary>Demo key</summary><p>Needed only for “Pay from demo node”. Paste the contents of <code>backend/.demo-key</code>.</p><input id="demo-key" type="password" autocomplete="off" value="${esc(saved("demoKey"))}"></details>
      </div>
    </section>`;
  const form = document.getElementById("pledge");
  const worth = () => {
    const rate = state.rates[state.token];
    paint("worth", rate ? `${usd(Number(form.amount.value) * rate.usd)} at a demo rate · max ${num(rate.maxPledge)} ${esc(state.token)}` : "");
  };
  const choices = () => {
    paint("choices", Object.keys(state.rates).map((t) => `<button type="button" data-token="${esc(t)}" class="${t === state.token ? "on" : ""}">${chip(t)}${esc(t)}</button>`).join(""));
    worth();
  };
  document.getElementById("choices").onclick = (e) => {
    const b = e.target.closest("[data-token]");
    if (b) { state.token = b.dataset.token; choices(); }
  };
  form.amount.oninput = worth;
  document.getElementById("demo-key").oninput = (e) => remember("demoKey", e.target.value.trim());
  form.onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api(`/campaigns/${id}/pledges`, { name: form.name.value, token: state.token, amount: Number(form.amount.value) });
      form.reset();
      worth();
      toast("Invoice made. Pay it from your Fiber wallet.");
      await refresh();
    } catch (err) {
      toast(err.message, true);
    }
  };
  view.onclick = async (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const { act, pid, node } = b.dataset;
    try {
      if (act === "copy") {
        await navigator.clipboard.writeText(b.dataset.invoice);
        return toast("Invoice copied.");
      }
      b.disabled = true;
      if (act === "pay") {
        await api(`/campaigns/${id}/pledges/${pid}/pay`, { node }, { "x-demo-key": saved("demoKey") });
        toast("Payment sent. It is held until the goal is met.");
      }
      if (act === "cancel") {
        if (!confirm("Close this pot and refund every held payment?")) return (b.disabled = false);
        await api(`/campaigns/${id}/cancel`, { organiserKey: saved("organiser." + id) });
        toast("Pot closed and refunded.");
      }
      await refresh();
    } catch (err) {
      b.disabled = false;
      toast(err.message, true);
    }
  };
  state.choices = choices;
  choices();
}

function potPaint(c) {
  const open = c.state === "open";
  paint("pot-head", `
    <div class="hero wide">
      <span class="kicker"><span class="dot"></span>${STATE[c.state]}${open ? " · " + clock(c.secondsLeft) + " left" : ""}</span>
      <h1>${esc(c.title)}</h1>
      <span>${c.beneficiary ? "For " + esc(c.beneficiary) : "Family pot"}${c.description ? " · " + esc(c.description) : ""}</span>
      <strong>${usd(c.raisedUsd)}<em> of ${usd(c.goalUsd)} · ${c.progressPercent}%</em></strong>
      ${mix(c)}
      <div class="legend">${Object.entries(c.byToken).map(([t, a]) => `<span class="pill">${chip(t)}${num(a)} ${esc(t)}</span>`).join("")}</div>
      ${open && saved("organiser." + c.id) ? `<button class="btn ghost" data-act="cancel">Close and refund</button>` : ""}
    </div>`);
  paint("count", `${c.pledges.length} pledge${c.pledges.length === 1 ? "" : "s"}`);
  paint("pledges", c.pledges.map((p) => `
    <div class="row pledge">
      ${chip(p.token)}
      <span class="grow"><b>${esc(p.name)}</b><small>${num(p.amount)} ${esc(p.token)} · ${usd(p.usd)}</small></span>
      <span class="status ${esc(p.status)}">${STATUS[p.status] ?? esc(p.status)}</span>
      ${open && p.status === "Open" ? `<span class="actions">
        <button class="mini" data-act="copy" data-invoice="${esc(p.invoice)}">Copy invoice</button>
        ${["relative-a", "relative-b"].map((n) => `<button class="mini" data-act="pay" data-pid="${esc(p.id)}" data-node="${n}">Pay from ${WHO[n]}</button>`).join("")}
      </span>` : ""}
    </div>`).join("") || `<p class="empty">No one yet. Add the first pledge.</p>`);
  document.getElementById("pledge").hidden = !open;
}

/* ---------- channels ---------- */

function channelsShell() {
  view.innerHTML = `
    <header class="top"><div><h1>Channels</h1><p>What each Fiber node can send and receive right now.</p></div></header>
    <section class="cards" id="nodes"></section>`;
}

function channelsPaint() {
  paint("nodes", Object.entries(state.health).map(([n, h]) => `
    <div class="panel"><div class="panel-head"><h2>${esc(WHO[n] ?? n)}</h2><span class="status ${h.up ? "Paid" : "Expired"}">${h.up ? "Online" : "Offline"}</span></div>
      ${(h.channels ?? []).map((c) => `<div class="row">${chip(c.token)}<span class="grow"><b>${esc(c.token)}</b><small>${c.ready ? "Ready" : "Not ready"}</small></span>
        <span class="amount"><b>${num(c.canSend)}</b><small>can send</small></span><span class="amount"><b>${num(c.canReceive)}</b><small>can receive</small></span></div>`).join("") || `<p class="empty">No channels.</p>`}
    </div>`).join("") || `<p class="empty">Waiting for the nodes…</p>`);
}

/* ---------- routing and polling ---------- */

let route;
function go() {
  const [, page = "", id] = location.hash.split("/");
  route = { page: page || "home", id };
  view.onclick = null;
  document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("on", a.dataset.nav === route.page));
  if (route.page === "new") newShell();
  else if (route.page === "pot") potShell(id);
  else if (route.page === "channels") channelsShell();
  else homeShell();
  window.scrollTo(0, 0);
  refresh();
}

async function refresh() {
  const at = route;
  try {
    const [list, health] = await Promise.all([api("/campaigns"), api("/health")]);
    if (!Object.keys(state.rates).length) state.rates = (await api("/rates")).tokens;
    Object.assign(state, { list, health });
    const nodes = Object.values(health);
    const up = nodes.filter((n) => n.up).length;
    document.getElementById("net-text").textContent = `${up} of ${nodes.length} nodes online`;
    document.getElementById("net-dot").className = "dot" + (up === nodes.length ? "" : " warn");
    if (at.page === "pot") {
      const c = await api("/campaigns/" + encodeURIComponent(at.id));
      if (at !== route) return;
      state.choices();
      potPaint(c);
    } else if (at !== route) return;
    else if (at.page === "home") homePaint();
    else if (at.page === "channels") channelsPaint();
  } catch (err) {
    document.getElementById("net-text").textContent = "Backend not reachable";
    document.getElementById("net-dot").className = "dot warn";
    if (at === route && at.page === "pot") paint("pot-head", `<p class="empty">${esc(err.message)}</p>`);
  }
}

window.onhashchange = go;
setInterval(() => !document.hidden && refresh(), 4000);
go();
