/* SiriPay AI - chat assistant with app connect (Blinkit, Swiggy, Uber...) */
/* Every gift-card brand that has its own app can be connected */
const HASLOGO = ["airindia", "ajio", "amazon", "bigbasket", "blinkit", "cleartrip", "croma", "decathlon", "flipkart", "myntra", "nykaa", "pvr", "starbucks", "swiggy", "taj", "uber", "zomato"];
const APPMETA = {
  blinkit: ["grocery", "Groceries in 10 minutes", "#F8CB46", "10 mins"], zepto: ["grocery", "Groceries in 10 minutes", "#5A1E8C", "10 mins"], bigbasket: ["grocery", "Monthly groceries", "#84C225", "Tomorrow, 7-9 AM"],
  swiggy: ["food", "Food delivery", "#FC8019", "32 mins"], zomato: ["food", "Food delivery &amp; dining", "#E23744", "35 mins"], dominos: ["food", "Pizza delivery", "#006491", "30 mins"],
  myntra: ["shop", "Fashion &amp; beauty", "#E8336B", "Tomorrow"], ajio: ["shop", "Fashion", "#2C4152", "2 days"], amazon: ["shop", "Shopping", "#232F3E", "Tomorrow"], flipkart: ["shop", "Shopping &amp; electronics", "#2874F0", "Tomorrow"],
  nykaa: ["shop", "Beauty &amp; wellness", "#FC2779", "2 days"], croma: ["shop", "Electronics", "#0B5C5C", "Tomorrow"], decathlon: ["shop", "Sports gear", "#0082C3", "2 days"],
  pvr: ["movie", "Movie tickets &amp; snacks", "#1A1A1A", ""], bookmyshow: ["movie", "Movies &amp; events", "#C4242B", ""], starbucks: ["cafe", "Order ahead at a store", "#00704A", "Ready in 8 mins"],
  uber: ["cab", "Cabs &amp; autos", "#000000", ""], makemytrip: ["travel", "Flights &amp; hotels", "#E7352B", ""], cleartrip: ["travel", "Flights &amp; hotels", "#FF6F00", ""], airindia: ["travel", "Flights", "#C8102E", ""],
  taj: ["stay", "Stays, dining &amp; spa", "#8A6A2F", ""], marriott: ["stay", "Hotel stays", "#8B1D2C", ""],
};
const AIAPPS = {};
BRANDS.forEach(b => { const m = APPMETA[b.id]; if (!m) return; AIAPPS[b.id] = {n: b.short || b.name, cat: m[0], d: m[1], color: m[2], eta: m[3], off: b.off, gc: b.id, img: HASLOGO.includes(b.id) ? `assets/l/${b.id}.png` : `assets/c/${b.id}.png`, cover: !HASLOGO.includes(b.id)} });
const CATNAME = {grocery: "Groceries", food: "Food", shop: "Shopping", movie: "Movies", cafe: "Cafés", cab: "Rides", travel: "Travel", stay: "Stays"};
const appLogo = (k, s = 36) => `<img class="applogo" src="${AIAPPS[k].img}" style="width:${s}px;height:${s}px;object-fit:${AIAPPS[k].cover ? "cover" : "contain"};${AIAPPS[k].cover ? "" : `padding:${Math.round(s * .1)}px`}" alt="${AIAPPS[k].n}">`;
const FOOD = {pizza: ["Farmhouse pizza, medium", 459], biryani: ["Hyderabadi chicken biryani", 349], burger: ["Crispy veg burger", 149], paneer: ["Paneer tikka", 289], dosa: ["Masala dosa", 129], noodle: ["Hakka noodles", 219], garlic: ["Garlic breadsticks", 109], coke: ["Coke 500 ml", 60], dessert: ["Choco lava cake", 109], thali: ["North Indian veg thali", 249]};
const SHOP = {sneaker: ["Nike Revolution 6 running shoes", 3695], shoe: ["Nike Revolution 6 running shoes", 3695], tshirt: ["Regular fit cotton t-shirt", 799], "t-shirt": ["Regular fit cotton t-shirt", 799], jeans: ["Levi's 511 slim jeans", 2399], headphone: ["boAt Rockerz 450 headphones", 1499], earbud: ["boAt Airdopes 141", 1099], lipstick: ["Maybelline SuperStay matte ink", 649], kurta: ["Cotton straight kurta", 1199], watch: ["Fastrack analog watch", 1995], bottle: ["Steel water bottle 1 L", 499], yoga: ["Yoga mat 6 mm", 999]};
const CAFE = {latte: ["Caffè latte, tall", 290], cappuccino: ["Cappuccino, tall", 290], coffee: ["Cold coffee, tall", 320], frappuccino: ["Java chip frappuccino", 360], croissant: ["Butter croissant", 230], muffin: ["Blueberry muffin", 210]};
const GROC = {milk: ["Amul Taaza toned milk 1 L", 68], bread: ["Harvest Gold white bread", 55], egg: ["Eggs, farm fresh (12)", 109], maggi: ["Maggi masala noodles (8 pack)", 112], banana: ["Banana robusta (6)", 54], onion: ["Onion 1 kg", 42], tomato: ["Tomato hybrid 1 kg", 38], curd: ["Amul Masti dahi 400 g", 35], dahi: ["Amul Masti dahi 400 g", 35], butter: ["Amul butter 100 g", 58], atta: ["Aashirvaad atta 5 kg", 265], rice: ["India Gate basmati 1 kg", 159], coke: ["Coca-Cola 750 ml", 40], chips: ["Lay's classic salted", 20], paneer: ["Amul paneer 200 g", 90], coffee: ["Nescafé Classic 50 g", 185], sugar: ["Madhur sugar 1 kg", 52], tea: ["Tata Tea Gold 250 g", 145], apple: ["Shimla apple (4)", 120], potato: ["Potato 1 kg", 35]};
if (!S.apps) S.apps = {swiggy: true, uber: true};
if (!S.chat) S.chat = [];
const aiConnected = () => Object.keys(AIAPPS).filter(k => S.apps[k]);

/* ---------- AI screen ---------- */
R.ai = p => {
  const empty = !S.chat.length;
  const html = `${sb()}<div class="hdr"><button class="ibtn" onclick="back()" aria-label="Back">${ic("chevL", 20)}</button><span style="width:38px;height:38px;border-radius:12px;background:#fff;display:grid;place-items:center;flex:none;box-shadow:0 6px 14px -6px rgba(91,43,224,.5)">${aiLogo(26)}</span><div style="flex:1"><div class="b">SiriPay AI</div><div class="xs t-muted">Your money &amp; shopping assistant</div></div><button class="ibtn" onclick="aiHistory()" aria-label="Chats">${ic("history", 19)}</button></div>
  <div class="scroll" id="cs">${empty ? aiWelcome() : `<div class="chatwrap" id="cw">${S.chat.map((m, i) => aiMsg(m, i)).join("")}</div>`}</div>
  <div style="padding:8px 16px 24px;flex:none;background:linear-gradient(180deg,rgba(247,246,250,0),var(--bg) 30%)"><div class="row" style="background:#fff;border-radius:28px;box-shadow:0 8px 24px -10px rgba(30,16,70,.25),inset 0 0 0 1px #EEEBF4;padding:6px 6px 6px 14px;gap:8px">
    <button onclick="toast('Attach','Share a bill photo or screenshot','paperclip')" aria-label="Attach">${ic("plus", 20, "#6E6982")}</button><input id="aq" placeholder="Ask SiriPay AI anything" style="flex:1;border:0;outline:0;font-size:15px;background:none;min-width:0" autocomplete="off">
    <button id="as" style="width:44px;height:44px;border-radius:50%;background:linear-gradient(145deg,#7A4DF2,#3F1AB3);display:grid;place-items:center;flex:none" aria-label="Send">${ic("mic", 20, "#fff")}</button></div></div>`;
  return {html, mount: el => {
    const q = $("#aq", el), b = $("#as", el);
    const upd = () => b.innerHTML = q.value.trim() ? ic("send", 19, "#fff") : ic("mic", 20, "#fff");
    q.oninput = upd; q.onkeydown = e => { if (e.key === "Enter" && q.value.trim()) { aiSend(q.value.trim()); q.value = ""; upd() } };
    b.onclick = () => { if (q.value.trim()) { aiSend(q.value.trim()); q.value = ""; upd() } else go("aivoice", {}, {anim: "up"}) };
    const sc = $("#cs", el); sc.scrollTop = sc.scrollHeight;
    if (p.ask) { const a = p.ask; p.ask = null; setTimeout(() => aiSend(a), 350) }
    if (S.aiPending && S.apps[S.aiPending.app]) { const a = S.aiPending.q; S.aiPending = null; save(); setTimeout(() => aiSend(a), 450) }
  }};
};
function aiWelcome() {
  const con = aiConnected();
  const sug = [["blinkit", "Order milk &amp; bread", "on Blinkit · save 2.5%", "Order milk, bread, eggs, Maggi and bananas on Blinkit"], [null, "Recharge Jio ₹299", "for my number", "Recharge my Jio with 299", "phone"], [null, "Pay electricity bill", "BSES · due 24 Dec", "Pay my electricity bill", "bolt"], ["uber", "Cab to the airport", "Fri 26 Dec, 4 AM", "Book a cab to the airport at 4 AM"]];
  return `<div class="pad" style="text-align:center;padding-top:14px"><div class="orb" style="width:104px;height:104px;margin:10px auto 0;animation:tickIn .6s var(--spring)">${aiLogo(66)}</div>
    <div class="h2 rv" style="margin-top:28px">Hi ${esc(S.user.name.split(" ")[0])}, how can I help?</div><div class="small t-muted rv" style="margin-top:4px">Shop, pay, book and save - just ask</div></div>
  <div class="pad"><div class="grid" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:20px">${sug.map(([k, a, b, q, i], n) => `<button class="card rv" style="padding:12px 14px;text-align:left;animation-delay:${n * .05}s" onclick="aiSend('${q}')">${k ? appLogo(k, 28) : `<span class="ico-box" style="width:28px;height:28px;border-radius:8px">${ic(i, 15)}</span>`}<div class="small b" style="margin-top:10px">${a}</div><div class="xs t-muted">${b}</div></button>`).join("")}</div>
    <div class="sec-h"><span class="h3" style="font-size:15px">Connected apps</span><a onclick="go('aiapps')">Manage</a></div>
    <div class="card row" style="padding:12px 14px;cursor:pointer" onclick="go('aiapps')">${con.map(k => appLogo(k, 38)).join("")}<span style="width:38px;height:38px;border-radius:11px;background:var(--pl);border:1.5px dashed #5B2BE0;display:grid;place-items:center;flex:none">${ic("plus", 18, "#5B2BE0")}</span><div style="flex:1;min-width:0"><div class="small b">Connect more</div><div class="xs t-muted">Blinkit, Zepto, Myntra &amp; more</div></div></div>
    <div class="row xs t-muted" style="justify-content:center;margin:18px 0 10px;gap:6px">${ic("shield", 14)} I never pay or place an order without your OK</div></div>`;
}
function aiMsg(m, i) {
  if (m.k === "me") return `<div class="msg-me">${esc(m.t)}</div>`;
  return `<div class="msg-ai"><span class="av">${aiLogo(20)}</span><div class="bd">${m.src ? `<span class="srcchip">${appLogo(m.src, 20).replace("applogo", "")} ${m.srcT}</span>` : ""}${m.t ? `<div class="tx">${m.t}</div>` : ""}${m.card ? aiCard(m.card, i) : ""}${m.qr ? `<div class="qr">${m.qr.map(([l, a, pr]) => `<button class="${pr ? "p" : ""}" onclick="${a.replace(/"/g, "&quot;")}">${l}</button>`).join("")}</div>` : ""}</div></div>`;
}
function aiPush(m) {
  S.chat.push(m); save();
  const el = stack[stack.length - 1]?.el; if (!el || stack[stack.length - 1].name !== "ai") return;
  let cw = $("#cw", el); if (!cw) { $("#cs", el).innerHTML = `<div class="chatwrap" id="cw"></div>`; cw = $("#cw", el) }
  cw.insertAdjacentHTML("beforeend", aiMsg(m, S.chat.length - 1));
  const sc = $("#cs", el); sc.scrollTo({top: sc.scrollHeight, behavior: "smooth"});
}
function aiTyping(on, label) {
  const el = stack[stack.length - 1]?.el; if (!el) return; const cw = $("#cw", el); if (!cw) return;
  $$(".tyrow", cw).forEach(x => x.remove());
  if (on) { cw.insertAdjacentHTML("beforeend", `<div class="msg-ai tyrow"><span class="av">${aiLogo(20)}</span><div class="bd">${label ? `<span class="srcchip" style="animation:rv .3s both">${label}</span>` : ""}<span class="typing"><i></i><i></i><i></i></span></div></div>`); const sc = $("#cs", el); sc.scrollTo({top: sc.scrollHeight, behavior: "smooth"}) }
}
async function aiSend(q) {
  aiPush({k: "me", t: q});
  const r = aiThink(q);
  aiTyping(true, r.working); await wait(r.delay || 900); aiTyping(false);
  for (const m of r.msgs) { aiPush({k: "ai", ...m}); await wait(250) }
}

/* intent understanding (demo) */
const CATALOG = {grocery: GROC, food: FOOD, shop: SHOP, cafe: CAFE};
const CATWORDS = {grocery: Object.keys(GROC).concat(["grocer", "sabzi", "kirana"]), food: Object.keys(FOOD).concat(["food", "dinner", "lunch", "hungry"]), shop: Object.keys(SHOP).concat(["buy", "shopping"]), cafe: Object.keys(CAFE), movie: ["movie", "film", "ticket", "show", "pushpa", "cinema"]};
const DEFAPP = {grocery: "blinkit", food: "swiggy", shop: "myntra", cafe: "starbucks", movie: "pvr"};
function aiPickItems(cat, s) {
  if (cat === "movie") return [{n: "Pushpa 2 · Gold class · 2 seats", p: 520, q: 1, fixed: true}, {n: "Large popcorn combo", p: 380, q: 1}];
  const cata = CATALOG[cat], items = [];
  s.replace(/(\d+)?\s*(?:kg|x|packs?|litres?|l|pair)?\s*([a-z-]+)/g, (m0, n, w) => { const key = Object.keys(cata).find(k => w.startsWith(k)); if (key && !items.find(i => i.n === cata[key][0])) items.push({n: cata[key][0], p: cata[key][1], q: +n && +n < 20 ? +n : (cat === "grocery" && key === "milk" ? 2 : 1)}); return m0 });
  if (!items.length) Object.keys(cata).slice(0, 3).forEach(k => items.push({n: cata[k][0], p: cata[k][1], q: 1}));
  return items;
}
function aiThink(q) {
  const s = q.toLowerCase();
  let app = Object.keys(AIAPPS).find(k => s.includes(k) || s.includes(AIAPPS[k].n.toLowerCase()));
  let cat = app ? AIAPPS[app].cat : Object.keys(CATWORDS).find(c => CATWORDS[c].some(w => s.includes(w)) && !/recharge|bill|flight|gold|cab|uber|airport/.test(s));
  if (cat && CATALOG[cat] || cat === "movie") {
    if (!app) app = Object.keys(AIAPPS).find(k => S.apps[k] && AIAPPS[k].cat === cat) || DEFAPP[cat];
    const A = AIAPPS[app];
    if (!S.apps[app]) return {msgs: [{t: `To do this on ${A.n} I need you to connect it once with your mobile number. You'll save ${A.off}% by paying with a ${A.n} gift card from SiriPay.`, card: {type: "connect", app, q}}]};
    const items = aiPickItems(cat, s);
    const noun = cat === "movie" ? "booking" : "cart";
    return {working: `${appLogo(app, 20).replace("applogo", "")} ${cat === "movie" ? "Finding seats on" : "Adding to your"} ${A.n}${cat === "movie" ? "" : " cart"}…`, delay: 1500, msgs: [{src: app, srcT: cat === "movie" ? `Held 2 seats on ${A.n} for 10 mins` : `Added ${items.length} item${items.length > 1 ? "s" : ""} to your ${A.n} cart`, card: {type: "cart", app, items}}, {t: `Pay with a ${A.n} gift card from SiriPay and save ${A.off}% on this ${noun}?`, qr: [["Checkout", "aiCheckout()", 1], ["Change something", `aiFocus('Add one more to my ${A.n} ${noun}')`]]}]};
  }
  if (/cab|uber|taxi|airport|ride/.test(s)) {
    if (!S.apps.uber) return {msgs: [{t: "Connect Uber once and I can book rides for you - paid with an Uber gift card to save 2%.", card: {type: "connect", app: "uber", q}}]};
    return {working: `${appLogo("uber", 20).replace("applogo", "")} Checking Uber…`, delay: 1300, msgs: [{src: "uber", srcT: "Checked Uber · 3 options", card: {type: "cab", sel: 0}}]};
  }
  if (/recharge|jio|airtel|prepaid|plan/.test(s)) { const amt = +(s.match(/\b(\d{2,4})\b/) || [])[1] || 299; const pl = PLANS.find(p => p.p === amt) || PLANS[0]; return {msgs: [{t: `Here's your recharge for ${fmtPhone(S.user.phone)} (your number).`, card: {type: "recharge", amt: pl.p}}]} }
  if (/bill|electric|bses|power/.test(s)) return {working: "Finding your latest bill…", delay: 1300, msgs: [{t: "Found it. Your BSES bill is due on 24 Dec.", card: {type: "bill"}}]};
  if (/flight|goa|trip|travel|hotel/.test(s)) return {working: "Searching flights and stays…", delay: 1500, msgs: [{t: "Here's a Goa plan for 26-28 Dec:", card: {type: "trip"}}]};
  if (/gold|silver/.test(s)) { const amt = +(s.match(/(\d{2,6})/) || [])[1] || 500; return {msgs: [{t: `24K gold is ${inr(METAL.gold.p, 2)}/g right now (▲ 0.82% today). ${inr(amt)} gets you ${(amt / METAL.gold.p).toFixed(4)} g.`, qr: [[`Buy gold for ${inr(amt)}`, `go('buymetal',{m:'gold',amt:${amt}})`, 1], ["Start a daily SIP", "sipSheet()"]]}]} }
  if (/gift|birthday|anniversary/.test(s)) return {msgs: [{t: "Let's make a gift. Pick a theme, add a card and share it on WhatsApp.", qr: [["Create a birthday gift", "go('giftcreate',{occ:'Birthday'})", 1], ["Browse gift cards", "go('store')"]]}]};
  if (/balance|wallet|coins|spent|saved/.test(s)) return {msgs: [{t: `You have <b>${S.coins.toLocaleString("en-IN")} SiriPay Coins</b> (worth ${inr(S.coins)}). Use them for the full amount on gift cards, or up to 10% on bills. You've saved <b>${inr(S.saved)}</b> so far.`, qr: [["How coins work", "coinsSheet()", 1], ["See history", "go('history')"]]}]};
  return {msgs: [{t: "I can recharge, pay bills, book travel, buy gold and order on your connected apps. Try one of these:", qr: [["Order groceries on Blinkit", "aiSend('Order milk, bread and eggs on Blinkit')"], ["Pay electricity bill", "aiSend('Pay my electricity bill')"], ["Recharge ₹299", "aiSend('Recharge my Jio with 299')"]]}]};
}
function aiFocus(t) { const i = $("#aq", stack[stack.length - 1].el); if (i) { i.value = t; i.focus(); i.dispatchEvent(new Event("input")) } }

/* action cards */
function aiCard(c, i) {
  if (c.type === "connect") { const a = AIAPPS[c.app]; return `<div class="acard" style="padding:14px"><div class="row">${appLogo(c.app, 44)}<div style="flex:1"><b>${a.n}</b><div class="xs t-muted">${a.d} · save ${a.off}%</div></div></div><button class="btn btn-p" style="height:44px;margin-top:12px;font-size:14px" onclick="aiConnect('${c.app}',${JSON.stringify(c.q).replace(/"/g, "&quot;")})">Connect ${a.n}</button></div>` }
  if (c.type === "cart") {
    const a = AIAPPS[c.app], sub = c.items.reduce((x, it) => x + it.p * it.q, 0), del = sub >= 499 ? 0 : 20;
    return `<div class="acard" ${c.done ? 'style="opacity:.75"' : ""}><div class="row" style="padding:12px 14px;border-bottom:1px solid #F0EEF5">${appLogo(c.app, 32)}<div style="flex:1"><b class="small">${a.cat === "movie" ? `Your ${a.n} booking` : `Your ${a.n} cart`}</b><div class="xs t-p b">${a.cat === "movie" ? "Today · 7:30 PM · PVR Logix, Noida" : a.cat === "cafe" ? `${a.eta} · Sector 18 store` : a.cat === "shop" ? `Delivery ${a.eta} · Home` : `Delivery in ${a.eta} · Home`}</div></div>${c.done ? `<span class="pill">Ordered</span>` : ""}</div>
      ${c.items.map((it, k) => `<div class="row" style="padding:9px 14px"><span style="width:34px;height:34px;border-radius:9px;background:#F3F1F8;display:grid;place-items:center;flex:none">${ic("bag", 16, "#6E6982")}</span><div style="flex:1;min-width:0"><div class="small b" style="font-size:12.5px">${it.n}</div><div class="xs t-muted">₹${it.p} each</div></div>${c.done ? `<span class="xs t-muted">× ${it.q}</span>` : `<div class="row" style="gap:0;background:#F3F1F8;border-radius:9px"><button style="width:28px;height:28px;display:grid;place-items:center" onclick="aiQty(${i},${k},-1)">${ic("minus", 13)}</button><b class="xs" style="width:16px;text-align:center">${it.q}</b><button style="width:28px;height:28px;display:grid;place-items:center" onclick="aiQty(${i},${k},1)">${ic("plus", 13)}</button></div>`}<b class="small" style="width:46px;text-align:right">₹${it.p * it.q}</b></div>`).join("")}
      <div class="between" style="padding:10px 14px 12px;border-top:1px dashed var(--pl2)"><span class="xs t-muted">${a.cat === "movie" ? "Incl. convenience fee" : `Items ₹${sub} + delivery ${del ? "₹" + del : "free"}`}</span><b style="font-size:17px">₹${sub + del}</b></div></div>`;
  }
  if (c.type === "paychoice") {
    const a = AIAPPS[c.app], save_ = Math.round(c.total * a.off / 100), payAmt = c.total - save_;
    return `<div class="acard" style="padding:12px">
      <div style="border-radius:16px;padding:12px;background:var(--pl);box-shadow:inset 0 0 0 1.5px #5B2BE0"><span class="pill" style="background:#5B2BE0;color:#fff;height:20px;font-size:9.5px">RECOMMENDED · SAVE ₹${save_}</span>
        <div class="row" style="margin-top:10px"><img src="${IMG.c(a.gc)}" style="width:86px;border-radius:9px;transform:rotate(-5deg);box-shadow:0 6px 14px rgba(0,0,0,.2)"><div><b class="small">${a.n} gift card</b><div class="xs t-muted">₹${c.total} value · instant</div><div class="b t-p" style="font-size:16px;margin-top:4px">You pay ₹${payAmt}</div><div class="xs b" style="color:#B7791F">+ ${Math.max(1, Math.round(payAmt / 100))} SiriPay Coins</div></div></div>
        <div class="xs b" style="color:var(--pd);margin-top:8px">Added to your ${a.n} balance, then used for this order</div></div>
      <div class="row" style="margin-top:10px;padding:10px 12px;border-radius:14px;box-shadow:inset 0 0 0 1px var(--pl2);cursor:pointer" onclick="toast('Opening ${a.n}','You can pay there without the saving','arrow')">${appLogo(c.app, 32)}<div style="flex:1"><div class="small b">Pay on ${a.n} directly</div><div class="xs t-muted">₹${c.total} · no savings</div></div>${ic("chevR", 16, "#A29DB3")}</div>
      ${c.done ? `<div class="pill" style="margin-top:10px;width:100%;justify-content:center;height:40px">${ic("check", 14, "#5B2BE0", 2.6)} Paid ₹${payAmt}</div>` : `<button class="btn btn-p" style="height:46px;margin-top:10px;font-size:14px" onclick="aiPayApp(${i})">Buy gift card &amp; pay ₹${payAmt}</button>`}</div>`;
  }
  if (c.type === "order") {
    const a = AIAPPS[c.app]; const steps = ["Placed", "Packed", "On the way", "Delivered"];
    return `<div class="acard"><div class="row" style="padding:14px;background:${a.color}">${appLogo(c.app, 40)}<div><div style="font-weight:800;font-size:16px;color:${c.app === "blinkit" ? "#1C1C1C" : "#fff"}">${c.cab ? "Ride booked!" : a.cat === "movie" ? "Tickets booked!" : "Order placed!"}</div><div class="small b" style="color:${c.app === "blinkit" ? "#1C1C1C" : "#fff"}">${c.cab ? "Driver assigned · arrives 3:55 AM" : a.cat === "movie" ? "Today, 7:30 PM · Screen 3" : a.cat === "cafe" ? `Ready for pickup in ${a.eta.replace("Ready in ", "")}` : a.cat === "shop" ? `Arriving ${a.eta}` : `Arriving in ${a.eta}`}</div><div class="xs" style="color:${c.app === "blinkit" ? "#3B3B3B" : "rgba(255,255,255,.8)"}">#${c.id}${c.n ? ` · ${c.n} items` : ""}</div></div></div>
      ${c.cab || a.cat === "movie" ? "" : `<div style="display:flex;padding:14px 10px 4px">${steps.map((s_, k) => `<div style="flex:1;text-align:center;position:relative">${k ? `<span style="position:absolute;left:-50%;right:50%;top:9px;height:2px;background:${k <= 1 ? "#5B2BE0" : "#E6E2EF"}"></span>` : ""}<span style="position:relative;width:20px;height:20px;border-radius:50%;margin:0 auto;display:grid;place-items:center;background:${k <= 1 ? "#5B2BE0" : "#E6E2EF"}">${k <= 1 ? ic("check", 11, "#fff", 3) : ""}</span><div class="xs" style="margin-top:6px;${k <= 1 ? "font-weight:600" : "color:var(--muted)"}">${s_}</div></div>`).join("")}</div>`}
      <div style="padding:8px 14px 14px">${[["Paid with", `${a.n} gift card · SiriPay`], ["You saved", `₹${c.saved} + ${c.coins} SiriPay Coins`, "t-p"], [c.cab ? "Pickup" : a.cat === "movie" ? "Seats" : a.cat === "cafe" ? "Pickup at" : "Deliver to", c.cab ? "Home · Sector 150, Noida" : a.cat === "movie" ? "G12, G13 · M-ticket sent" : a.cat === "cafe" ? "Sector 18 store, Noida" : "Home · Sector 150, Noida"]].map(([k, v, cl]) => `<div class="kv" style="font-size:12.5px;padding:4px 0"><span>${k}</span><b class="${cl || ""}">${v}</b></div>`).join("")}
      <div class="btn-row" style="margin-top:8px"><button class="btn btn-w" style="height:40px;font-size:13px" onclick="go('mycards')">View gift card</button><button class="btn btn-ink" style="height:40px;font-size:13px" onclick="toast('Opening ${a.n}','${a.cat === "movie" ? "Your tickets" : "Live tracking"}','pin')">${a.cat === "movie" ? "View tickets" : "Track on " + a.n}</button></div></div></div>`;
  }
  if (c.type === "confirm") {
    const a = AIAPPS[c.app], items = S.chat[c.cart].card.items;
    return `<div class="acard" style="padding:14px"><div class="row">${appLogo(c.app, 36)}<div style="flex:1"><b class="small">${a.cat === "movie" ? "Booking" : "Order"} on ${a.n}</b><div class="xs t-muted">${items.reduce((x, it) => x + it.q, 0)} items · Home · Sector 150, Noida</div></div><b>₹${c.total}</b></div>
      <div class="kv" style="font-size:12.5px;margin-top:8px"><span>Pay from</span><b>${a.n} balance (gift card)</b></div><div class="kv" style="font-size:12.5px"><span>You saved</span><b class="t-p">₹${c.saved}</b></div>
      ${c.done ? `<div class="pill" style="margin-top:10px;width:100%;justify-content:center;height:40px">${ic("check", 14, "#5B2BE0", 2.6)} Placed</div>` : `<button class="btn btn-p" style="height:46px;margin-top:10px;font-size:14px" onclick="aiPlace(${i})">Place ${a.cat === "movie" ? "booking" : "order"} · ₹${c.total}</button><div class="xs t-muted" style="text-align:center;margin-top:8px">Nothing is ordered until you tap this</div>`}</div>`;
  }
  if (c.type === "recharge") { const pl = PLANS.find(p => p.p === c.amt); const off = c.amt === 299 ? 5 : 0; return `<div class="acard"><div style="height:74px;background:linear-gradient(90deg,rgba(30,16,70,.85),rgba(30,16,70,.35)),url(${IMG.p("mobile")}) center/cover;padding:14px;color:#fff"><b style="font-size:16px">Jio Prepaid · ₹${c.amt}</b><div class="xs" style="opacity:.85">${pl.v} · ${pl.d} · ${pl.x}</div></div><div style="padding:10px 14px 14px">${[["Number", fmtPhone(S.user.phone)], ["Offer", off ? "₹5 off · auto-applied" : "Best price"], ["You pay", inr(c.amt - off)]].map(([k, v]) => `<div class="kv" style="font-size:12.5px;padding:4px 0"><span>${k}</span><b>${v}</b></div>`).join("")}<div class="btn-row" style="margin-top:8px"><button class="btn btn-w" style="height:40px;font-size:13px" onclick="go('mobile')">Change plan</button><button class="btn btn-p" style="height:40px;font-size:13px" onclick="MR.num=S.user.phone;MR.op='Jio';rechargePlan(${c.amt})">Pay ${inr(c.amt - off)}</button></div></div></div>` }
  if (c.type === "bill") return `<div class="acard" style="padding:14px"><div class="row"><span class="ico-box">${ic("bolt", 20)}</span><div><b class="small">BSES Rajdhani Power</b><div class="xs t-muted">CA 1520 8834</div></div></div><div class="between" style="margin:12px 0 6px"><b style="font-size:26px">₹2,340</b><span class="pill red">Due 24 Dec</span></div>${[["Bill date", "04 Dec 2026"], ["Units", "312 kWh"], ["Coins", "Earn 23"]].map(([k, v]) => `<div class="kv" style="font-size:12.5px;padding:3px 0"><span>${k}</span><b>${v}</b></div>`).join("")}<div class="btn-row" style="margin-top:10px"><button class="btn btn-w" style="height:40px;font-size:13px" onclick="S.autopay.electricity=true;save();toast('AutoPay on','BSES will be paid on the due date','clock')">Set AutoPay</button><button class="btn btn-p" style="height:40px;font-size:13px" onclick="payBill('electricity',{biller:'BSES Rajdhani Power Ltd',id:'1520883400'})">Pay ₹2,340</button></div></div>`;
  if (c.type === "trip") return `${[["flights", "IndiGo 6E 512 · DEL → GOI", "Fri 26 Dec · 06:10 → 08:45", "₹3,612", "FL.to='GOI';FL.date=26;go('flightres')"], ["villa", "Sea-view villa, Candolim", "2 nights · pool · ★ 4.94", "₹16,900", "go('hotel',{id:'villa'})"]].map(([ph, a, b, pr, g]) => `<div class="acard row" style="padding:10px;margin-bottom:8px;cursor:pointer" onclick="${g}">${photo(ph, "width:60px;height:60px;border-radius:12px;flex:none")}<div style="flex:1"><b class="small">${a}</b><div class="xs t-muted">${b}</div><b class="small t-p">${pr}</b></div>${ic("chevR", 16, "#A29DB3")}</div>`).join("")}<div class="between" style="background:var(--pl);border-radius:16px;padding:12px 14px"><div><div class="xs t-p">Trip total · earn 1,690 coins</div><b style="color:var(--pd)">₹20,512</b></div><button class="pill" style="background:#5B2BE0;color:#fff;height:34px;padding:0 16px" onclick="FL.to='GOI';FL.date=26;go('flightres')">Book flight first</button></div>`;
  if (c.type === "cab") { const o = [["Uber Go", "4 seats · 52 min", 612], ["Uber Premier", "4 seats · top-rated", 798], ["Uber XL", "6 seats · extra luggage", 1040]]; return `<div class="acard" style="padding:12px 14px"><div class="row small b" style="gap:8px">${ic("pin", 16, "#5B2BE0")} Home · Sector 150, Noida</div><div class="row small b" style="gap:8px;margin-top:6px">${ic("plane", 16, "#5B2BE0")} IGI Airport T1 · Fri 26 Dec, 4:00 AM</div>${o.map(([n, d, p], k) => `<div class="row" style="margin-top:8px;padding:9px 12px;border-radius:12px;cursor:pointer;${k === c.sel ? "background:var(--pl);box-shadow:inset 0 0 0 1.5px #5B2BE0" : "box-shadow:inset 0 0 0 1px var(--pl2)"}" onclick="S.chat[${i}].card.sel=${k};save();refresh()">${ic("car", 20)}<div style="flex:1"><b class="small">${n}</b><div class="xs t-muted">${d}</div></div><b class="small">₹${p}</b></div>`).join("")}${c.done ? `<div class="pill" style="margin-top:10px;width:100%;justify-content:center;height:40px">${ic("check", 14, "#5B2BE0", 2.6)} Booked</div>` : `<button class="btn btn-p" style="height:44px;margin-top:10px;font-size:14px" onclick="aiBookCab(${i})">Confirm ${o[c.sel][0]} · ₹${o[c.sel][2]}</button>`}</div>` }
  return "";
}
function aiQty(i, k, d) { const it = S.chat[i].card.items[k]; it.q = Math.max(0, it.q + d); if (!it.q) S.chat[i].card.items.splice(k, 1); save(); refresh() }
function aiCheckout(ci) {
  const idx = S.chat.map(m => m.card?.type).lastIndexOf("cart"); if (idx < 0) return;
  const c = S.chat[idx].card; if (!c.items.length) return toast("Cart is empty", "Ask me to add items", "bag");
  const sub = c.items.reduce((x, it) => x + it.p * it.q, 0), total = sub + (AIAPPS[c.app].cat === "grocery" && sub < 499 ? 20 : 0);
  aiPush({k: "me", t: "Checkout"});
  setTimeout(() => aiPush({k: "ai", t: `Best way to pay this ₹${total} ${AIAPPS[c.app].n} ${AIAPPS[c.app].cat === "movie" ? "booking" : "order"}:`, card: {type: "paychoice", app: c.app, total, cart: idx}}), 600);
}
function aiPayApp(i) {
  const c = S.chat[i].card, a = AIAPPS[c.app], saved = Math.round(c.total * a.off / 100), amt = c.total - saved;
  pay({coinFull: true, amount: amt, sub: `${a.n} gift card ₹${c.total} · applied to your order`, art: IMG.c(a.gc), coinWhy: `${a.n} gift card`,
    items: [{img: IMG.c(a.gc), t: `${a.n} gift card`, s: `₹${c.total} value · for your ${a.n} order`, amt}], rows: [[`${a.n} order`, inr(c.total)], [`Gift card discount ${a.off}%`, "− " + inr(saved), "t-p"]],
    onSuccess: r => {
      const id = c.app.slice(0, 3).toUpperCase() + Math.floor(1e4 + Math.random() * 9e4);
      c.done = true; S.chat[c.cart].card.done = true;
      S.cards.unshift({id: a.gc, v: c.total, no: Array.from({length: 4}, () => 1000 + Math.floor(Math.random() * 9000)).join(" "), pin: String(100000 + Math.floor(Math.random() * 900000)), exp: `Used on ${a.n} order #${id}`, status: "Used"});
      addOrder({id, cat: a.cat === "movie" ? "exp" : "gift", t: `${a.n} ${a.cat === "movie" ? "booking" : "order"} · gift card ₹${c.total}`, s: `Via SiriPay AI · ${S.chat[c.cart].card.items.length} items`, amt, st: "Delivered", vis: ["card", a.gc], via: r.via});
      addLedger(`${a.n} gift card`, "SiriPay AI order", -amt, "gift"); S.saved += saved; save();
      S.chat.push({k: "ai", src: c.app, srcT: `₹${c.total} added to your ${a.n} balance`, t: `Gift card bought and added to your ${a.n} balance. Ready to place the ${a.cat === "movie" ? "booking" : "order"}?`, card: {type: "confirm", app: c.app, total: c.total, cart: c.cart, saved, coins: r.coins, id}}); save();
      const i2 = stack.map(s => s.name).lastIndexOf("ai"); stack.splice(i2 + 1, stack.length - i2 - 2).forEach(s => s.el.remove());
      go("ai", {}, {replace: true, anim: "fade"});
      setTimeout(() => { const t = stack[stack.length - 1]; if (t && t.name === "ai") { stack.splice(-2, 1).forEach(s => s.el.remove()) } confetti(60) }, 500);
    }});
}
async function aiPlace(i) {
  const c = S.chat[i].card; if (c.done) return; c.done = true; save(); refresh();
  const a = AIAPPS[c.app], n = S.chat[c.cart].card.items.reduce((x, it) => x + it.q, 0);
  aiTyping(true, `${appLogo(c.app, 20).replace("applogo", "")} Placing on ${a.n}…`); await wait(1300); aiTyping(false);
  aiPush({k: "ai", src: c.app, srcT: `${a.cat === "movie" ? "Booked" : "Order placed"} on ${a.n}`, card: {type: "order", app: c.app, id: c.id, n, saved: c.saved, coins: c.coins}}); confetti(50);
  await wait(300);
  aiPush({k: "ai", t: `Done! ${a.cat === "movie" ? "Enjoy the show." : "I'll keep you posted on delivery."} You saved <b>₹${c.saved}</b> with the gift card.`, qr: a.cat === "grocery" ? [["Reorder every week", "toast('Weekly reorder set','Every Saturday, 9 AM','refresh')"], ["Add more items", "aiFocus('Add curd and butter')"]] : [["View gift card", "go('mycards')"]]});
}
function aiBookCab(i) {
  const c = S.chat[i].card, o = [["Uber Go", 612], ["Uber Premier", 798], ["Uber XL", 1040]][c.sel], saved = Math.round(o[1] * .02), amt = o[1] - saved;
  pay({coinFull: true, amount: amt, sub: `${o[0]} · Uber gift card ₹${o[1]}`, art: IMG.c("uber"), coinWhy: "Uber ride", items: [{img: IMG.c("uber"), t: "Uber gift card", s: `₹${o[1]} · for ${o[0]} to the airport`, amt}], rows: [["Ride fare", inr(o[1])], ["Gift card discount 2%", "− " + inr(saved), "t-p"]],
    onSuccess: r => {
      c.done = true; const id = "UBR" + Math.floor(1e4 + Math.random() * 9e4);
      S.bookings.unshift({k: "exp", t: `${o[0]} · Home → IGI T1`, s: "Fri, 26 Dec · 4:00 AM", ph: "travel", st: "Confirmed", when: "up"});
      addOrder({id, cat: "travel", t: `${o[0]} · Home → IGI T1`, s: "Ride · via SiriPay AI", amt, st: "Upcoming", vis: ["card", "uber"], via: r.via}); addLedger("Uber ride", "SiriPay AI", -amt, "car"); save();
      S.chat.push({k: "ai", src: "uber", srcT: "Ride confirmed on Uber", card: {type: "order", app: "uber", id, cab: true, saved, coins: r.coins}}); save();
      const i2 = stack.map(s => s.name).lastIndexOf("ai"); stack.splice(i2 + 1, stack.length - i2 - 2).forEach(s => s.el.remove());
      go("ai", {}, {replace: true, anim: "fade"}); setTimeout(() => { const t = stack[stack.length - 1]; if (t && t.name === "ai") stack.splice(-2, 1).forEach(s => s.el.remove()) }, 500);
    }});
}
function aiHistory() {
  sheet({title: "Chats", sub: "Stored for 90 days", body: `<div class="card list">${[["Current chat", `${S.chat.length} messages`], ["Blinkit order · paid with gift card", "Yesterday"], ["Goa trip plan · flights + hotel", "Tue"]].map(([a, b], k) => `<div class="li" onclick="closeSheet()">${ic("chat", 18, "#6E6982")}<div class="grow"><div class="tt" style="font-weight:500">${a}</div><div class="st">${b}</div></div>${k ? "" : `<span class="pill">Open</span>`}</div>`).join("")}</div>
    <div class="card list" style="margin-top:12px"><div class="li" onclick="closeSheet(()=>go('aiapps'))">${ic("link", 19, "#3A3550")}<div class="grow tt" style="font-weight:500">Apps &amp; connections</div>${ic("chevR", 16, "#A29DB3")}</div></div>
    <button class="btn btn-p" style="margin-top:14px" onclick="S.chat=[];save();closeSheet(()=>refresh())">${ic("plus", 18, "#fff")} New chat</button>`});
}

/* ---------- apps & connections ---------- */
R.aiapps = () => {
  const con = aiConnected();
  const row = (k, on) => { const a = AIAPPS[k]; return `<div class="li" data-app="${a.n.toLowerCase()}" ${on ? `onclick="aiManage('${k}')"` : `style="cursor:default"`}>${appLogo(k, 42)}<div class="grow"><div class="tt">${a.n}</div><div class="st">${a.d} · save ${a.off}%</div></div>${on ? `<span class="pill">${ic("check", 11, "#5B2BE0", 2.6)} On</span>${ic("chevR", 16, "#A29DB3")}` : `<button class="pill ink" style="height:30px;padding:0 14px" onclick="aiConnect('${k}')">Connect</button>`}</div>` };
  const groups = {}; Object.keys(AIAPPS).filter(k => !S.apps[k]).forEach(k => (groups[AIAPPS[k].cat] = groups[AIAPPS[k].cat] || []).push(k));
  const html = `${sb()}${hdr("Apps &amp; connections", {sub: `${Object.keys(AIAPPS).length} brands · pay with gift cards`})}
  <div class="pad"><div class="search">${ic("search", 18)}<input id="apq" placeholder="Search Swiggy, Myntra, PVR…"></div></div>
  <div class="scroll"><div class="pad" style="padding-top:14px">
    <div class="row" style="background:var(--pl);border-radius:18px;padding:14px;align-items:flex-start">${ic("link", 24, "#5B2BE0")}<div><div class="b small" style="color:var(--pd)">Shop on your favourite apps, pay less</div><div class="xs t-p" style="margin-top:3px;line-height:1.5">Connect with your mobile number. SiriPay AI fills your cart and pays with that brand's gift card at a discount. You confirm every order.</div></div></div>
    ${con.length ? `<div class="sec-h"><span class="h3" style="font-size:15px">Connected</span><span class="xs t-muted">${con.length}</span></div><div class="card list">${con.map(k => row(k, true)).join("")}</div>` : ""}
    ${Object.entries(groups).map(([c, ks]) => `<div class="sec-h grp"><span class="h3" style="font-size:15px">${CATNAME[c]}</span></div><div class="card list grp">${ks.map(k => row(k, false)).join("")}</div>`).join("")}
    <div class="row xs t-muted" style="margin:18px 0 30px;gap:8px;align-items:flex-start">${ic("shield", 16)} SiriPay AI never places an order or pays without your OK. Disconnect anytime.</div>
  </div></div>`;
  return {html, mount: el => { $("#apq", el).oninput = e => { const q = e.target.value.toLowerCase(); $$("[data-app]", el).forEach(r => r.style.display = r.dataset.app.includes(q) ? "" : "none"); $$(".card.list", el).forEach(c => { const vis = [...c.children].some(r => r.style.display !== "none"); c.style.display = vis ? "" : "none"; const h = c.previousElementSibling; if (h && h.classList.contains("sec-h")) h.style.display = vis ? "" : "none" }) } }};
};
function aiManage(k) {
  const a = AIAPPS[k];
  sheet({title: a.n, sub: `Connected · ${fmtPhone(S.user.phone)}`, body: `<div class="card p16">${[["Can see", a.cat === "movie" ? "Shows, seats &amp; bookings" : "Cart &amp; saved addresses"], ["Can do", "Add items, order after you confirm"], ["Pays with", `${a.n} gift card · save ${a.off}%`], ["Access expires", "In 90 days"]].map(([x, y]) => `<div class="kv"><span>${x}</span><b>${y}</b></div>`).join("")}</div>
    <div class="row xs t-muted" style="margin:12px 0;gap:6px">${ic("shield", 14)} Ask-before-ordering is always on</div>
    <div class="btn-row"><button class="btn btn-w" onclick="closeSheet(()=>{S.aiPending=null;aiAsk('${CATWORDS[a.cat] ? "Order on " + a.n : ""}')})">Try it</button><button class="btn" style="background:#FFEDEE;color:#E5484D" onclick="closeSheet(()=>aiDisconnect('${k}'))">Disconnect</button></div>`});
}
function aiDisconnect(k) { sheet({title: `Disconnect ${AIAPPS[k].n}?`, sub: "SiriPay AI won't be able to order there", body: `<div class="btn-row"><button class="btn btn-w" onclick="closeSheet()">Keep</button><button class="btn" style="background:#E5484D;color:#fff" onclick="S.apps['${k}']=false;save();closeSheet(()=>{refresh();markDirty();toast('${AIAPPS[k].n} disconnected','','link')})">Disconnect</button></div>`}) }
function aiConnect(k, q) { if (q) { S.aiPending = {app: k, q}; save() } go("aiconsent", {app: k}) }
R.aiconsent = p => {
  const a = AIAPPS[p.app];
  const can = [["bag", `See your ${a.n} cart${a.cat === "movie" ? ", shows and seats" : " and saved addresses"}`], ["plus", a.cat === "movie" ? "Hold seats when you ask" : "Add or remove items when you ask"], ["check", "Place an order only after you tap Confirm"], ["gift", `Pay with a ${a.n} gift card bought on SiriPay`]];
  const never = [`See your ${a.n} password or saved cards`, "Order or pay on its own", "Share your data with advertisers"];
  const safe = [["phone", `You log in on ${a.n}'s own page with their OTP`], ["lock", "Access is encrypted and expires in 90 days"], ["link", "Disconnect anytime in Profile › Apps"], ["shield", "Consent recorded as per the DPDP Act, 2023"]];
  const html = `${sb()}${hdr("Connect " + a.n)}<div class="scroll"><div class="pad">
    <div style="text-align:center"><div class="row" style="justify-content:center;gap:12px;margin-top:4px">${appLogo(p.app, 60)}<span style="display:flex;gap:4px">${[3, 5, 3].map(r => `<i style="width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:#D9D3EA"></i>`).join("")}</span><span style="width:60px;height:60px;border-radius:18px;background:linear-gradient(145deg,#7A4DF2,#3F1AB3);display:grid;place-items:center">${aiLogo(40)}</span></div>
      <div class="h2" style="margin-top:16px">SiriPay AI wants to connect to ${a.n}</div><div class="small t-muted" style="margin-top:6px">Read what it can do before you allow</div></div>
    <div class="cap" style="margin:22px 0 8px">SiriPay AI will be able to</div>
    <div class="card list">${can.map(([i, t]) => `<div class="li" style="cursor:default;padding:12px 14px"><span class="ico-box" style="width:32px;height:32px;border-radius:10px">${ic(i, 16)}</span><div class="grow small b" style="color:var(--ink2)">${t}</div></div>`).join("")}</div>
    <div class="cap" style="margin:18px 0 8px">It will never</div>
    <div class="card list">${never.map(t => `<div class="li" style="cursor:default;padding:12px 14px"><span style="width:32px;height:32px;border-radius:10px;background:#FFEDEE;display:grid;place-items:center;flex:none">${ic("x", 15, "#E5484D", 2.4)}</span><div class="grow small b" style="color:var(--ink2)">${t}</div></div>`).join("")}</div>
    <div class="cap" style="margin:18px 0 8px">How your data is protected</div>
    <div class="card p16">${safe.map(([i, t], k) => `<div class="row small" style="${k ? "margin-top:10px" : ""};color:var(--ink2)">${ic(i, 17, "#5B2BE0")} ${t}</div>`).join("")}</div>
    <div class="row small" style="margin:18px 0 6px;cursor:pointer;align-items:flex-start" id="agree"><span class="check" style="margin-top:1px">${ic("check", 14, "#fff", 2.6)}</span><span class="t-muted">I allow SiriPay AI to access my ${a.n} account as listed above, using <b style="color:var(--ink)">${fmtPhone(S.user.phone)}</b></span></div>
  </div></div>
  <div class="cta"><button class="btn btn-p dis" id="al">Continue to ${a.n} login</button><button class="btn" style="height:44px;color:var(--muted);margin-top:4px" onclick="S.aiPending=null;save();back()">Don't allow</button></div>`;
  return {html, mount: el => { let ok = false; $("#agree", el).onclick = () => { ok = !ok; $(".check", el).classList.toggle("on", ok); $("#al", el).classList.toggle("dis", !ok) }; $("#al", el).onclick = () => go("aiotp", {app: p.app}, {replace: true}) }};
};
R.aiotp = p => {
  const a = AIAPPS[p.app], dark = a.color !== "#F8CB46", fg = dark ? "#fff" : "#1C1C1C";
  const html = `<div style="flex:none;background:${a.color};color:${fg}">${sb(!dark ? false : true)}<div class="row" style="padding:4px 16px 14px"><button class="ibtn" style="background:rgba(255,255,255,.2);box-shadow:none;color:${fg}" onclick="back()">${ic("x", 18, fg)}</button><div style="flex:1;text-align:center" class="small b">${a.n.toLowerCase()}.com · secure login ${ic("lock", 12, fg)}</div><span class="spacer"></span></div></div>
  <div class="scroll"><div class="pad" style="padding-top:26px">
    <div style="text-align:center">${appLogo(p.app, 64)}<div class="h2" style="margin-top:14px" id="ttl">Log in to ${a.n}</div><div class="small t-muted" style="margin-top:4px" id="sub">${a.n} sent an OTP to ${fmtPhone(S.user.phone)}</div></div>
    <div id="stage" style="margin-top:26px"><div style="display:flex;justify-content:center"><div class="otp" id="otp">${[0, 1, 2].map(() => `<div class="box"></div>`).join("")}<span class="dash"></span>${[3, 4, 5].map(() => `<div class="box"></div>`).join("")}<input id="oi" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div></div>
      <div class="otp-msg" id="om" style="justify-content:center"><span class="t-muted small">Type any 6 digits</span></div></div>
    <div class="row xs t-muted" style="justify-content:center;margin-top:30px;gap:6px">${ic("shield", 14)} This page is run by ${a.n}. SiriPay never sees this OTP.</div>
  </div></div><div class="cta" id="cta"><button class="btn dis" id="go" style="background:${a.color};color:${fg}">Verify</button></div>`;
  return {html, mount: el => {
    const i = $("#oi", el), b = $("#go", el); let done = false; const wrap = $("#otp", el);
    const paint = () => { otpPaint(wrap, i, done); b.classList.toggle("dis", i.value.length < 6) };
    i.oninput = () => { i.value = i.value.replace(/\D/g, "").slice(0, 6); paint(); if (i.value.length === 6) setTimeout(verify, 250) }; i.onfocus = i.onblur = paint; wrap.onclick = () => i.focus(); setTimeout(() => i.focus(), 400);
    const verify = async () => {
      if (done || i.value.length < 6) return; done = true; i.blur(); paint(); b.innerHTML = `<span class="spin"></span> Verifying`;
      await otpMerge(wrap); await wait(900); await otpDone(wrap, true); await wait(200);
      // the brand's own consent step (OAuth)
      $("#ttl", el).textContent = `Allow SiriPay AI?`; $("#sub", el).textContent = `${a.n} account · ${fmtPhone(S.user.phone)}`;
      $("#stage", el).innerHTML = `<div class="card list" style="animation:rv .4s both">${[["bag", a.cat === "movie" ? "View shows and hold seats" : "View and edit your cart"], ["pin", "Use your saved addresses"], ["check", "Place orders you confirm"], ["receipt", "See order status"]].map(([x, y]) => `<div class="li" style="cursor:default;padding:12px 14px">${ic(x, 18, "#3A3550")}<div class="grow small b" style="color:var(--ink2)">${y}</div></div>`).join("")}</div><div class="xs t-muted" style="text-align:center;margin-top:12px">You can remove access anytime in ${a.n} › Settings</div>`;
      $("#cta", el).innerHTML = `<div class="btn-row"><button class="btn btn-w" id="dn">Deny</button><button class="btn" id="ok" style="background:${a.color};color:${fg}">Allow</button></div>`;
      $("#dn", el).onclick = () => { S.aiPending = null; save(); back(); toast(`${a.n} not connected`, "You denied access", "info") };
      $("#ok", el).onclick = () => { S.apps[p.app] = true; S.appsAt = S.appsAt || {}; S.appsAt[p.app] = Date.now(); save(); markDirty(); go("aiconnected", {app: p.app}, {replace: true}) };
    };
    b.onclick = verify;
  }};
};
R.aiconnected = p => {
  const a = AIAPPS[p.app];
  const ex = {grocery: ["Order milk, bread, eggs and Maggi", "Add 2 kg onions and tomatoes"], food: ["Order a pizza and garlic bread", "Order biryani for dinner"], shop: ["Buy running shoes", "Buy a t-shirt and jeans"], movie: ["Book 2 tickets for tonight"], cafe: ["Order a latte and a croissant"], cab: ["Book a cab to the airport at 4 AM"], travel: ["Find flights to Goa"], stay: ["Find a stay in Goa"]}[a.cat] || [];
  const html = `${sb()}<div class="scroll"><div class="pad" style="text-align:center;padding-top:30px">
    <div style="position:relative;width:150px;height:150px;margin:0 auto;border-radius:50%;background:var(--pl);display:grid;place-items:center;animation:tickIn .6s var(--spring)"><span class="ring-pulse"></span>${appLogo(p.app, 68)}<span style="position:absolute;right:28px;bottom:28px;width:38px;height:38px;border-radius:50%;background:#5B2BE0;border:4px solid #fff;display:grid;place-items:center">${ic("check", 17, "#fff", 3)}</span></div>
    <div class="h2" style="margin-top:22px">${a.n} is connected</div><div class="small t-muted" style="margin-top:4px">Linked to ${fmtPhone(S.user.phone)}</div>
    <div class="coinbox" style="margin-top:20px;text-align:left">${coinIc(28)}<div>Save ${a.off}% every time on ${a.n}<div class="xs" style="font-weight:500">Paid with a ${a.n} gift card bought on SiriPay</div></div></div>
    ${ex.length ? `<div class="cap" style="text-align:left;margin:24px 0 10px">Try asking</div>${ex.map(q => `<button class="card row" style="width:100%;padding:13px 14px;margin-bottom:10px;text-align:left" onclick="aiAsk('${q} on ${a.n}')">${ic("sparkle", 18, "#5B2BE0")}<span class="small b" style="color:var(--ink2)">“${q}”</span></button>`).join("")}` : ""}
  </div></div><div class="cta"><button class="btn btn-p" onclick="aiAsk()">Start chatting</button></div>`;
  return {html, mount: () => setTimeout(() => confetti(40), 300)};
};
function aiAsk(q) {
  if (q) { S.aiPending = {app: Object.keys(AIAPPS).find(k => q.toLowerCase().includes(AIAPPS[k].n.toLowerCase())) || "blinkit", q}; save() }
  const i = stack.map(s => s.name).lastIndexOf("ai");
  if (i >= 0) { stack.splice(i + 1, stack.length - i - 2).forEach(s => s.el.remove()); back() } else go("ai", {}, {replace: true});
}
R.aivoice = () => {
  const html = `<div style="position:absolute;inset:0;background:radial-gradient(120% 70% at 50% 35%,#5B2BE0,#2A1471 60%,#120A2E)"></div>${sb(true)}
  <div class="hdr" style="position:relative"><button class="ibtn glass" onclick="back()">${ic("x", 18, "#fff")}</button><h2 style="color:#fff">SiriPay AI · Voice</h2><span class="spacer"></span></div>
  <div style="position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-align:center;padding:0 24px">
    <div class="orb live">${ic("mic", 50, "#fff", 1.7)}</div>
    <div class="wave" style="margin-top:56px">${Array.from({length: 15}, (_, k) => `<i style="animation-delay:${(k * .07).toFixed(2)}s"></i>`).join("")}</div>
    <div class="small" style="color:#CBBFF2;margin-top:20px" id="vs">Listening…</div><div class="h3" style="margin-top:12px;min-height:56px;font-size:20px" id="vt"></div>
    <div class="xs" style="color:#CBBFF2">Speak in Hindi, English or Hinglish</div>
  </div>`;
  return {html, dark: true, mount: el => {
    const phrase = "Order milk, bread and eggs on Blinkit"; let k = 0;
    setTimeout(() => { const t = setInterval(() => { if (!el.isConnected) return clearInterval(t); $("#vt", el).textContent = "“" + phrase.slice(0, ++k) + (k < phrase.length ? "" : "”"); if (k >= phrase.length) { clearInterval(t); $("#vs", el).textContent = "Got it"; setTimeout(() => { if (el.isConnected) { const i = stack.map(s => s.name).lastIndexOf("ai"); back(); setTimeout(() => aiSend(phrase), 450) } }, 700) } }, 45) }, 1200);
  }};
};
function assistant() { go("ai") }
