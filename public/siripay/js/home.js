/* Home, search, services, offers, deal, notifications, sheets */
const BANNERS = [
  {tag:"NEW ON SIRIPAY", t:"Myntra gift card", s:"Flat 3.5% off · Instant", cta:"Buy now", art:"myntra", bg:"linear-gradient(135deg,#2A1471,#5B2BE0)", go:"go('brand',{id:'myntra'})"},
  {tag:"EXCLUSIVE · TODAY", t:"Amazon extra 5% off", s:"Max ₹250 · min ₹1,000", cta:"Grab it", art:"amazon", bg:"linear-gradient(135deg,#3B2A0B,#A0711E)", go:"go('brand',{id:'amazon'})"},
  {tag:"TRAVEL", t:"₹500 off flights", s:"Domestic · min ₹4,000", cta:"Search flights", art:"makemytrip", bg:"linear-gradient(135deg,#0F2E5A,#2F6FD0)", go:"go('flights')"},
  {tag:"GOLD & SILVER", t:"5% extra coins on gold", s:"Buy 24K from ₹10", cta:"Invest now", art:"taj", bg:"linear-gradient(135deg,#1E1046,#7A4DF2)", go:"go('metal',{m:'gold'})"},
];
function midnightLeft() { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const s = Math.floor((m - n) / 1000); return [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(x => String(x).padStart(2, "0")) }

R.home = () => {
  const ups = [
    {ph:"electricity", t:"BSES Rajdhani", d:"Due 24 Dec", a:2340, go:"go('bill',{k:'electricity'})"},
    {ph:"mobile", t:"Jio · 98765 43210", d:"Expires in 3 days", a:299, go:"go('mobile')"},
    {ph:"creditcard", t:"HDFC credit card", d:"Due 27 Dec", a:12480, go:"go('bill',{k:'creditcard'})"},
  ];
  const html = `${sb()}
  <div class="home-h">${avatarHtml()}<img class="wm" src="assets/wordmark.png" alt="SiriPay" style="margin-left:2px"><span style="flex:1"></span>
    <button class="ibtn" onclick="go('search')" aria-label="Search">${ic("search", 19)}</button>
    <button class="wallet-chip" onclick="walletSheet()">${ic("wallet", 16, "#fff")} ${inr(S.wallet)}</button>
    <button class="ibtn" onclick="go('notifs')" aria-label="Notifications">${ic("bell", 19)}${S.notifs.some(n => n.unread) ? `<span class="dot"></span>` : ""}</button>
  </div>
  <div class="scroll" id="hs">
    <div class="stack" id="stack">${BANNERS.map((b, i) => `<div class="bn" data-i="${i}" style="background:${b.bg}" onclick="${b.go}"><div class="shine" style="animation-delay:${i}s"></div><span class="tag">${b.tag}</span><h3>${b.t}</h3><p>${b.s}</p><span class="go">${b.cta}</span><img class="art" src="${IMG.c(b.art)}" alt=""></div>`).join("")}</div>
    <div class="pad">
      <div class="sec-h" style="margin-top:22px"><span class="h3">Explore</span><a onclick="go('services')">All services</a></div>
      <div class="bento">
        <div class="tile rv" style="grid-row:span 2;background-image:url(${IMG.p("mobile")})" onclick="rechargeSheet()"><span class="ib">${ic("phone", 17, "#fff")}</span><span class="ar">${ic("chevR", 14)}</span><div class="tx"><b style="font-size:20px">Recharge<br>&amp; Bills</b><span>Mobile · Power · FASTag +15</span></div></div>
        <div class="tile rv" style="background-image:url(${IMG.p("gift")});animation-delay:.05s" onclick="go('store')"><span class="ib">${ic("gift", 17, "#fff")}</span><span class="ar">${ic("chevR", 14)}</span><div class="tx"><b>Gift cards</b><span>Up to 16% off</span></div></div>
        <div class="tile rv" style="background-image:url(${IMG.p("flights")});animation-delay:.1s" onclick="travelSheet()"><span class="ib">${ic("plane", 17, "#fff")}</span><span class="ar">${ic("chevR", 14)}</span><div class="tx"><b>Travel</b><span>Flights · Hotels · Experiences</span></div></div>
        <div class="tile rv" style="grid-column:span 2;background-image:url(${IMG.p("gold")});animation-delay:.15s" onclick="goldSheet()"><div class="tx" style="bottom:14px"><b>Gold &amp; Silver</b><span>24K ${inr(7842)}/g · Silver ₹96/g</span><div class="xs" style="color:#CDE9D6;margin-top:2px">▲ 0.82% today · buy from ₹10</div></div><span class="pill w" style="position:absolute;right:14px;bottom:16px;height:30px;padding:0 14px">Invest</span></div>
      </div>
      <div class="sec-h"><span class="h3">Upcoming payments</span><a onclick="toast('Reminders on','We\\'ll remind you 3 days before every due date','bell')">Manage</a></div>
      <div class="hscroll">${ups.map((u, i) => `<div class="card rv" style="width:220px;padding:12px;display:flex;gap:12px;align-items:center;animation-delay:${i * .06}s">${photo(u.ph, "width:52px;height:52px;border-radius:14px;flex:none")}<div style="flex:1;min-width:0"><div class="b small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${u.t}</div><div class="xs t-red b">${u.d}</div><div class="between" style="margin-top:4px"><b>${inr(u.a)}</b><button class="pill ink" onclick="${u.go}">Pay</button></div></div></div>`).join("")}</div>

      <div class="sec-h"><span class="h3">Deal of the day</span><span class="xs t-muted row" style="gap:4px">${ic("clock", 13)} Ends in <span class="cd" id="cd"></span></span></div>
      <div class="deal rv" onclick="go('deal')"><div class="shine"></div>
        <div class="row" style="gap:16px"><img src="${IMG.c("pvr")}" style="width:128px;border-radius:12px;transform:rotate(-6deg);box-shadow:0 12px 24px rgba(0,0,0,.4)"><div><span class="pill" style="background:#FFD88A;color:#3B2A0B">16% OFF</span><div class="h3" style="margin:8px 0 4px">PVR INOX ₹500</div><div class="small" style="color:#CBBFF2">Get it for <b style="color:#fff;font-size:18px">₹420</b></div></div></div>
      </div>

      <div class="sec-h"><span class="h3">Gift cards by category</span><a onclick="go('store')">500+ brands</a></div>
      <div class="hscroll">${GIFT_CATS.slice(0, 6).map((c, i) => `<div class="ph rv" style="width:150px;height:110px;background-image:url(${IMG.c(BRANDS.find(b => b.cat === c.k)?.id || "amazon")});animation-delay:${i * .05}s;cursor:pointer" onclick="go('store',{cat:'${c.k}'})"><div class="ph-l" style="background:linear-gradient(180deg,transparent 30%,rgba(18,10,46,.85))"><span class="pill w" style="align-self:flex-start;margin-bottom:auto">${c.k}</span><span>${c.up}</span></div></div>`).join("")}</div>

      <div class="sec-h"><span class="h3">Trips you'll love</span><a onclick="go('explore')">Explore</a></div>
      <div class="hscroll">${[["villa", "Goa", "₹3,280 night"], ["holidays", "Kerala", "₹6,100 night"], ["resort", "Maldives", "₹54,999 · 4N"], ["hotels", "Udaipur", "₹5,400 night"]].map(([p, n, s], i) => photo(p, `width:150px;height:190px;cursor:pointer;animation-delay:${i * .05}s`, `<div class="ph-l"><b>${n}</b><span>${s}</span></div>`, "rv")).join("").replace(/class="ph rv"/g, `class="ph rv" onclick="go('hotels')"`)}</div>

      <div class="sec-h"><span class="h3">Offers for you</span><a onclick="go('offers')">See all</a></div>
      <div class="hscroll">${OFFERS.slice(1, 5).map(o => `<div class="card" style="width:240px;padding:14px;cursor:pointer" onclick="offerGo(${JSON.stringify(o.go).replace(/"/g, "'")})"><div class="row"><span class="ico-box">${ic(o.ic, 20)}</span><div class="b small" style="flex:1">${o.t}</div></div><div class="xs t-muted" style="margin:8px 0 10px">${o.s}</div><span class="pill">${ic("check", 12, "#5B2BE0", 2.4)} Auto-applied</span></div>`).join("")}</div>

      <div class="card rv" style="margin-top:22px;padding:16px;display:flex;align-items:center;gap:14px;background:linear-gradient(135deg,#FFF8E6,#FFEFD0);border-color:#F3E3B5;cursor:pointer" onclick="go('refer')"><span style="font-size:0">${coinIc(40)}</span><div style="flex:1"><div class="b">Refer &amp; earn up to ₹500</div><div class="xs" style="color:#7A5A1A">Friends get 2% extra off their first purchase</div></div>${ic("chevR", 18, "#7A5A1A")}</div>

      <div class="sec-h"><span class="h3">Coming soon</span></div>
      <div class="grid3">${SERVICES.soon.map(s => `<div class="ph g-tile" style="background-image:url(${IMG.p(s.ph)})" onclick="notifyMe('${s.k}','${s.n}')"><div class="ph-l" style="background:linear-gradient(180deg,rgba(18,10,46,.25),rgba(18,10,46,.85))"><span class="pill w" style="align-self:flex-start;margin-bottom:auto;height:20px;font-size:10px">${S.notifyMe[s.k] ? "✓ Notified" : "Soon"}</span><b>${s.n}</b></div></div>`).join("")}</div>
      <div style="height:28px"></div>
    </div>
  </div>`;
  return {html, nav: "home", mount: el => {
    // stacked banners
    const cards = $$(".bn", el); let cur = 0, auto;
    const lay = () => cards.forEach((c, i) => { const d = (i - cur + cards.length) % cards.length; c.style.zIndex = 10 - d; c.style.transform = d === 0 ? "none" : `translateY(${d * 10}px) scale(${1 - d * .05})`; c.style.opacity = d > 2 ? 0 : 1; c.style.filter = d ? `brightness(${1 - d * .12})` : "none"; c.style.pointerEvents = d ? "none" : "auto" });
    const next = (dir = 1) => { cur = (cur + dir + cards.length) % cards.length; lay() };
    const start = () => { clearInterval(auto); auto = setInterval(() => { if (!el.isConnected) return clearInterval(auto); next() }, 3800) };
    lay(); start();
    let x0 = null, moved = false; const st = $("#stack", el);
    st.addEventListener("pointerdown", e => { x0 = e.clientX; moved = false });
    st.addEventListener("pointermove", e => { if (x0 == null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 8) { moved = true; cards[cur].style.transition = "none"; cards[cur].style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)` } });
    const end = e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; cards[cur].style.transition = ""; if (Math.abs(dx) > 60) { cards[cur].style.transform = `translateX(${dx > 0 ? 400 : -400}px)`; setTimeout(() => next(dx > 0 ? -1 : 1), 160); start() } else lay() };
    st.addEventListener("pointerup", end); st.addEventListener("pointerleave", end);
    st.addEventListener("click", e => { if (moved) { e.stopPropagation(); e.preventDefault() } }, true);
    // countdown
    const cd = $("#cd", el); const t = () => { if (!el.isConnected) return clearInterval(ci); const [h, m, s] = midnightLeft(); cd.innerHTML = `<i>${h}</i>:<i>${m}</i>:<i>${s}</i>` }; const ci = setInterval(t, 1000); t();
    // first-time welcome / exclusive hanging banner
    if (S.welcome) { S.welcome = false; save(); setTimeout(welcomeBanner, 700) }
    else if (!sessionStorage.getItem("hangShown")) { try { sessionStorage.setItem("hangShown", 1) } catch (e) {} setTimeout(exclusiveBanner, 1400) }
  }};
};
function offerGo(g) { const [k, a] = g; ({brand: () => go("brand", {id: a}), mobile: () => go("mobile"), metal: () => go("metal", {m: a}), flights: () => go("flights"), bill: () => go("bill", {k: a}), venue: () => go("venue", {id: a})})[k]() }
function notifyMe(k, n) { S.notifyMe[k] = !S.notifyMe[k]; save(); toast(S.notifyMe[k] ? `We'll notify you` : "Notification removed", S.notifyMe[k] ? `${n} is coming to SiriPay soon` : n, "bell"); refresh() }

function welcomeBanner() {
  hang({bg: "linear-gradient(160deg,#5B2BE0,#2A1471)", onCta: () => go("store"), html: `
    <div class="cap" style="color:#CBBFF2">Account created</div>
    <div style="width:76px;height:76px;border-radius:50%;background:#fff;display:grid;place-items:center;margin:16px auto">${ic("check", 38, "#5B2BE0", 2.6)}</div>
    <div class="h2">Welcome, ${esc(S.user.name.split(" ")[0])}!</div><div class="small" style="color:#CBBFF2;margin:4px 0 16px">Your account is ready</div>
    <div class="row" style="background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:16px;padding:12px;text-align:left">${coinIc(30)}<div><b class="small">50 coins + extra 2% off</b><div class="xs" style="color:#CBBFF2">Applied automatically on your first order</div></div></div>
    <button class="btn btn-w" data-cta style="margin-top:16px;height:48px;box-shadow:none">Start exploring</button>`});
}
function exclusiveBanner() {
  if (stack[stack.length - 1]?.name !== "home") return;
  hang({bg: "linear-gradient(160deg,#8A6116,#3B2A0B)", onCta: () => go("brand", {id: "amazon"}), html: `
    <span class="pill" style="background:#FFD88A;color:#3B2A0B">EXCLUSIVE · TODAY ONLY</span>
    <div class="h2" style="margin:10px 0 14px">Amazon Gift Card</div>
    <img src="${IMG.c("amazon")}" style="width:190px;margin:0 auto;border-radius:14px;transform:rotate(-6deg);box-shadow:0 16px 30px rgba(0,0,0,.45)">
    <div style="font-size:28px;font-weight:800;color:#FFD88A;margin-top:18px;letter-spacing:-.6px">Extra 5% off</div><div class="xs" style="opacity:.75">Max ₹250 · min purchase ₹1,000 · auto-applied</div>
    <button class="btn btn-w" data-cta style="margin-top:16px;height:48px;box-shadow:none">Grab the offer</button>`});
}

/* ---- sheets from home tiles ---- */
function tileGrid(items, cb) { return `<div class="grid3">${items.map((s, i) => `<div class="ph g-tile rv" style="background-image:url(${IMG.p(s.ph)});animation-delay:${i * .03}s" onclick="${cb(s)}"><span class="ib">${ic(s.ic, 15, "#fff")}</span><div class="ph-l"><b style="font-size:13px">${s.n}</b>${s.s ? `<span>${s.s}</span>` : ""}</div></div>`).join("")}</div>` }
const svcGo = s => s.k === "mobile" ? "sheetGo('mobile')" : s.k === "fastag" ? "sheetGo('fastag')" : BILLERS[s.k] ? `sheetGo('bill',{k:'${s.k}'})` : "";
function rechargeSheet() {
  sheet({title: "Recharge &amp; pay bills", sub: "Pick a service · bills via BBPS", body: `<div class="cap" style="margin:4px 0 10px">Recharge</div>${tileGrid(SERVICES.pay.filter(s => ["mobile", "dth", "fastag"].includes(s.k)), svcGo)}<div class="cap" style="margin:18px 0 10px">Pay bills</div>${tileGrid(SERVICES.pay.filter(s => ["electricity", "broadband", "gas", "water", "creditcard", "lpg"].includes(s.k)), svcGo)}<button class="btn btn-ink" style="margin-top:18px" onclick="sheetGo('bills')">View all ${SERVICES.pay.length} services</button>`});
}
function travelSheet() {
  sheet({title: "Where are you going?", sub: "Book flights, hotels, buses &amp; trains", body: `${tileGrid(SERVICES.travel, s => `sheetGo('${({flights: "flights", hotels: "hotels", bus: "transport", trains: "transport", holidays: "holidays", experiences: "experiences"})[s.k]}'${["bus", "trains"].includes(s.k) ? `,{m:'${s.k}'}` : ""})`)}<button class="btn btn-ink" style="margin-top:16px;justify-content:space-between;padding:0 18px" onclick="sheetGo('bookings')"><span class="row">${ic("history", 18, "#fff")} My bookings · ${S.bookings.filter(b => b.when === "up").length} upcoming</span>${ic("chevR", 18, "#fff")}</button><button class="btn btn-w" style="margin-top:10px" onclick="sheetGo('explore')">Explore stays &amp; ideas</button>`});
}
function goldSheet() {
  sheet({title: "Gold &amp; Silver", sub: "24K 999.9 gold · 999 silver · insured vaults", body: `<div class="grid" style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${[["gold", "Gold 24K", inr(7842.15, 2) + "/g", "▲ 0.82% today", S.gold.toFixed(3) + " g"], ["silver", "Silver 999", "₹96.40/g", "▲ 1.14% today", S.silver.toFixed(2) + " g"]].map(([m, n, p, d, o]) => `<div class="ph" style="height:180px;background-image:url(${IMG.p(m)});cursor:pointer" onclick="sheetGo('metal',{m:'${m}'})"><div class="ph-l" style="background:linear-gradient(180deg,rgba(0,0,0,.2),rgba(0,0,0,.85))"><b style="margin-bottom:auto">${n}</b><b style="font-size:20px">${p}</b><span style="color:#B9F0CB">${d}</span><span style="color:#ddd">You own ${o}</span><span class="pill w" style="justify-content:center;margin-top:8px">Buy ${m}</span></div></div>`).join("")}</div>
  <button class="btn btn-ink" style="margin-top:14px;justify-content:space-between;padding:0 18px" onclick="closeSheet(sipSheet)"><span style="text-align:left"><span class="row">${ic("clock", 18, "#fff")} Daily SIP from ₹10</span></span>${ic("chevR", 18, "#fff")}</button>
  <button class="btn btn-w" style="margin-top:10px;justify-content:space-between;padding:0 18px" onclick="sheetGo('metal',{m:'gold'})"><span class="row">${ic("lock", 18)} Open my locker · ${inr(S.gold * 7842.15 + S.silver * 96.4)}</span>${ic("chevR", 18)}</button>`});
}
function walletSheet() {
  sheet({title: "SiriPay wallet", sub: "Use it on any payment in the app", body: `
    <div style="border-radius:22px;padding:20px;color:#fff;background:linear-gradient(135deg,#16112A,#2A1471)"><div class="small" style="opacity:.7">Balance</div><div style="font-size:34px;font-weight:700;letter-spacing:-1px">${inr(S.wallet, 2)}</div><div class="row xs" style="margin-top:8px;opacity:.85">${coinIc(18)} ${S.coins} SiriPay Coins · worth ${inr(S.coins / 10)}</div></div>
    <div class="cap" style="margin:18px 0 10px">Add money</div>
    <div class="grid4">${[500, 1000, 2000, 5000].map(a => `<button class="chip" style="justify-content:center" onclick="addMoney(${a})">+${inr(a)}</button>`).join("")}</div>
    <div class="card list" style="margin-top:16px"><div class="li" onclick="sheetGo('history')">${ic("history", 20, "#3A3550")}<div class="grow"><div class="tt">Wallet &amp; coins history</div></div>${ic("chevR", 18, "#A29DB3")}</div><div class="li" onclick="closeSheet(coinsSheet)">${coinIc(22)}<div class="grow"><div class="tt">SiriPay Coins</div><div class="st">1 coin = ₹0.10</div></div>${ic("chevR", 18, "#A29DB3")}</div></div>`});
}
function addMoney(a) {
  closeSheet(() => pay({amount: a, sub: "Add money to SiriPay wallet", coinWhy: "Wallet top-up", useWallet: false, onSuccess: r => {
    S.wallet += a; addLedger("Money added", "Wallet top-up", a, "wallet");
    go("success", {title: "Money added", amount: a, sub: `New balance ${inr(S.wallet)}`, rows: [["Paid via", r.via], ["Transaction ID", rid("TX")]], coins: r.coins}, {replace: true});
  }}));
}
function coinsSheet() {
  sheet({title: "SiriPay Coins", sub: "Earn on every payment · 1 coin = ₹0.10", body: `
    <div class="card p16" style="text-align:center"><div class="cap">Balance</div><div class="row" style="justify-content:center;margin:8px 0;font-size:34px;font-weight:700">${coinIc(34)} ${S.coins}</div><div class="xs t-muted">Worth ${inr(S.coins / 10)} · used automatically in cart</div></div>
    <div class="cap" style="margin:18px 0 10px;text-align:center">Earn more</div>
    <div style="border-radius:20px;padding:16px;background:linear-gradient(135deg,#2A1471,#5B2BE0);color:#fff"><div class="between"><b>Unlock 500 bonus coins</b>${ic("lock", 16, "#fff")}</div><div style="height:6px;border-radius:3px;background:rgba(255,255,255,.2);margin:12px 0 8px;overflow:hidden"><div style="width:38%;height:100%;background:#FFD88A;border-radius:3px;animation:grow 1s .2s both"></div></div><div class="between xs" style="opacity:.8"><span>₹1,900 of ₹5,000 spent</span><span>Before 31 Dec</span></div></div>
    <div class="card list" style="margin-top:12px">${[["phone", "Recharge & bills", "1% back"], ["gift", "Gift cards", "Up to 2% back"], ["plane", "Flights & hotels", "Up to 8% back"]].map(([i, t, v]) => `<div class="li" style="cursor:default">${ic(i, 20, "#3A3550")}<div class="grow tt" style="font-weight:500">${t}</div><b class="t-p small">${v}</b></div>`).join("")}</div>`});
}
function sipSheet() {
  let amt = 50;
  sheet({title: "Daily gold SIP", sub: "Auto-invest every day · pause anytime", body: `
    <div style="text-align:center;font-size:40px;font-weight:700;letter-spacing:-1px;margin:6px 0" id="sipA">₹50<span class="small t-muted" style="font-weight:500">/day</span></div>
    <div class="grid4" style="margin:10px 0 16px">${[10, 50, 100, 500].map(a => `<button class="chip ${a === 50 ? "on" : ""}" style="justify-content:center" data-a="${a}">₹${a}</button>`).join("")}</div>
    <div class="card p16 small"><div class="kv"><span>Every month</span><b id="sipM">${inr(1500)}</b></div><div class="kv"><span>Starts</span><b>Tomorrow, 9:00 AM</b></div><div class="kv"><span>Pay via</span><b>UPI AutoPay</b></div></div>
    <button class="btn btn-gold" style="margin-top:16px" id="sipGo">Start SIP</button>`, mount: sh => {
      $$("[data-a]", sh).forEach(b => b.onclick = () => { $$("[data-a]", sh).forEach(x => x.classList.remove("on")); b.classList.add("on"); amt = +b.dataset.a; $("#sipA", sh).innerHTML = `₹${amt}<span class="small t-muted" style="font-weight:500">/day</span>`; $("#sipM", sh).textContent = inr(amt * 30) });
      $("#sipGo", sh).onclick = () => { S.sip = amt; save(); closeSheet(() => { toast("Daily SIP started", `₹${amt} in 24K gold every day from tomorrow`, "coin"); confetti(40) }) };
    }});
}
function assistant() {
  const sug = [["phone", "Recharge my Jio number", "go('mobile')"], ["bolt", "Pay my electricity bill", "go('bill',{k:'electricity'})"], ["plane", "Flights to Goa this week", "go('flights')"], ["coin", "Buy gold for ₹100", "go('buymetal',{m:'gold',amt:100})"], ["gift", "Send a birthday gift", "go('giftcreate',{occ:'Birthday'})"], ["spa", "Book a spa near me", "go('experiences',{cat:'Spa'})"]];
  sheet({title: "Hi " + esc(S.user.name.split(" ")[0]) + ", how can I help?", sub: "Ask anything or pick a shortcut", body: `
    <div class="search" style="margin-bottom:14px">${ic("sparkle", 19, "#5B2BE0")}<input id="asq" placeholder="e.g. recharge 299, gold, flights"><button onclick="toast('Listening…','Speak now','mic')">${ic("mic", 19)}</button></div>
    <div class="card list">${sug.map(([i, t, g]) => `<div class="li" onclick="closeSheet(()=>${g.replace(/"/g, "&quot;")})"><span class="ico-box">${ic(i, 19)}</span><div class="grow tt" style="font-weight:500">${t}</div>${ic("chevR", 18, "#A29DB3")}</div>`).join("")}</div>`, mount: sh => {
      $("#asq", sh).addEventListener("keydown", e => { if (e.key === "Enter") { const q = e.target.value; closeSheet(() => go("search", {q})) } });
    }});
}

/* ---- search ---- */
function searchIndex() {
  const out = [];
  BRANDS.forEach(b => out.push({v: "Gift cards", t: b.name + " gift card", s: `${b.cat} · save ${b.off}%`, img: IMG.c(b.id), go: `go('brand',{id:'${b.id}'})`}));
  SERVICES.pay.forEach(s => out.push({v: "Bills", t: s.n, s: "Recharge & bills", img: IMG.p(s.ph), go: svcGo(s).replace("sheetGo", "go")}));
  [["Airtel prepaid", "Mobile recharge", "mobile", "go('mobile')"], ["Jio prepaid", "Mobile recharge", "mobile", "go('mobile')"], ["Airtel Xstream Fiber", "Broadband bill", "broadband", "go('bill',{k:'broadband'})"], ["Airtel Digital TV", "DTH recharge", "dth", "go('bill',{k:'dth'})"]].forEach(([t, s, p, g]) => out.push({v: "Bills", t, s, img: IMG.p(p), go: g}));
  SERVICES.travel.forEach(s => out.push({v: "Travel", t: s.n, s: s.s, img: IMG.p(s.ph), go: `go('${({flights: "flights", hotels: "hotels", bus: "transport", trains: "transport", holidays: "holidays", experiences: "experiences"})[s.k]}'${["bus", "trains"].includes(s.k) ? `,{m:'${s.k}'}` : ""})`}));
  CITIES.forEach(c => out.push({v: "Travel", t: `Flights to ${c.n}`, s: `${c.c} · ${c.a} airport`, img: IMG.p("flights"), go: `go('flights',{to:'${c.c}'})`}));
  HOTELS.forEach(h => out.push({v: "Travel", t: h.n, s: `Hotel · ${h.city} · ${inr(h.p)}/night`, img: IMG.p(h.ph), go: `go('hotel',{id:'${h.id}'})`}));
  VENUES.forEach(x => out.push({v: "Experiences", t: x.n, s: x.s, img: IMG.p(x.ph), go: `go('venue',{id:'${x.id}'})`}));
  out.push({v: "Gold", t: "Digital gold 24K", s: "From ₹10 · ₹7,842/g", img: IMG.p("gold"), go: "go('metal',{m:'gold'})"}, {v: "Gold", t: "Digital silver 999", s: "From ₹10 · ₹96.40/g", img: IMG.p("silver"), go: "go('metal',{m:'silver'})"});
  return out;
}
R.search = p => {
  const html = `${sb()}<div class="row" style="padding:6px 16px 10px"><div class="search" style="flex:1;box-shadow:inset 0 0 0 2px #5B2BE0">${ic("search", 19)}<input id="q" placeholder="Search brands, bills, flights, gold…" value="${esc(p.q || "")}" autocomplete="off"><button id="qx" style="display:none">${ic("x", 16)}</button></div><button class="b t-p small" onclick="back()">Cancel</button></div>
  <div class="pad"><div class="chips" id="qc"></div></div>
  <div class="scroll"><div class="pad" id="qr"></div></div>`;
  return {html, mount: el => {
    const all = searchIndex(); let vert = "All";
    const q = $("#q", el), res = $("#qr", el), chips = $("#qc", el);
    const run = () => {
      const s = q.value.trim().toLowerCase(); $("#qx", el).style.display = s ? "" : "none";
      if (!s) {
        chips.innerHTML = "";
        res.innerHTML = `<div class="cap" style="margin:14px 0 10px">Trending searches</div><div style="display:flex;flex-wrap:wrap;gap:8px">${["Electricity bill", "Flights to Goa", "Gold", "Myntra", "Jio recharge", "Spa", "Amazon", "FASTag"].map(t => `<button class="chip" onclick="$('#q').value='${t}';$('#q').dispatchEvent(new Event('input'))">${ic("trend", 14)} ${t}</button>`).join("")}</div>
        <div class="cap" style="margin:24px 0 10px">Popular brands</div><div class="grid4">${["amazon", "myntra", "swiggy", "pvr", "flipkart", "starbucks", "ajio", "zomato"].map(b => `<button onclick="go('brand',{id:'${b}'})" style="display:flex;flex-direction:column;gap:6px;align-items:center">${cardImg(b, "")}<span class="xs">${brand(b).short || brand(b).name}</span></button>`).join("")}</div>`;
        return;
      }
      const words = s.split(/\s+/);
      const hits = all.filter(r => words.every(w => (r.t + " " + r.s + " " + r.v).toLowerCase().includes(w)));
      const counts = {}; hits.forEach(h => counts[h.v] = (counts[h.v] || 0) + 1);
      const verts = ["All", ...Object.keys(counts)];
      if (!verts.includes(vert)) vert = "All";
      chips.innerHTML = verts.map(v => `<button class="chip ${v === vert ? "on" : ""}" data-v="${v}">${v} <span class="n">${v === "All" ? hits.length : counts[v]}</span></button>`).join("");
      $$("[data-v]", chips).forEach(c => c.onclick = () => { vert = c.dataset.v; run() });
      const shown = hits.filter(h => vert === "All" || h.v === vert);
      if (!shown.length) { res.innerHTML = `<div class="empty">${ic("search", 34, "#C9C4D6")}<div class="b" style="margin:12px 0 4px;color:var(--ink)">No results for "${esc(q.value)}"</div><div class="small">Try a brand, a bill or a city</div></div>`; return }
      const hl = t => esc(t).replace(new RegExp("(" + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "ig"), `<b class="t-p">$1</b>`);
      const groups = {}; shown.forEach(h => (groups[h.v] = groups[h.v] || []).push(h));
      res.innerHTML = Object.entries(groups).map(([g, items]) => `<div class="cap" style="margin:16px 0 6px">${g}</div>${items.slice(0, 8).map(h => `<div class="li" style="padding:10px 0" onclick="${h.go}"><img src="${h.img}" style="width:48px;height:36px;border-radius:9px;object-fit:cover"><div class="grow"><div class="tt" style="font-weight:500">${hl(h.t)}</div><div class="st">${esc(h.s)}</div></div>${ic("chevR", 16, "#C9C4D6")}</div>`).join("")}`).join("");
    };
    q.oninput = run; $("#qx", el).onclick = () => { q.value = ""; run(); q.focus() };
    run(); setTimeout(() => q.focus(), 400);
  }};
};

R.services = () => {
  const sec = (t, items, cb) => `<div class="sec-h"><span class="h3">${t}</span></div>${tileGrid(items, cb)}`;
  const html = `${sb()}${hdr("All services")}<div class="scroll"><div class="pad">
    ${sec("Shop &amp; save", SERVICES.shop, s => ({giftcards: "go('store')", offers: "go('offers')", gold: "go('metal',{m:'gold'})", cashback: "go('offers')", dining: "go('experiences',{cat:'Dining'})"})[s.k])}
    ${sec("Pay &amp; recharge", SERVICES.pay, s => svcGo(s).replace("sheetGo", "go"))}
    ${sec("Travel", SERVICES.travel, s => `go('${({flights: "flights", hotels: "hotels", bus: "transport", trains: "transport", holidays: "holidays", experiences: "experiences"})[s.k]}'${["bus", "trains"].includes(s.k) ? `,{m:'${s.k}'}` : ""})`)}
    <div class="sec-h"><span class="h3">Coming soon</span></div><div class="grid3">${SERVICES.soon.map(s => `<div class="ph g-tile" style="background-image:url(${IMG.p(s.ph)})" onclick="notifyMe('${s.k}','${s.n}')"><div class="ph-l"><span class="pill w" style="align-self:flex-start;margin-bottom:auto;height:20px;font-size:10px">${S.notifyMe[s.k] ? "✓ Notified" : "Soon"}</span><b style="font-size:13px">${s.n}</b></div></div>`).join("")}</div>
    <div style="height:30px"></div></div></div>`;
  return {html};
};

R.offers = () => {
  const html = `${sb()}${hdr("Offers")}<div class="pad"><div class="chips" id="oc">${["All", "Gift cards", "Recharge", "Travel", "Gold"].map((c, i) => `<button class="chip ${i ? "" : "on"}" data-c="${c}">${c}</button>`).join("")}</div></div><div class="scroll"><div class="pad" id="ol" style="padding-top:14px"></div></div>`;
  return {html, nav: "home", mount: el => {
    const draw = c => {
      const f = OFFERS.filter(o => c === "All" || o.c === c);
      $("#ol", el).innerHTML = f.map((o, i) => o.featured ? `<div class="deal rv" style="margin-bottom:12px" onclick="offerGo(${JSON.stringify(o.go).replace(/"/g, "'")})"><div class="shine"></div><span class="pill w">FEATURED</span><div style="font-size:34px;font-weight:800;margin-top:8px">${o.t}</div><div class="small" style="opacity:.8">${o.s}</div><div class="xs" style="opacity:.6;margin-top:10px">Valid till ${o.till}</div><img src="${IMG.c(o.art)}" style="position:absolute;right:-10px;top:30px;width:140px;border-radius:12px;transform:rotate(-8deg)"></div>`
        : `<div class="card rv" style="padding:14px;margin-bottom:10px;display:flex;gap:14px;cursor:pointer;animation-delay:${i * .04}s" onclick="offerGo(${JSON.stringify(o.go).replace(/"/g, "'")})"><span class="ico-box">${ic(o.ic, 20)}</span><div style="flex:1"><div class="b small">${o.t}</div><div class="xs t-muted" style="margin:3px 0 8px">${o.s}</div><span class="pill">${ic("check", 12, "#5B2BE0", 2.4)} Auto-applied</span></div>${ic("chevR", 18, "#C9C4D6")}</div>`).join("") || `<div class="empty">No offers here right now</div>`;
    };
    $$("[data-c]", el).forEach(b => b.onclick = () => { $$("[data-c]", el).forEach(x => x.classList.remove("on")); b.classList.add("on"); draw(b.dataset.c) });
    draw("All");
  }};
};

R.deal = () => {
  const html = `<div style="position:absolute;inset:0;background:radial-gradient(120% 70% at 50% 20%,#5B2BE0,#1E1046 60%,#120A2E)"></div>${sb(true)}
  <div class="hdr" style="position:relative"><button class="ibtn glass" onclick="back()">${ic("x", 18)}</button><span style="flex:1"></span><span class="pill w">DEAL OF THE DAY</span></div>
  <div class="scroll" style="position:relative;color:#fff;text-align:center"><div class="pad">
    <div class="small" style="opacity:.7;margin-top:10px">You unlocked</div><div style="font-size:36px;font-weight:800;color:#FFD88A;letter-spacing:-1px">₹80 off</div>
    <div class="flipcard" style="margin:24px auto 0;width:280px"><div class="inner" id="fc"><img src="${IMG.c("pvr")}" style="width:280px;border-radius:18px;box-shadow:0 30px 60px rgba(0,0,0,.5);animation:tickIn .7s var(--spring)"></div></div>
    <div class="row" style="justify-content:space-around;margin:26px 0 18px"><div><div class="xs" style="opacity:.6">Card value</div><div class="h2">₹500</div></div><div style="width:1px;height:40px;background:rgba(255,255,255,.2)"></div><div><div class="xs" style="opacity:.6">You pay</div><div class="h2" style="color:#FFD88A">₹420</div></div></div>
    <div class="pill" style="background:rgba(255,255,255,.1);color:#fff;height:34px;padding:0 16px">${ic("clock", 14, "#fff")} Ends in <span class="cd" id="dcd"></span></div>
    <div class="grid3" style="margin-top:22px;text-align:left">${[["clock", "Valid", "6 months"], ["send", "Delivery", "Instant"], ["info", "Use at", "PVR app &amp; web"]].map(([i, a, b]) => `<div style="background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:12px">${ic(i, 16, "#CBBFF2")}<div class="xs" style="opacity:.6;margin-top:8px">${a}</div><div class="small b">${b}</div></div>`).join("")}</div>
  </div></div>
  <div class="cta" style="background:none"><button class="btn btn-w" onclick="buyNow('pvr',500)">Get it for ₹420</button><div class="xs" style="color:#CBBFF2;text-align:center;margin-top:10px">Instant delivery · Terms apply</div></div>`;
  return {html, dark: true, mount: el => { const c = $("#dcd", el); const t = () => { if (!el.isConnected) return clearInterval(i); const [h, m, s] = midnightLeft(); c.textContent = `${h}:${m}:${s}` }; const i = setInterval(t, 1000); t() }};
};

R.notifs = () => {
  const html = `${sb()}${hdr("Notifications", {right: `<button class="link small" onclick="S.notifs.forEach(n=>n.unread=false);save();refresh();markDirty()">Mark all read</button>`})}
  <div class="scroll"><div class="pad"><div class="card list">${S.notifs.map((n, i) => `<div class="li rv" style="animation-delay:${i * .04}s" onclick="S.notifs[${i}].unread=false;save();markDirty();${n.go[0] === "mycards" ? "go('mycards')" : n.go[0] === "bookings" ? "go('bookings')" : `offerGo(${JSON.stringify(n.go).replace(/"/g, "'")})`}"><span class="ico-box">${ic(n.ic, 19)}</span><div class="grow"><div class="tt" style="${n.unread ? "" : "font-weight:500"}">${n.t}</div><div class="st">${n.s}</div></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px"><span class="xs t-faint">${n.ago}</span>${n.unread ? `<span class="notif-dot"></span>` : ""}</div></div>`).join("")}</div></div></div>`;
  return {html};
};
