/* SiriPay web app - core: state, router, overlays, helpers */
const KEY = "siripay-demo-v3";
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) } catch (e) { S = null }
if (!S || S.v !== 3) S = SEED();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) {} }

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const inr = (n, d = 0) => "₹" + Number(n).toLocaleString("en-IN", {minimumFractionDigits: d, maximumFractionDigits: d});
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const fmtPhone = p => p ? `+91 ${p.slice(0,5)} ${p.slice(5)}` : "";
const initials = n => (n || "").split(/\s+/).filter(Boolean).slice(0,2).map(w => w[0].toUpperCase()).join("");
const priceAfter = (v, off) => Math.round(v * (1 - off / 100));
const rid = (p = "SP") => p + Date.now().toString().slice(-10);
const nowTime = () => new Date().toLocaleTimeString("en-IN", {hour:"numeric", minute:"2-digit"}).toUpperCase();

/* ---------- small UI builders ---------- */
const sb = (light) => `<div class="statusbar ${light ? "light" : ""}"><span>9:41</span><span class="sb-r"><svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor"/><rect x="24" y="4" width="1.6" height="4" rx=".8" fill="currentColor" opacity=".5"/></svg></span></div>`;
function hdr(title, o = {}) {
  const back = o.back === false ? "" : `<button class="ibtn ${o.light ? "glass" : ""}" onclick="back()" aria-label="Back">${ic("chevL", 20)}</button>`;
  const right = o.right ?? `<span class="spacer"></span>`;
  return `<div class="hdr ${o.left ? "left" : ""}">${back}<h2>${title}${o.sub ? `<span class="sub">${o.sub}</span>` : ""}</h2>${right}</div>`;
}
const cartBtn = () => `<button class="ibtn" onclick="go('cart')" aria-label="Cart">${ic("bag", 20)}${cartCount() ? `<span class="badge" id="cartBadge">${cartCount()}</span>` : ""}</button>`;
const cartCount = () => S.cart.reduce((a, c) => a + c.q, 0);
const cardImg = (id, cls = "") => `<div class="gc ${cls}"><img src="${IMG.c(id)}" alt="${esc(brand(id)?.name || id)}" loading="lazy"></div>`;
const photo = (k, style = "", inner = "", cls = "") => `<div class="ph ${cls}" style="background-image:url(${IMG.p(k)});${style}">${inner}</div>`;
const coinIc = (s = 24) => `<span class="coin" style="width:${s}px;height:${s}px">24K</span>`;
const toggle = (on, onclick) => `<div class="tg ${on ? "on" : ""}" role="switch" aria-checked="${!!on}" onclick="${onclick}"></div>`;
function statusPill(st) {
  const cls = {Refunded:"red", Cancelled:"red", Failed:"red", Upcoming:"amb", Pending:"amb"}[st] || "";
  return `<span class="pill ${cls}">${st}</span>`;
}
function segBind(el, onChange) {
  const btns = $$("button", el), th = $(".thumb", el);
  const place = b => { th.style.left = b.offsetLeft + "px"; th.style.width = b.offsetWidth + "px" };
  requestAnimationFrame(() => place(btns.find(b => b.classList.contains("on")) || btns[0]));
  btns.forEach((b, i) => b.onclick = () => { btns.forEach(x => x.classList.remove("on")); b.classList.add("on"); place(b); onChange && onChange(i, b.dataset.v) });
}
const seg = (items, on = 0) => `<div class="seg"><span class="thumb"></span>${items.map((t, i) => `<button class="${i === on ? "on" : ""}" data-v="${t}">${t}</button>`).join("")}</div>`;

/* ---------- router ---------- */
const R = {};          // route table
let stack = [];        // [{name, params, el}]
let busy = false;
const TABS = ["home", "gifthome", "orders", "profile"];

function build(name, params) {
  const r = R[name];
  if (!r) { console.warn("no route", name); return null }
  const v = r(params || {});
  const el = document.createElement("section");
  el.className = "screen" + (v.dark ? " dark" : "") + (v.cls ? " " + v.cls : "");
  el.innerHTML = v.html + (v.nav ? navBar(v.nav) : "");
  el._mount = v.mount;
  return el;
}
function mount(entry) { if (entry.el._mount) entry.el._mount(entry.el, entry.params || {}) }
function animate(el, cls) { return new Promise(res => { el.classList.add(cls); const done = () => { el.classList.remove(cls); res() }; el.addEventListener("animationend", done, {once: true}); setTimeout(done, 600) }) }

async function go(name, params = {}, opt = {}) {
  if (busy) return; busy = true;
  closeAllOverlays();
  const app = $("#app");
  const el = build(name, params); if (!el) { busy = false; return }
  const entry = {name, params, el};
  const prev = stack[stack.length - 1];
  app.appendChild(el); mount(entry);
  const anim = opt.anim || (opt.replace ? "fade" : "push");
  if (anim === "push" && prev) { animate(prev.el, "leave-push"); await animate(el, "enter-push") }
  else if (anim === "up") { await animate(el, "enter-up") }
  else { if (prev) animate(prev.el, "leave-fade"); await animate(el, "enter-fade") }
  if (opt.replace && prev) { prev.el.remove(); stack.pop() }
  if (opt.reset) { stack.forEach(s => s.el.remove()); stack = [] }
  if (prev && !opt.replace && !opt.reset) prev.el.style.visibility = "hidden";
  stack.push(entry);
  busy = false;
}
async function back(n = 1) {
  if (busy) return;
  closeAllOverlays();
  if (stack.length <= 1) { if (stack[0] && stack[0].name !== "home" && S.auth) return tab("home"); return }
  busy = true;
  const cur = stack.pop();
  let target = stack[stack.length - 1];
  while (n > 1 && stack.length > 1) { stack.pop().el.remove(); target = stack[stack.length - 1]; n-- }
  target.el.style.visibility = "";
  if (target.dirty) { refreshEntry(target); target.dirty = false }
  animate(target.el, "enter-pop");
  await animate(cur.el, "leave-pop");
  cur.el.remove();
  busy = false;
}
function backTo(name) { const i = stack.map(s => s.name).lastIndexOf(name); if (i >= 0) back(stack.length - 1 - i); else tab("home") }
function tab(name) { go(name, {}, {reset: true, anim: "fade"}) }
function refreshEntry(entry) {
  const sc = entry.el.querySelector(".scroll"); const top = sc ? sc.scrollTop : 0;
  const fresh = build(entry.name, entry.params);
  entry.el.className = fresh.className; entry.el.innerHTML = fresh.innerHTML; entry.el._mount = fresh._mount;
  mount(entry);
  const sc2 = entry.el.querySelector(".scroll"); if (sc2) sc2.scrollTop = top;
}
function refresh() { const t = stack[stack.length - 1]; if (t) refreshEntry(t); stack.slice(0, -1).forEach(s => s.dirty = true) }
function markDirty() { stack.forEach(s => s.dirty = true) }

function navBar(active) {
  const items = [["home","home","Home"],["gifthome","gift","Gift"],["assistant","sparkle","Assistant"],["orders","receipt","Orders"],["profile","person","Profile"]];
  return `<nav class="nav">${items.map(([k, i, l]) => k === "assistant"
    ? `<button onclick="assistant()" aria-label="Assistant"><span class="mid">${ic("sparkle", 22, "#fff")}</span><span style="margin-top:2px">${l}</span></button>`
    : `<button class="${active === k ? "on" : ""}" onclick="${active === k ? "scrollTopNow()" : `tab('${k}')`}">${ic(i, 23)}<span>${l}</span></button>`).join("")}</nav>`;
}
function scrollTopNow() { const sc = stack[stack.length - 1]?.el.querySelector(".scroll"); sc && sc.scrollTo({top: 0, behavior: "smooth"}) }

/* edge swipe back */
(function edgeSwipe() {
  let sx = 0, sy = 0, on = false, el = null, prev = null;
  document.addEventListener("pointerdown", e => {
    const app = $("#app"); if (!app || busy || stack.length < 2 || $(".scrim")) return;
    const r = app.getBoundingClientRect();
    if (e.clientX - r.left > 22) return;
    on = true; sx = e.clientX; sy = e.clientY; el = stack[stack.length - 1].el; prev = stack[stack.length - 2].el;
  });
  document.addEventListener("pointermove", e => {
    if (!on) return; const dx = Math.max(0, e.clientX - sx);
    el.style.transform = `translateX(${dx}px)`; prev.style.visibility = ""; prev.style.transform = `translateX(${-28 + dx / 390 * 28}%)`;
  });
  document.addEventListener("pointerup", e => {
    if (!on) return; on = false; const dx = e.clientX - sx;
    el.style.transform = ""; prev.style.transform = "";
    if (dx > 110) back(); else prev.style.visibility = "hidden";
  });
})();

/* ripple on buttons */
document.addEventListener("pointerdown", e => {
  const b = e.target.closest(".btn"); if (!b) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
  const sp = document.createElement("span"); sp.className = "ripple";
  sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  b.appendChild(sp); setTimeout(() => sp.remove(), 650);
});

/* ---------- overlays ---------- */
function closeAllOverlays() { $$("#app .scrim, #app .sheet, #app .adlg, #app .hang").forEach(n => n.remove()) }
function sheet(o) {
  const app = $("#app");
  const scrim = document.createElement("div"); scrim.className = "scrim";
  const sh = document.createElement("div"); sh.className = "sheet";
  sh.innerHTML = `<div class="grab"></div>${o.title ? `<div class="sh-h"><div><div class="h3" style="font-size:20px">${o.title}</div>${o.sub ? `<div class="small t-muted" style="margin-top:3px">${o.sub}</div>` : ""}</div><button class="ibtn" style="width:34px;height:34px" onclick="closeSheet()">${ic("x", 16)}</button></div>` : ""}<div class="sh-b">${o.body}</div>`;
  app.append(scrim, sh);
  scrim.onclick = closeSheet;
  // drag to dismiss
  const grab = $(".grab", sh); let y0 = null;
  const down = e => { y0 = e.clientY; sh.style.transition = "none" };
  const move = e => { if (y0 == null) return; const dy = Math.max(0, e.clientY - y0); sh.style.transform = `translateY(${dy}px)` };
  const up = e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; sh.style.transition = "transform .3s var(--ease)"; if (dy > 90) closeSheet(); else sh.style.transform = "" };
  grab.addEventListener("pointerdown", down); $(".sh-h", sh)?.addEventListener("pointerdown", down);
  document.addEventListener("pointermove", move); document.addEventListener("pointerup", up);
  sh._cleanup = () => { document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up) };
  o.mount && o.mount(sh);
  return sh;
}
function closeSheet(cb) {
  const sh = $("#app .sheet"), sc = $("#app .scrim");
  if (!sh) { cb && cb(); return }
  sh._cleanup && sh._cleanup();
  sh.classList.add("out"); sc && sc.classList.add("out");
  setTimeout(() => { sh.remove(); sc && sc.remove(); cb && cb() }, 260);
}
function sheetGo(name, params) { closeSheet(() => go(name, params)) }

let toastT;
function toast(title, sub = "", icon = "check") {
  $$("#app .toast").forEach(t => t.remove());
  const t = document.createElement("div"); t.className = "toast";
  t.innerHTML = `<span class="tk">${ic(icon, 15, "#fff", 2.4)}</span><div><b>${title}</b>${sub ? `<span>${sub}</span>` : ""}</div>`;
  $("#app").appendChild(t);
  clearTimeout(toastT); toastT = setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 300) }, 2600);
}
function confetti(n = 70) {
  const c = document.createElement("div"); c.className = "confetti";
  const cols = ["#5B2BE0", "#FFD88A", "#7A4DF2", "#F7B5D0", "#B9A6F5", "#fff"];
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i");
    p.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-duration:${1.8 + Math.random() * 1.6}s;animation-delay:${Math.random() * .5}s;transform:rotate(${Math.random() * 360}deg)`;
    c.appendChild(p);
  }
  $("#app").appendChild(c); setTimeout(() => c.remove(), 4200);
}

/* Android-style permission dialog */
function permDialog(kind, cb) {
  const app = $("#app");
  const scrim = document.createElement("div"); scrim.className = "scrim"; scrim.style.backdropFilter = "none";
  const d = document.createElement("div"); d.className = "adlg";
  const txt = {
    location: ["compass", "Allow <b>SiriPay</b> to access this device's location?", ["While using the app", "Only this time", "Don't allow"]],
    contacts: ["contacts", "Allow <b>SiriPay</b> to access your contacts?", ["Allow", "Don't allow"]],
    sms: ["mail", "Allow <b>SiriPay</b> to send and view SMS messages?", ["Allow", "Don't allow"]],
  }[kind];
  const maps = kind === "location" ? `<div class="maps">
    <div class="map on" data-m="precise"><div class="c"><svg viewBox="0 0 96 96" width="96" height="96"><path d="M0 56C30 40 60 72 96 50" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/><path d="M36 0V96" stroke="#fff" stroke-width="4" opacity=".7"/><path d="M48 58c-9-11-14-17-14-24a14 14 0 1 1 28 0c0 7-5 13-14 24z" fill="#5B2BE0"/><circle cx="48" cy="34" r="5" fill="#fff"/></svg></div>Precise</div>
    <div class="map" data-m="approx"><div class="c"><svg viewBox="0 0 96 96" width="96" height="96"><path d="M0 56C30 40 60 72 96 50" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/><path d="M36 0V96" stroke="#fff" stroke-width="4" opacity=".7"/><circle cx="48" cy="48" r="26" fill="#5B2BE0" fill-opacity=".22" stroke="#5B2BE0" stroke-dasharray="4 4"/></svg></div>Approximate</div></div>` : "";
  d.innerHTML = `<div class="di">${ic(txt[0], 26, "#5B2BE0", 1.8)}</div><h4>${txt[1]}</h4>${maps}${txt[2].map((b, i) => `<button class="abtn" data-i="${i}">${b}</button>`).join("")}`;
  app.append(scrim, d);
  $$(".map", d).forEach(m => m.onclick = () => { $$(".map", d).forEach(x => x.classList.remove("on")); m.classList.add("on") });
  $$(".abtn", d).forEach(b => b.onclick = () => {
    const i = +b.dataset.i, last = txt[2].length - 1, allowed = i !== last;
    S.perms[kind] = allowed ? (kind === "location" && i === 1 ? "once" : "allowed") : "denied"; save();
    d.classList.add("out"); scrim.classList.add("out");
    setTimeout(() => { d.remove(); scrim.remove(); cb && cb(allowed) }, 200);
  });
}

/* hanging offer banner */
function hang(o) {
  const app = $("#app");
  const scrim = document.createElement("div"); scrim.className = "scrim";
  const h = document.createElement("div"); h.className = "hang";
  h.innerHTML = `<div class="strings"></div><div class="hb" style="background:${o.bg}"><div class="shine"></div>${o.html}</div><button class="x" aria-label="Close">${ic("x", 18, "#fff")}</button>`;
  app.append(scrim, h);
  const close = (cb) => { h.classList.add("out"); scrim.classList.add("out"); setTimeout(() => { h.remove(); scrim.remove(); cb && cb() }, 380) };
  $(".x", h).onclick = () => close(); scrim.onclick = () => close();
  $$("[data-cta]", h).forEach(b => b.onclick = () => close(o.onCta));
}

/* ---------- business helpers ---------- */
function addOrder(o) { S.orders.unshift({day: "Today", ...o}); markDirty() }
function addLedger(t, s, a, icn, coin) { S.ledger.unshift({day: "Today", t, s: `${nowTime()} · ${s}`, a, ic: icn, coin}) }
function earnCoins(n, why) { if (!n) return; S.coins += n; addLedger("SiriPay Coins earned", why, n, "coin", true) }
function notify(n) { S.notifs.unshift({...n, ago: "Now", unread: true}) }

/* ---------- payment (shared by every vertical) ---------- */
let PAY = null;
function pay(o) { PAY = {useWallet: S.wallet > 0, method: "gpay", ...o}; go("payment") }
R.payment = () => {
  const o = PAY;
  const w = Math.min(S.wallet, o.amount);
  const html = `${sb()}${hdr("Payment")}
  <div class="scroll"><div class="pad">
    <div class="rv" style="border-radius:22px;padding:18px;color:#fff;background:linear-gradient(135deg,#2A1471,#5B2BE0);position:relative;overflow:hidden;margin-top:4px">
      <div class="small" style="opacity:.75">Amount to pay</div>
      <div style="font-size:34px;font-weight:700;letter-spacing:-1px;margin:4px 0" id="payAmt">${inr(o.amount)}</div>
      <div class="xs" style="opacity:.75;max-width:60%">${o.sub || ""}</div>
      ${o.art ? `<img src="${o.art}" style="position:absolute;right:-6px;top:18px;width:120px;border-radius:12px;transform:rotate(-8deg);box-shadow:0 12px 24px rgba(0,0,0,.35)">` : ""}
    </div>
    <div class="sec-h"><span class="h3">SiriPay wallet</span></div>
    <div class="card rv" style="animation-delay:.05s">
      <div class="li" onclick="PAY.useWallet=!PAY.useWallet;refresh()"><span class="ico-box dk">${ic("wallet", 20)}</span><div class="grow"><div class="tt">Wallet balance</div><div class="st">${inr(S.wallet, 2)} available</div></div>${toggle(o.useWallet && S.wallet > 0, "")}</div>
      ${o.useWallet && w > 0 ? `<div class="li"><span class="coin"></span><div class="grow"><div class="tt">Wallet used</div><div class="st">${o.amount - w > 0 ? "Pay the rest by UPI or card" : "Fully paid from wallet"}</div></div><b class="t-p">− ${inr(w)}</b></div>` : ""}
    </div>
    ${o.amount - (o.useWallet ? w : 0) > 0 ? `
    <div class="sec-h"><span class="h3">UPI</span></div>
    <div class="card p16 rv" style="animation-delay:.1s"><div class="grid4">${[["gpay","GPay","#4285F4"],["phonepe","PhonePe","#5F259F"],["paytm","Paytm","#00B9F1"],["upi","Any UPI","#14111F"]].map(([k, n, c]) => `
      <button onclick="PAY.method='${k}';refresh()" style="display:flex;flex-direction:column;align-items:center;gap:7px"><span style="width:56px;height:56px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:11px;color:${c};background:#fff;box-shadow:${o.method === k ? "0 0 0 2px #5B2BE0" : "inset 0 0 0 1px #E7E4EF"};transition:.2s">${n.split(" ")[0]}</span><span class="xs ${o.method === k ? "bb t-p" : "t-muted"}">${n}</span></button>`).join("")}</div></div>
    <div class="sec-h"><span class="h3">Cards &amp; more</span></div>
    <div class="card list rv" style="animation-delay:.15s">
      <div class="li" onclick="PAY.method='card';refresh()">${ic("card", 22, "#3A3550")}<div class="grow"><div class="tt">Credit / Debit card</div><div class="st">Visa •••• 4417</div></div><span class="radio ${o.method === "card" ? "on" : ""}"></span></div>
      <div class="li" onclick="PAY.method='nb';refresh()">${ic("building", 22, "#3A3550")}<div class="grow"><div class="tt">Net banking</div><div class="st">All major banks</div></div><span class="radio ${o.method === "nb" ? "on" : ""}"></span></div>
    </div>` : ""}
    <div style="height:20px"></div>
  </div></div>
  <div class="cta solid"><button class="btn btn-ink" id="payBtn">${payLabel()}</button><div class="xs t-faint" style="text-align:center;margin-top:8px;display:flex;gap:5px;justify-content:center">${ic("lock", 12)} 100% secure · PCI-DSS · RBI compliant</div></div>`;
  return {html, mount: el => { $("#payBtn", el).onclick = () => doPay(el) }};
};
function payLabel() {
  const o = PAY, w = o.useWallet ? Math.min(S.wallet, o.amount) : 0, rest = o.amount - w;
  if (rest <= 0) return `Pay ${inr(o.amount)} from wallet`;
  const m = {gpay:"GPay", phonepe:"PhonePe", paytm:"Paytm", upi:"UPI", card:"card", nb:"net banking"}[o.method];
  return `Pay ${inr(rest)} with ${m}`;
}
async function doPay(el) {
  const b = $("#payBtn", el); b.innerHTML = `<span class="spin"></span> Processing payment`; b.style.pointerEvents = "none";
  await wait(1500);
  const o = PAY, w = o.useWallet ? Math.min(S.wallet, o.amount) : 0;
  S.wallet -= w;
  const via = w >= o.amount ? "SiriPay Wallet" : w > 0 ? `Wallet + ${({gpay:"GPay",phonepe:"PhonePe",paytm:"Paytm",upi:"UPI",card:"Card",nb:"Net banking"})[o.method]}` : ({gpay:"GPay · UPI",phonepe:"PhonePe · UPI",paytm:"Paytm · UPI",upi:"UPI",card:"Visa •••• 4417",nb:"Net banking"})[o.method];
  const coins = Math.max(1, Math.round(o.amount / 100));
  earnCoins(coins, o.coinWhy || "Payment");
  o.onSuccess({via, coins, wallet: w});
  save(); markDirty();
}

/* universal success screen */
R.success = p => {
  const html = `${sb()}<div class="scroll"><div class="succ">
    <div class="tickc"><div class="in"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div></div>
    <div class="h3 rv" style="margin-top:26px;font-size:20px;animation-delay:.3s">${p.title}</div>
    <div class="rv" style="font-size:38px;font-weight:700;letter-spacing:-1.2px;margin:6px 0;animation-delay:.35s">${p.amount != null ? inr(p.amount, 2) : ""}</div>
    <div class="small t-muted rv" style="animation-delay:.4s">${p.sub || ""}</div>
  </div><div class="pad">
    <div class="card p16 rv" style="animation-delay:.45s">${(p.rows || []).map(([k, v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join("")}</div>
    ${p.coins ? `<div class="coinbox rv" style="margin-top:14px;animation-delay:.5s">${coinIc()}<div>${p.coins} SiriPay Coins earned<div class="xs" style="font-weight:500;opacity:.75">Added to your wallet</div></div></div>` : ""}
  </div></div>
  <div class="cta"><div class="btn-row"><button class="btn btn-w" onclick="${p.secondaryGo || "toast('Receipt downloaded','Saved to your Downloads','download')"}">${p.secondary || ic("share", 18) + " Receipt"}</button><button class="btn btn-p" onclick="${p.primaryGo || "tab('home')"}">${p.primary || "Done"}</button></div></div>`;
  return {html, mount: () => setTimeout(() => confetti(), 250)};
};

/* ---------- boot ---------- */
const App = {
  start() {
    go(S.auth ? "home" : "splash", {}, {anim: "fade"});
    $("#avatarInput").addEventListener("change", e => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        const img = new Image();
        img.onload = () => { const c = document.createElement("canvas"); c.width = c.height = 160; const x = c.getContext("2d"); const s = Math.min(img.width, img.height); x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 160, 160); S.user.avatar = c.toDataURL("image/jpeg", .85); save(); refresh(); markDirty(); toast("Profile photo updated") };
        img.src = rd.result;
      };
      rd.readAsDataURL(f); e.target.value = "";
    });
  },
  resetDemo() { try { localStorage.removeItem(KEY) } catch (e) {} S = SEED(); stack.forEach(s => s.el.remove()); stack = []; closeAllOverlays(); go("splash", {}, {anim: "fade"}) },
};
const avatarHtml = (size = 42, cam = true) => `<div class="avatar" style="width:${size}px;height:${size}px;${S.user.avatar ? `background-image:url(${S.user.avatar});color:transparent` : ""}" onclick="$('#avatarInput').click()" title="Change photo">${S.user.avatar ? "" : initials(S.user.name)}${cam ? `<span class="cam">${ic("camera", 10, "#fff", 2)}</span>` : ""}</div>`;
