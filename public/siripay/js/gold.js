/* Digital gold & silver */
const METAL = {
  gold: {n: "Gold 24K", short: "gold", p: 7842.15, rate: 7614.71, chg: "0.82", ph: "gold", bg: "gold-bg", acc: "#FFD88A", btn: "btn-gold", pur: "999.9"},
  silver: {n: "Silver 999", short: "silver", p: 96.40, rate: 93.59, chg: "1.14", ph: "silver", bg: "silver-bg", acc: "#E6EAF2", btn: "btn-ink", pur: "999"},
};
function sparkPath(seed, w = 340, h = 70) { let y = h * .7, d = `M0 ${y}`; for (let i = 1; i <= 30; i++) { y = Math.max(8, Math.min(h - 6, y + Math.sin(i * seed) * 7 - 1.2)); d += ` L${(w / 30) * i} ${y.toFixed(1)}` } return d }
R.metal = p => {
  let m = p.m || "gold";
  const html = `<div class="metal-hero ${METAL[m].bg}" id="mh" style="padding-bottom:22px">${sb(true)}
    <div class="hdr"><button class="ibtn glass" onclick="back()">${ic("chevL", 20)}</button><h2 style="color:#fff">Gold &amp; Silver</h2><button class="ibtn glass" onclick="toast('Price alert set','We\\'ll ping you if it drops 1%','bell')">${ic("bell", 18)}</button></div>
    <div style="display:flex;justify-content:center"><div class="seg" id="ms" style="background:rgba(255,255,255,.12);width:220px"><span class="thumb"></span><button class="${m === "gold" ? "on" : ""}" style="color:#fff">Gold 24K</button><button class="${m === "silver" ? "on" : ""}" style="color:#fff">Silver 999</button></div></div>
    <div class="pad" style="margin-top:18px;color:#fff"><div class="xs" style="opacity:.7">Live buy price</div><div class="price" id="mp"></div><div class="xs" style="opacity:.7">per gram · incl. GST</div>
      <div class="row" style="margin-top:8px"><span class="pill" style="background:rgba(140,240,179,.16);color:#8CF0B3" id="mc"></span><span class="xs row" style="opacity:.8;gap:4px">${ic("clock", 13, "#fff")} Price valid for <b id="mt">04:59</b></span></div>
      <svg class="spark" viewBox="0 0 340 70" preserveAspectRatio="none" id="sp"></svg>
    </div>
  </div>
  <div class="scroll" style="margin-top:-14px;border-radius:24px 24px 0 0;background:var(--bg);position:relative;z-index:2"><div class="pad" style="padding-top:18px" id="mb"></div></div>`;
  return {html, dark: false, mount: el => {
    let price, timerLeft = 299;
    const draw = (anim) => {
      const M = METAL[m]; price = M.p;
      const hero = $("#mh", el); hero.className = `metal-hero ${M.bg}`;
      $("#mp", el).textContent = inr(price, 2); $("#mc", el).textContent = `▲ ${M.chg}% today`;
      $("#sp", el).innerHTML = `<defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${M.acc}" stop-opacity=".35"/><stop offset="1" stop-color="${M.acc}" stop-opacity="0"/></linearGradient></defs><path d="${sparkPath(m === "gold" ? .7 : 1.3)} L340 70 L0 70Z" fill="url(#sg)"/><path class="l" d="${sparkPath(m === "gold" ? .7 : 1.3)}" stroke="${M.acc}" stroke-width="2" fill="none"/>`;
      const own = m === "gold" ? S.gold : S.silver, other = m === "gold" ? S.silver : S.gold, oP = m === "gold" ? METAL.silver.p : METAL.gold.p;
      $("#mb", el).innerHTML = `<div class="card p16 rv"><div class="xs t-muted">Your locker</div><div style="font-size:28px;font-weight:700;letter-spacing:-.6px">${own.toFixed(m === "gold" ? 3 : 2)} g ${M.short}</div><div class="small t-p b">Worth ${inr(own * price)} · ▲ ${inr(own * price * M.chg / 100)}</div><div class="divider"></div><div class="between xs t-muted"><span>${m === "gold" ? "Silver" : "Gold"}</span><b style="color:var(--ink)">${other.toFixed(m === "gold" ? 2 : 3)} g · ${inr(other * oP)}</b></div></div>
        <div class="btn-row" style="margin-top:12px"><button class="btn ${M.btn}" onclick="go('buymetal',{m:'${m}'})">Buy ${M.short}</button><button class="btn btn-w" onclick="sellSheet('${m}')">Sell</button></div>
        <div class="sec-h"><span class="h3">Start small</span></div>
        <div class="row" style="gap:8px">${[10, 100, 500, 1000].map(a => `<button class="chip" style="flex:1;justify-content:center;height:44px" onclick="go('buymetal',{m:'${m}',amt:${a}})">${inr(a)}</button>`).join("")}</div>
        <div class="rv" style="margin-top:16px;border-radius:20px;overflow:hidden;position:relative;height:90px;background:url(${IMG.p(M.ph)}) center/cover;cursor:pointer;color:#fff" onclick="sipSheet()"><div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(18,10,46,.92),rgba(18,10,46,.3))"></div><div style="position:absolute;left:16px;top:20px"><b>Daily ${M.short} SIP from ₹10</b><div class="xs" style="opacity:.75">${S.sip ? `Active · ₹${S.sip}/day` : "Auto-invest, pause anytime"}</div></div><span style="position:absolute;right:16px;top:30px">${ic("chevR", 20, "#fff")}</span></div>
        <div class="card list" style="margin-top:12px">${[["shield", "Stored in insured vaults", "Brink's · 100% insured"], ["download", "Convert to coins", "Delivered home from 0.5 g"], ["refresh", "Sell any time", "Money in your bank within 24 hours"]].map(([i, t, s]) => `<div class="li" style="cursor:default">${ic(i, 20, "#3A3550")}<div class="grow"><div class="tt" style="font-weight:500">${t}</div><div class="st">${s}</div></div></div>`).join("")}</div><div style="height:24px"></div>`;
      if (anim) $("#mb", el).animate([{opacity: 0, transform: "translateY(10px)"}, {opacity: 1, transform: "none"}], {duration: 400, easing: "ease-out"});
    };
    const msBtns = $$("#ms button", el);
    segBind($("#ms", el), i => { m = i ? "silver" : "gold"; draw(true) });
    draw();
    const tk = setInterval(() => {
      if (!el.isConnected) return clearInterval(tk);
      timerLeft = timerLeft <= 0 ? 299 : timerLeft - 1; $("#mt", el).textContent = `0${Math.floor(timerLeft / 60)}:${String(timerLeft % 60).padStart(2, "0")}`;
      if (timerLeft % 6 === 0) { const M = METAL[m]; const np = M.p + (Math.random() - .35) * (m === "gold" ? 3 : .08); M.p = +np.toFixed(2); const e = $("#mp", el); e.textContent = inr(M.p, 2); e.classList.remove("tick-up"); void e.offsetWidth; e.classList.add("tick-up") }
    }, 1000);
  }};
};
R.buymetal = p => {
  const m = p.m || "gold", M = METAL[m]; let mode = 0, val = String(p.amt || (m === "gold" ? 2000 : 500));
  const html = `${sb()}${hdr(`Buy ${M.short}`, {sub: `${M.n.split(" ")[1]} · ${M.pur} pure`})}
  <div class="pad"><div id="bseg">${seg(["Buy in ₹", "Buy in grams"])}</div></div>
  <div class="scroll"><div class="pad" style="text-align:center">
    <div style="font-size:46px;font-weight:700;letter-spacing:-1.6px;margin:22px 0 8px" id="bv"></div>
    <span class="pill amb" id="bq" style="font-size:12.5px;height:28px"></span>
    <div class="row" style="gap:8px;margin-top:18px" id="qa"></div>
    <div class="card p16" style="margin-top:18px;text-align:left"><div class="between"><b>Price breakup</b><span class="xs t-red b row" style="gap:4px">${ic("lock", 13, "#E5484D")} Locked <span id="lk">04:59</span></span></div><div class="divider"></div><div id="br"></div></div>
    ${m === "gold" ? `<div class="coinbox" style="margin-top:12px">${coinIc()} 5% extra SiriPay Coins · auto-applied</div>` : ""}
  </div></div>
  <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, ".", 0, "⌫"].map(k => `<button data-k="${k}">${k === "⌫" ? ic("chevL", 22) : k}</button>`).join("")}</div>
  <div class="cta" style="padding-top:8px"><button class="btn ${M.btn}" id="bb"></button></div>`;
  return {html, mount: el => {
    let left = 299;
    const amt = () => mode ? +(parseFloat(val || 0) * M.p).toFixed(2) : parseFloat(val || 0);
    const grams = () => mode ? parseFloat(val || 0) : amt() / M.p;
    const draw = () => {
      $("#bv", el).innerHTML = mode ? `${val || "0"}<span style="font-size:22px;color:var(--muted)"> g</span>` : `₹${Number(val || 0).toLocaleString("en-IN")}`;
      $("#bq", el).textContent = mode ? `= ${inr(amt(), 2)}` : `= ${grams().toFixed(4)} g ${M.short}`;
      $("#qa", el).innerHTML = (mode ? [0.1, 0.5, 1, 2] : [500, 1000, 2000, 5000]).map(a => `<button class="chip" style="flex:1;justify-content:center" data-q="${a}">+${mode ? a + " g" : inr(a)}</button>`).join("");
      $$("[data-q]", el).forEach(b => b.onclick = () => { val = String(+(parseFloat(val || 0) + +b.dataset.q).toFixed(mode ? 4 : 0)); draw() });
      const a = amt(), value = a / 1.03, gst = a - value;
      $("#br", el).innerHTML = `<div class="kv"><span>${M.short === "gold" ? "Gold" : "Silver"} rate</span><b>${inr(M.rate, 2)}/g</b></div><div class="kv"><span>Quantity</span><b>${grams().toFixed(4)} g</b></div><div class="kv"><span>Value</span><b>${inr(value, 2)}</b></div><div class="kv"><span>GST (3%)</span><b>${inr(gst, 2)}</b></div><div class="kv total"><span style="color:var(--ink)">Total</span><span>${inr(a, 2)}</span></div>`;
      const ok = a >= 10; const b = $("#bb", el); b.textContent = ok ? `Proceed to pay ${inr(a)}` : "Minimum ₹10"; b.classList.toggle("dis", !ok);
    };
    segBind($("#bseg .seg", el), i => { const g = grams(); mode = i; val = mode ? (g ? String(+g.toFixed(4)) : "") : String(Math.round(g * M.p)); draw() });
    $$("[data-k]", el).forEach(k => k.onclick = () => { const c = k.dataset.k; if (c === "⌫") val = val.slice(0, -1); else if (c === ".") { if (mode && !val.includes(".")) val += "." } else { if (mode && val.includes(".") && val.split(".")[1].length >= 4) return; if (!mode && val.length >= 6) return; val = (val === "0" ? "" : val) + c } draw() });
    draw();
    const lk = setInterval(() => { if (!el.isConnected) return clearInterval(lk); left--; if (left < 0) { left = 299; toast("Price refreshed", "New price locked for 5 minutes", "refresh") } $("#lk", el).textContent = `0${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` }, 1000);
    $("#bb", el).onclick = () => { const a = Math.round(amt()), g = grams(); pay({amount: a, sub: `${g.toFixed(4)} g ${M.n} · price locked`, coinWhy: `Digital ${M.short}`, onSuccess: r => {
      if (m === "gold") S.gold += g; else S.silver += g;
      const extra = m === "gold" ? Math.round(r.coins * .05) + 1 : 0; if (extra) earnCoins(extra, "5% extra on gold");
      addOrder({id: "SPG" + Date.now().toString().slice(-8), cat: "gold", t: `Digital ${M.short} · ${g.toFixed(4)} g`, s: `${M.short === "gold" ? "Gold" : "Silver"} · invoice emailed`, amt: a, st: "Added", vis: ["ph", M.ph], via: r.via});
      addLedger(`Digital ${M.short}`, `${g.toFixed(4)} g`, -a, "coin"); save();
      go("metalok", {m, g, a, via: r.via, coins: r.coins + extra}, {replace: true});
    }}) };
  }};
};
R.metalok = p => {
  const M = METAL[p.m];
  const html = `<div class="${M.bg}" style="position:absolute;inset:0"></div>${sb(true)}
  <div class="scroll" style="position:relative;color:#fff"><div class="pad" style="text-align:center;padding-top:40px">
    <div style="width:170px;height:170px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 35% 30%,${p.m === "gold" ? "#FFE9A8,#E7B23C 55%,#8A5A0A" : "#F4F6FA,#B8BEC9 55%,#5E6470"});display:grid;place-items:center;box-shadow:0 30px 60px rgba(0,0,0,.5),inset 0 -6px 0 rgba(0,0,0,.15);animation:coinDrop 1s var(--spring) both"><span style="font-size:44px;font-weight:800;color:${p.m === "gold" ? "#7A5208" : "#3A3F48"}">${p.m === "gold" ? "24K" : "999"}</span></div>
    <div style="font-size:44px;font-weight:800;margin-top:28px;letter-spacing:-1.4px" class="rv">${p.g.toFixed(4)} g</div><div class="small rv" style="opacity:.8">${M.n} added to your locker</div>
    <div style="text-align:left;margin-top:24px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:14px 16px" class="rv">${[["Amount paid", inr(p.a, 2)], ["Rate", `${inr(M.rate, 2)}/g + GST`], ["Locker balance", `${(p.m === "gold" ? S.gold : S.silver).toFixed(4)} g`], ["Paid via", p.via], ["Invoice", "Sent to email"]].map(([k, v]) => `<div class="kv"><span style="color:rgba(255,255,255,.65)">${k}</span><b>${v}</b></div>`).join("")}</div>
    <div class="coinbox" style="margin-top:12px;text-align:left">${coinIc()} ${p.coins} SiriPay Coins earned</div>
  </div></div>
  <div class="cta" style="background:none;position:relative"><button class="btn" style="background:rgba(255,255,255,.12);color:#fff" onclick="tab('home');setTimeout(()=>go('metal',{m:'${p.m}'}),350)">View my locker</button><button class="btn btn-w" style="margin-top:10px" onclick="tab('home')">Done</button></div>`;
  return {html, dark: true, mount: () => setTimeout(() => confetti(60), 500)};
};
function sellSheet(m) {
  const M = METAL[m], own = m === "gold" ? S.gold : S.silver; let g = +(own / 2).toFixed(4);
  sheet({title: `Sell ${M.short}`, sub: `You own ${own.toFixed(4)} g · sell price ${inr(M.p * .97, 2)}/g`, body: `
    <div style="text-align:center;font-size:34px;font-weight:700" id="sg"></div><div class="small t-p b" style="text-align:center" id="sa"></div>
    <input type="range" min="0.01" max="${own.toFixed(4)}" step="0.01" value="${g}" id="sr" style="width:100%;margin:18px 0;accent-color:#5B2BE0">
    <div class="row" style="gap:8px">${[25, 50, 75, 100].map(x => `<button class="chip" style="flex:1;justify-content:center" data-x="${x}">${x}%</button>`).join("")}</div>
    <div class="row xs t-muted" style="margin-top:14px;gap:6px">${ic("building", 15)} Money goes to your bank (HDFC •• 2210) within 24 hours</div>
    <button class="btn btn-ink" style="margin-top:16px" id="sb">Sell</button>`, mount: sh => {
      const draw = () => { $("#sg", sh).textContent = `${g.toFixed(4)} g`; $("#sa", sh).textContent = `You get ${inr(g * M.p * .97, 2)}`; $("#sr", sh).value = g; $("#sb", sh).textContent = `Sell for ${inr(g * M.p * .97)}` };
      $("#sr", sh).oninput = e => { g = +e.target.value; draw() };
      $$("[data-x]", sh).forEach(b => b.onclick = () => { g = +(own * b.dataset.x / 100).toFixed(4); draw() });
      $("#sb", sh).onclick = async () => { const b = $("#sb", sh); b.innerHTML = `<span class="spin"></span> Selling`; await wait(1100); const amt = Math.round(g * M.p * .97); if (m === "gold") S.gold -= g; else S.silver -= g;  addOrder({id: "SPS" + Date.now().toString().slice(-8), cat: "gold", t: `Sold ${M.short} · ${g.toFixed(4)} g`, s: "To HDFC •• 2210", amt, st: "Credited", vis: ["ph", M.ph]}); save(); markDirty(); closeSheet(() => go("success", {title: `${M.short} sold`, amount: amt, sub: `${g.toFixed(4)} g of ${M.n} at ${inr(M.p * .97, 2)}/g`, rows: [["Credited to", "HDFC Bank •• 2210"], ["Locker balance", `${(m === "gold" ? S.gold : S.silver).toFixed(4)} g`], ["Transaction ID", rid("SPG")], ["Arrives", "Within 24 hours"]], primaryGo: "back()"})) };
      draw();
    }});
}
