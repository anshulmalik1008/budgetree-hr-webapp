/* fx.js - a unique celebration for every kind of purchase, and a hanging banner you push away like a real one */

/* ---------- which celebration for which payment ---------- */
function fxKind(why = "") {
  const w = why.toLowerCase();
  if (w.includes("flight") || w.includes("holiday")) return "flight";
  if (w.includes("train")) return "train";
  if (w.includes("bus")) return "bus";
  if (w.includes("gold")) return "gold";
  if (w.includes("silver")) return "silver";
  if (w.includes("hotel")) return "hotel";
  if (w.includes("experience")) return "exp";
  if (w.includes("mobile") || w.includes("recharge") || w.includes("dth")) return "recharge";
  if (w.includes("fastag")) return "fastag";
  if (w.includes("gift")) return "gift";
  return "bill";
}
(() => {
  const p0 = pay;
  pay = o => {
    const k = fxKind(o.coinWhy), s0 = o.onSuccess;
    const imgs = o.items ? [...new Set(o.items.map(i => i.img).filter(Boolean))] : (o.art ? [o.art] : []);
    return p0({...o, onSuccess: r => { window._fx = k; window._fxImgs = imgs; setTimeout(() => { if (window._fx === k) window._fx = null }, 2500); return s0 && s0(r) }});
  };
  const c0 = confetti;
  confetti = n => { if (window._fx || window._fxOn) return; c0(n) };
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType === 1 && n.matches("section.screen") && window._fx) { const k = window._fx; window._fx = null; window._fxOn = true; setTimeout(() => celebrate(k), 420) }
  }))).observe(document.getElementById("app"), {childList: true});
})();

function fxLayer(cls, html, ms = 3200) {
  window._fxOn = true;
  const d = document.createElement("div"); d.className = "fx " + cls; d.innerHTML = html;
  $("#app").appendChild(d); setTimeout(() => { d.classList.add("fx-out"); setTimeout(() => { d.remove(); window._fxOn = false }, 400) }, ms);
  return d;
}

const PLANE = `<svg viewBox="0 0 220 120" class="plane-svg"><defs><linearGradient id="fpb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#D9D1F7"/></linearGradient><linearGradient id="fpw" x1="0" x2="1"><stop offset="0" stop-color="#7A4DF2"/><stop offset="1" stop-color="#3F1AB3"/></linearGradient></defs>
  <path d="M84 64 L40 104 L58 106 L112 70Z" fill="url(#fpw)"/><path d="M96 54 L58 10 L76 8 L128 50Z" fill="url(#fpw)" opacity=".9"/>
  <path d="M18 62 C18 52 40 48 70 48 L176 46 C200 46 214 54 214 60 C214 66 200 72 176 72 L70 72 C40 72 18 70 18 62Z" fill="url(#fpb)"/>
  <path d="M18 62 L6 34 L22 34 L44 54Z" fill="url(#fpw)"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${92 + i * 14}" cy="56" r="3.4" fill="#5B2BE0" opacity=".75"/>`).join("")}
  <path d="M196 52 C204 54 208 57 210 60 L196 60Z" fill="#2A1471" opacity=".8"/><rect x="40" y="64" width="160" height="3" rx="1.5" fill="#7A4DF2" opacity=".6"/></svg>`;
const TRAIN = `<svg viewBox="0 0 520 90" class="train-svg"><defs><linearGradient id="ftr" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7A4DF2"/><stop offset="1" stop-color="#3F1AB3"/></linearGradient></defs>
  ${[0, 1, 2].map(i => `<g transform="translate(${i * 128} 0)"><rect x="4" y="14" width="120" height="56" rx="10" fill="url(#ftr)"/><rect x="4" y="52" width="120" height="6" fill="#FFD66B"/>${[0, 1, 2, 3].map(j => `<rect x="${14 + j * 27}" y="24" width="20" height="18" rx="4" fill="#EDE8FF"/>`).join("")}<circle cx="28" cy="74" r="9" fill="#14111F"/><circle cx="100" cy="74" r="9" fill="#14111F"/><circle cx="28" cy="74" r="3" fill="#B9A6F5"/><circle cx="100" cy="74" r="3" fill="#B9A6F5"/></g>`).join("")}
  <g transform="translate(384 0)"><path d="M4 14 H96 C120 14 132 34 134 70 H4Z" fill="url(#ftr)"/><path d="M92 22 C110 22 120 34 124 46 H92Z" fill="#EDE8FF"/><rect x="4" y="52" width="128" height="6" fill="#FFD66B"/><circle cx="30" cy="74" r="10" fill="#14111F"/><circle cx="104" cy="74" r="10" fill="#14111F"/><circle cx="128" cy="60" r="4" fill="#FFF3B0"/></g></svg>`;
const BUS = `<svg viewBox="0 0 230 110" class="bus-svg"><defs><linearGradient id="fbu" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFC94A"/><stop offset="1" stop-color="#E89B12"/></linearGradient></defs>
  <rect x="6" y="10" width="212" height="76" rx="16" fill="url(#fbu)"/><rect x="6" y="60" width="212" height="8" fill="#5B2BE0"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${18 + i * 34}" y="22" width="26" height="26" rx="5" fill="#2A1471" opacity=".85"/>`).join("")}
  <rect x="190" y="22" width="20" height="36" rx="5" fill="#2A1471" opacity=".85"/><circle cx="212" cy="74" r="4" fill="#FFF3B0"/><circle cx="50" cy="88" r="13" fill="#14111F"/><circle cx="170" cy="88" r="13" fill="#14111F"/><circle cx="50" cy="88" r="5" fill="#9A95AD"/><circle cx="170" cy="88" r="5" fill="#9A95AD"/></svg>`;

function burst(kind) {
  const L = fxLayer("fx-burst", "", 2600), W = L.clientWidth || 390, H = L.clientHeight || 844, cx = W / 2, cy = H * .42;
  const gold = kind === "gold", n = 54;
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i");
    const coin = i % 3 === 0, s = coin ? 18 + Math.random() * 14 : 6 + Math.random() * 10;
    p.className = coin ? "bc" : "bf"; p.style.cssText = `width:${s}px;height:${coin ? s : s * .6}px;left:${cx - s / 2}px;top:${cy - s / 2}px;background:${gold ? (coin ? "radial-gradient(circle at 35% 30%,#FFF1B8,#F2B21B 55%,#A56A00)" : ["#FFD66B", "#F2B21B", "#FFF1B8"][i % 3]) : (coin ? "radial-gradient(circle at 35% 30%,#FFFFFF,#C9CED8 55%,#7D8595)" : ["#E9ECF2", "#B8BFCC", "#FFFFFF"][i % 3])}`;
    L.appendChild(p);
    const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 230, dx = Math.cos(a) * v, dy = Math.sin(a) * v - 140, r = (Math.random() - .5) * 900;
    p.animate([{transform: "translate(0,0) scale(.2) rotate(0)", opacity: 1}, {transform: `translate(${dx * .6}px,${dy * .6}px) scale(1) rotate(${r * .5}deg)`, opacity: 1, offset: .35}, {transform: `translate(${dx}px,${dy + 520}px) scale(.9) rotate(${r}deg)`, opacity: 0}], {duration: 1800 + Math.random() * 700, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards", delay: Math.random() * 120});
  }
  L.insertAdjacentHTML("afterbegin", `<div class="bar3d ${gold ? "g" : "s"}"><span>${gold ? "24K" : "999"}</span></div>`);
}

function giftFan() {
  const imgs = (window._fxImgs && window._fxImgs.length ? window._fxImgs : [IMG.c("amazon")]).slice(0, 5), n = imgs.length, step = n > 1 ? Math.min(30, 100 / (n - 1)) : 0;
  return imgs.map((src, i) => `<img class="fc ${n === 1 ? "solo" : ""}" src="${src}" style="--a:${(i - (n - 1) / 2) * step}deg;--d:${.55 + i * .1}s" alt="">`).join("");
}
function celebrate(kind) {
  if (kind === "flight") fxLayer("fx-flight", `<svg class="trail" viewBox="0 0 390 844"><path d="M-40 760 C 120 640, 200 420, 430 120" /></svg>${[[30, 180, 1], [250, 300, .8], [80, 480, 1.2]].map(([x, y, s], i) => `<span class="cloud" style="left:${x}px;top:${y}px;transform:scale(${s});animation-delay:${i * .2}s"></span>`).join("")}<div class="flyer">${PLANE}</div><div class="fx-cap">Have a great flight</div>`, 3000);
  else if (kind === "train") fxLayer("fx-train", `<div class="track"></div><div class="speed">${[0, 1, 2, 3, 4].map(i => `<i style="top:${i * 14}px;animation-delay:${i * .12}s"></i>`).join("")}</div><div class="mover">${TRAIN}</div><span class="steam"></span><div class="fx-cap">All aboard!</div>`, 3000);
  else if (kind === "bus") fxLayer("fx-bus", `<div class="road"><i></i></div><div class="mover">${BUS}</div><div class="fx-cap">Your seats are ready</div>`, 3000);
  else if (kind === "gold" || kind === "silver") burst(kind);
  else if (kind === "gift") fxLayer("fx-gift", `<div class="box"><div class="lid"></div><div class="body"></div><div class="ribbon"></div></div>${giftFan()}<div class="fx-cap">${(window._fxImgs || []).length > 1 ? "Your gift cards are ready" : "Your gift card is ready"}</div>`, 3000);
  else if (kind === "recharge") fxLayer("fx-recharge", `<div class="phone"><div class="bat"><i></i></div><div class="bolt">${ic("bolt", 36, "#FFD66B", 2.2)}</div></div><div class="fx-cap">Recharged!</div>`, 2800);
  else if (kind === "fastag") fxLayer("fx-fastag", `<div class="road"><i></i></div><div class="gate"><span class="arm"></span><span class="post"></span></div><div class="car">${ic("car", 64, "#5B2BE0", 2)}</div><div class="fx-cap">FASTag topped up</div>`, 3000);
  else if (kind === "hotel") fxLayer("fx-hotel", `<div class="moon"></div><div class="bld">${Array.from({length: 15}, (_, i) => `<i style="animation-delay:${.3 + (i * 7 % 15) * .08}s"></i>`).join("")}</div><div class="key">${ic("key", 30, "#5B2BE0", 2)}</div><div class="fx-cap">Your stay is confirmed</div>`, 3200);
  else if (kind === "exp") fxLayer("fx-exp", [[90, 250, 0], [290, 200, .35], [200, 380, .7]].map(([x, y, d]) => `<div class="fw" style="left:${x}px;top:${y}px;animation-delay:${d}s">${Array.from({length: 14}, (_, i) => `<i style="--r:${i * 360 / 14}deg;background:${["#FFD66B", "#F7B5D0", "#B9A6F5", "#fff"][i % 4]};animation-delay:${d}s"></i>`).join("")}</div>`).join("") + `<div class="fx-cap">Enjoy your experience</div>`, 2800);
  else fxLayer("fx-bill", `<svg class="zap" viewBox="0 0 120 200"><path d="M70 6 L22 112 H58 L44 194 L100 78 H64 Z"/></svg><div class="flash"></div><div class="fx-cap">Bill paid</div>`, 2600);
}

/* ---------- hanging banner: no close button, push it away with your finger ---------- */
hang = o => {
  // never stack on top of a permission popup or another banner - wait for the screen to be clear
  if ($("#app .adlg") || $("#app .hang") || $("#app .sheet")) { let n = 0; const t = setInterval(() => { if (++n > 40) return clearInterval(t); if (!$("#app .adlg") && !$("#app .hang") && !$("#app .sheet")) { clearInterval(t); hang(o) } }, 500); return }
  const app = $("#app");
  const scrim = document.createElement("div"); scrim.className = "scrim";
  const h = document.createElement("div"); h.className = "hang";
  h.innerHTML = `<div class="strings"></div><div class="hb" style="background:${o.bg}"><div class="shine"></div>${o.html}</div><div class="swipe-tip"><span class="hand">${ic("arrow", 16, "#fff", 2)}</span>Push it aside or tap outside</div>`;
  app.append(scrim, h);
  const close = (cb, dir = 1, vy = 0) => {
    h.style.animation = "none"; h.style.transition = "transform .55s cubic-bezier(.4,0,.8,.4), opacity .55s";
    h.style.transform = `translate(${dir * 520}px, ${160 + vy * 60}px) rotate(${dir * 58}deg)`; h.style.opacity = "0";
    scrim.classList.add("out"); setTimeout(() => { h.remove(); scrim.remove(); cb && cb() }, 560);
  };
  let x0 = null, y0 = null, t0 = 0, dx = 0, dy = 0, moved = false;
  const mv = e => {
    if (x0 == null) return; dx = e.clientX - x0; dy = e.clientY - y0;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) moved = true;
    h.style.transform = `translate(${dx * .55}px, ${Math.max(-30, dy * .3)}px) rotate(${dx * .14}deg)`;
  };
  const upf = e => {
    if (x0 == null) return; const dt = performance.now() - t0, v = dx / Math.max(dt, 1); x0 = null;
    document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", upf);
    if (moved && (Math.abs(dx) > 70 || Math.abs(v) > .55)) return close(null, dx > 0 ? 1 : -1, dy / 100);
    if (!moved) { const cta = e.target.closest && e.target.closest("[data-cta]"); if (cta) return close(o.onCta, 1) }
    h.style.transition = "transform .7s cubic-bezier(.34,1.56,.64,1)"; h.style.transform = "";
    setTimeout(() => { h.style.transition = ""; h.style.animation = "swing 3.4s ease-in-out infinite" }, 700);
  };
  h.addEventListener("pointerdown", e => { e.preventDefault(); x0 = e.clientX; y0 = e.clientY; dx = dy = 0; t0 = performance.now(); moved = false; h.style.animation = "none"; h.style.transition = "none"; document.addEventListener("pointermove", mv); document.addEventListener("pointerup", upf) });
  scrim.onclick = () => close(null, Math.random() > .5 ? 1 : -1);
};

/* safety net: a dimmed layer with nothing on top of it must never block the app */
setInterval(() => {
  const sc = $$("#app .scrim"); if (!sc.length) return;
  const live = $$("#app .sheet, #app .adlg, #app .hang").length;
  if (!live) sc.forEach(s => s.remove());
}, 1000);
