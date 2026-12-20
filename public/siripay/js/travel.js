/* Travel, experiences, bookings */
let FL = {from: "DEL", to: "GOI", date: 26, pax: 1, cls: "Economy", trip: "One way", fare: "Regular"};
const city = c => CITIES.find(x => x.c === c);
const DAYS = [["Thu", 25], ["Fri", 26], ["Sat", 27], ["Sun", 28], ["Mon", 29], ["Tue", 30], ["Wed", 31]];
const dayName = d => (DAYS.find(x => x[1] === d) || ["Fri", d])[0];

R.explore = () => {
  const modes = [["plane", "Flights", "go('flights')"], ["hotel", "Hotels", "go('hotels')"], ["bus", "Bus", "go('transport',{m:'bus'})"], ["train", "Trains", "go('transport',{m:'trains'})"], ["palm", "Holidays", "go('holidays')"], ["sparkle", "Experiences", "go('experiences')"]];
  const html = `${sb()}<div class="hdr"><button class="ibtn" onclick="back()">${ic("chevL", 20)}</button><h2 style="text-align:left;font-size:24px;font-weight:700">Travel</h2><button class="ibtn" onclick="go('bookings')">${ic("history", 19)}</button><button class="ibtn" onclick="toast('Saved to wishlist','','heart')">${ic("heart", 19)}</button></div>
  <div class="scroll"><div class="pad">
    <div class="search rv" style="height:60px;border-radius:30px;box-shadow:0 8px 24px -10px rgba(30,16,70,.3),inset 0 0 0 1px #EEEBF4;cursor:pointer" onclick="go('flights')">${ic("search", 20, "#14111F")}<div style="flex:1"><div class="b small" style="color:var(--ink)">Where to?</div><div class="xs">Anywhere · Any week · Add guests</div></div><span style="width:38px;height:38px;border-radius:50%;background:#5B2BE0;display:grid;place-items:center">${ic("arrow", 18, "#fff")}</span></div>
    <div class="hscroll" style="margin-top:16px">${modes.map(([i, n, g], k) => `<button onclick="${g}" class="rv" style="width:62px;display:flex;flex-direction:column;align-items:center;gap:6px;animation-delay:${k * .04}s"><span style="width:56px;height:56px;border-radius:18px;background:#fff;box-shadow:inset 0 0 0 1px var(--pl2);display:grid;place-items:center">${ic(i, 22, "#14111F", 1.6)}</span><span class="xs">${n}</span></button>`).join("")}</div>
    <div class="rv" style="margin-top:18px;border-radius:26px;overflow:hidden;position:relative;height:250px;background:url(${IMG.p("villa")}) center/cover;cursor:pointer" onclick="go('hotel',{id:'villa'})"><div style="position:absolute;inset:0;background:linear-gradient(180deg,transparent 40%,rgba(10,6,25,.85))"></div><span class="pill w" style="position:absolute;left:14px;top:14px">● Most loved</span><button class="ibtn glass" style="position:absolute;right:12px;top:12px;width:36px;height:36px" onclick="event.stopPropagation();this.innerHTML=ICONS.heart?ic('heart',17,'#FF5A7A',2.2):'';toast('Saved to wishlist','Sea-view villa, Candolim','heart')">${ic("heart", 17, "#fff")}</button><div style="position:absolute;left:16px;bottom:16px;color:#fff"><div class="h3">Sea-view villa, Candolim</div><div class="xs" style="opacity:.8">Goa · 3 guests · private pool</div><div class="xs b" style="margin-top:4px">★ 4.94 · 128 reviews</div></div><span style="position:absolute;right:14px;bottom:16px;background:#fff;border-radius:14px;padding:6px 12px;text-align:center"><b>₹8,450</b><div class="xs t-muted">/ night</div></span></div>
    <div class="sec-h"><span class="h3">Discover nearby</span><a onclick="go('hotels')">See all</a></div>
    <div class="hscroll">${[["resort", "Maldives", "₹54,999 · 4N", "holidays"], ["villa", "Goa", "₹3,280 night", "hotels"], ["holidays", "Kerala", "₹6,100 night", "holidays"], ["hotels", "Udaipur", "₹5,400 night", "hotels"]].map(([p, n, s, g]) => photo(p, "width:140px;height:170px;cursor:pointer", `<div class="ph-l"><b>${n}</b><span>${s}</span></div>`).replace('class="ph ', `onclick="go('${g}')" class="ph `)).join("")}</div>
    <div class="sec-h"><span class="h3">Flights · lowest fares</span><a onclick="go('flights')">Search</a></div>
    <div class="hscroll">${[["GOI", 3612], ["BOM", 2890], ["BLR", 4120], ["JAI", 1899], ["COK", 5240]].map(([c, p]) => `<div class="card" style="width:150px;padding:14px;cursor:pointer" onclick="FL.to='${c}';go('flights')"><span class="ico-box" style="width:34px;height:34px">${ic("plane", 16)}</span><div class="small b" style="margin-top:10px">DEL → ${c}</div><div class="xs t-muted">${city(c).n}</div><div class="b t-p" style="margin-top:6px">${inr(p)}</div></div>`).join("")}</div>
    <div class="sec-h"><span class="h3">Experiences</span><a onclick="go('experiences')">See all</a></div>
    <div class="hscroll">${VENUES.slice(0, 5).map(v => photo(v.ph, "width:200px;height:140px;cursor:pointer", `<div class="ph-l"><b>${v.n}</b><span>${v.deal}</span></div>`).replace('class="ph ', `onclick="go('venue',{id:'${v.id}'})" class="ph `)).join("")}</div>
    <div style="height:28px"></div>
  </div></div>`;
  return {html};
};

R.flights = p => {
  if (p.to) FL.to = p.to;
  const html = `<div style="position:absolute;left:0;right:0;top:0;height:330px;background:url(${IMG.p("flights")}) center/cover"></div><div style="position:absolute;left:0;right:0;top:0;height:330px;background:linear-gradient(180deg,rgba(30,16,70,.55),rgba(30,16,70,.75))"></div>
  ${sb(true)}${hdr("Flights", {light: true, right: `<button class="ibtn glass" onclick="go('bookings')">${ic("history", 19)}</button>`}).replace('<h2>', '<h2 style="color:#fff">')}
  <div class="scroll" style="position:relative"><div class="pad">
    <div style="color:#fff;margin:4px 0 16px"><div class="h1">Where to next, ${esc(S.user.name.split(" ")[0])}?</div><div class="xs" style="opacity:.8;margin-top:4px">Earn up to 8% back in SiriPay Coins on bookings</div></div>
    <div class="card" style="padding:16px">
      <div id="tseg">${seg(["One way", "Round trip"], FL.trip === "Round trip" ? 1 : 0)}</div>
      <div class="between" style="margin-top:16px;position:relative">
        <button style="text-align:left" onclick="cityPick('from')"><div class="cap" style="font-size:10px">From</div><div style="font-size:28px;font-weight:700" id="fF">${FL.from}</div><div class="xs t-muted">${city(FL.from).n}</div></button>
        <button id="swp" style="width:42px;height:42px;border-radius:50%;background:#16112A;display:grid;place-items:center;transition:transform .4s var(--ease)">${ic("swap", 18, "#fff")}</button>
        <button style="text-align:right" onclick="cityPick('to')"><div class="cap" style="font-size:10px">To</div><div style="font-size:28px;font-weight:700" id="fT">${FL.to}</div><div class="xs t-muted">${city(FL.to).n}</div></button>
      </div>
      <div class="divider" style="margin:14px 0"></div>
      <div class="row" style="align-items:flex-start"><button style="flex:1;text-align:left" onclick="datePick()"><div class="cap" style="font-size:10px">Depart</div><div class="b" style="margin-top:4px">${dayName(FL.date)}, ${FL.date} Dec</div></button><button style="flex:1;text-align:left" onclick="paxPick()"><div class="cap" style="font-size:10px">Travellers · class</div><div class="b" style="margin-top:4px">${FL.pax} Adult${FL.pax > 1 ? "s" : ""} · ${FL.cls}</div></button></div>
      <div class="small b" style="margin:14px 0 8px">Special fares</div>
      <div class="row" style="gap:6px;flex-wrap:wrap">${["Regular", "Student", "Senior citizen", "Armed forces"].map(f => `<button class="chip ${FL.fare === f ? "on" : ""}" style="height:32px;font-size:12px" onclick="FL.fare='${f}';refresh()">${f}</button>`).join("")}</div>
      <button class="btn btn-p" style="margin-top:16px" id="sf">Search flights</button>
    </div>
    <div class="sec-h"><span class="h3">Offers on travel</span></div>
    <div class="hscroll">${[["₹500 off", "domestic flights", "makemytrip", "#123A6B"], ["13% off", "Taj stays", "taj", "#4A2F07"], ["8% back", "in SiriPay Coins", "cleartrip", "#2A1471"]].map(([a, b, c, bg]) => `<div style="width:220px;height:120px;border-radius:20px;padding:14px;color:#fff;background:${bg};position:relative;overflow:hidden"><div style="font-size:24px;font-weight:800">${a}</div><div class="xs" style="opacity:.8">${b}</div><span class="pill" style="position:absolute;left:14px;bottom:14px;background:#FFD88A;color:#3B2A0B">Auto-applied</span><img src="${IMG.c(c)}" style="position:absolute;right:-16px;bottom:-6px;width:110px;border-radius:10px;transform:rotate(-10deg)"></div>`).join("")}</div>
    <div style="height:24px"></div>
  </div></div>`;
  return {html, mount: el => {
    segBind($("#tseg .seg", el), (i, v) => { FL.trip = v; if (i) toast("Round trip", "Return date: Sun, 28 Dec", "calendar") });
    $("#swp", el).onclick = e => { [FL.from, FL.to] = [FL.to, FL.from]; e.currentTarget.style.transform = `rotate(${(e.currentTarget._r = (e.currentTarget._r || 0) + 180)}deg)`; ["fF", "fT"].forEach(id => $("#" + id, el).animate([{opacity: 0, transform: "translateY(8px)"}, {opacity: 1, transform: "none"}], {duration: 350})); setTimeout(refresh, 380) };
    $("#sf", el).onclick = () => go("flightres");
  }};
};
function cityPick(which) {
  sheet({title: which === "from" ? "Flying from" : "Flying to", body: `<div class="search" style="margin-bottom:12px">${ic("search", 18)}<input id="cq" placeholder="City or airport"></div><div class="card list" id="cl"></div>`, mount: sh => {
    const draw = q => $("#cl", sh).innerHTML = CITIES.filter(c => (c.c + c.n + c.a).toLowerCase().includes(q)).map(c => `<div class="li" data-c="${c.c}"><span class="ico-box" style="font-weight:700;font-size:12px">${c.c}</span><div class="grow"><div class="tt">${c.n}</div><div class="st">${c.a}</div></div>${FL[which] === c.c ? ic("check", 18, "#5B2BE0", 2.4) : ""}</div>`).join("");
    draw(""); $("#cq", sh).oninput = e => { draw(e.target.value.toLowerCase()); bind() };
    const bind = () => $$("[data-c]", sh).forEach(r => r.onclick = () => { const o = which === "from" ? "to" : "from"; if (FL[o] === r.dataset.c) FL[o] = FL[which]; FL[which] = r.dataset.c; closeSheet(refresh) }); bind();
  }});
}
function datePick() {
  sheet({title: "Departure date", sub: "December 2026 · fares per adult", body: `<div class="grid4">${DAYS.concat([["Thu", 1], ["Fri", 2]]).map(([d, n], i) => `<button class="card" data-d="${n}" style="padding:12px 6px;text-align:center;${FL.date === n ? "box-shadow:0 0 0 2px #5B2BE0" : ""}"><div class="xs t-muted">${d}</div><div class="h3">${n}</div><div class="xs t-p b">${inr([4980, 3612, 4210, 5050, 3890, 3720, 4410, 5600, 4990][i])}</div></button>`).join("")}</div>`, mount: sh => $$("[data-d]", sh).forEach(b => b.onclick = () => { FL.date = +b.dataset.d; closeSheet(refresh) })});
}
function paxPick() {
  sheet({title: "Travellers &amp; class", body: `<div class="card p16"><div class="between"><div><b>Adults</b><div class="xs t-muted">12+ years</div></div><div class="row"><button class="ibtn" style="width:36px;height:36px" id="pm">${ic("minus", 16)}</button><b id="pn" style="width:20px;text-align:center">${FL.pax}</b><button class="ibtn" style="width:36px;height:36px" id="pp">${ic("plus", 16)}</button></div></div></div>
    <div class="small b" style="margin:16px 0 8px">Class</div><div class="row" style="gap:8px">${["Economy", "Premium", "Business"].map(c => `<button class="chip ${FL.cls === c ? "on" : ""}" data-c="${c}" style="flex:1;justify-content:center">${c}</button>`).join("")}</div><button class="btn btn-p" style="margin-top:18px" id="pd">Done</button>`, mount: sh => {
    $("#pm", sh).onclick = () => { FL.pax = Math.max(1, FL.pax - 1); $("#pn", sh).textContent = FL.pax }; $("#pp", sh).onclick = () => { FL.pax = Math.min(9, FL.pax + 1); $("#pn", sh).textContent = FL.pax };
    $$("[data-c]", sh).forEach(b => b.onclick = () => { $$("[data-c]", sh).forEach(x => x.classList.remove("on")); b.classList.add("on"); FL.cls = b.dataset.c }); $("#pd", sh).onclick = () => closeSheet(refresh);
  }});
}
const clsMul = () => ({Economy: 1, Premium: 1.6, Business: 3.2})[FL.cls] * (FL.fare === "Regular" ? 1 : .9);
R.flightres = () => {
  const html = `${sb()}${hdr(`${FL.from} → ${FL.to}`, {sub: `${dayName(FL.date)}, ${FL.date} Dec · ${FL.pax} Adult${FL.pax > 1 ? "s" : ""} · ${FL.cls}`, right: `<button class="ibtn" onclick="toast('Filters','Non-stop · morning departures','filter')">${ic("filter", 18)}</button>`})}
  <div class="pad"><div class="hscroll" style="padding-bottom:10px">${DAYS.map(([d, n], i) => `<button class="card" data-d="${n}" style="width:72px;padding:8px 4px;text-align:center;${FL.date === n ? "background:#16112A;color:#fff;border-color:#16112A" : ""}"><div class="xs" style="opacity:.7">${d} ${n}</div><div class="small b">${inr([4980, 3612, 4210, 5050, 3890, 3720, 4410][i])}</div></button>`).join("")}</div>
  <div class="chips" id="fs">${["Cheapest", "Fastest", "Non-stop", "Morning"].map((c, i) => `<button class="chip ${i ? "" : "on"}" data-s="${c}">${c}</button>`).join("")}</div></div>
  <div class="scroll"><div class="pad" id="fl" style="padding-top:12px"></div></div>`;
  return {html, mount: el => {
    $$("[data-d]", el).forEach(b => b.onclick = () => { FL.date = +b.dataset.d; refresh() });
    let sort = "Cheapest";
    const draw = () => {
      let list = FLIGHTS.map(f => ({...f, p: Math.round(f.p * clsMul() * (1 + (FL.date - 26) * .03))}));
      if (sort === "Cheapest") list.sort((a, b) => a.p - b.p); if (sort === "Fastest") list.sort((a, b) => a.dur.localeCompare(b.dur));
      if (sort === "Non-stop") list = list.filter(f => f.st === "Non-stop"); if (sort === "Morning") list = list.filter(f => +f.d.slice(0, 2) < 12);
      $("#fl", el).innerHTML = list.map((f, i) => { const al = AIRLINES[f.al]; return `<div class="card rv" style="padding:16px;margin-bottom:12px;cursor:pointer;position:relative;animation-delay:${i * .05}s;${i === 0 && sort === "Cheapest" ? "box-shadow:0 0 0 1.5px #5B2BE0,var(--sh);margin-top:10px" : ""}" onclick='FL.pick=${JSON.stringify(f)};go("flightreview")'>${i === 0 && sort === "Cheapest" ? `<span class="pill" style="position:absolute;top:-11px;left:14px;background:#5B2BE0;color:#fff;height:20px;font-size:10px">CHEAPEST · BEST VALUE</span>` : ""}
        <div class="between"><div class="row" style="gap:10px"><span style="width:32px;height:32px;border-radius:9px;background:${al.c};color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center">${f.al}</span><div><div class="small b">${al.n}</div><div class="xs t-muted">${f.no}</div></div></div><div style="text-align:right"><b style="font-size:18px">${inr(f.p)}</b><div class="xs t-faint">per adult</div></div></div>
        <div class="between" style="margin-top:14px"><div><b style="font-size:20px">${f.d}</b><div class="xs t-muted">${FL.from}</div></div><div style="flex:1;text-align:center;padding:0 10px"><div class="xs t-muted">${f.dur}</div><div style="height:1.5px;background:#E3DEEE;margin:5px 0;position:relative"><span style="position:absolute;left:50%;top:-4px;width:8px;height:8px;border-radius:50%;background:#5B2BE0;transform:translateX(-50%)"></span></div><div class="xs ${f.st === "Non-stop" ? "t-p" : ""}" style="${f.st === "Non-stop" ? "" : "color:#B7791F"}">${f.st}</div></div><div style="text-align:right"><b style="font-size:20px">${f.a}</b><div class="xs t-muted">${FL.to}</div></div></div></div>` }).join("") || `<div class="empty">No flights match this filter</div>`;
    };
    $$("[data-s]", el).forEach(b => b.onclick = () => { $$("[data-s]", el).forEach(x => x.classList.remove("on")); b.classList.add("on"); sort = b.dataset.s; draw() });
    draw();
  }};
};
R.flightreview = () => {
  const f = FL.pick, al = AIRLINES[f.al]; const add = {seat: false, ins: false, fc: false};
  const html = `${sb()}${hdr("Review booking")}
  <div class="scroll"><div class="pad">
    <div class="card p16 rv"><div class="row" style="gap:10px"><span style="width:32px;height:32px;border-radius:9px;background:${al.c};color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center">${f.al}</span><div><div class="small b">${al.n} · ${f.no}</div><div class="xs t-muted">${FL.cls} · Saver fare</div></div></div>
      <div class="between" style="margin-top:14px"><div><b style="font-size:24px">${f.d}</b><div class="xs t-muted">${FL.from} · ${city(FL.from).n}</div></div><div style="text-align:center"><div class="xs t-muted">${f.dur}</div><span class="plane-anim" style="display:inline-block">${ic("plane", 18, "#5B2BE0")}</span><div class="xs t-p">${f.st}</div></div><div style="text-align:right"><b style="font-size:24px">${f.a}</b><div class="xs t-muted">${FL.to} · ${city(FL.to).n}</div></div></div>
      <div class="divider"></div><div class="between xs t-muted"><span class="row" style="gap:5px">${ic("bag", 14)} Cabin 7 kg · Check-in 15 kg</span><b style="color:var(--ink)">${dayName(FL.date)}, ${FL.date} Dec</b></div></div>
    <div class="sec-h"><span class="h3">Traveller details</span><span class="xs t-muted">${FL.pax} Adult${FL.pax > 1 ? "s" : ""}</span></div>
    <div class="card list"><div class="li"><span class="avatar" style="width:38px;height:38px;font-size:13px">${initials(S.user.name)}</span><div class="grow"><div class="tt">${esc(S.user.name)}</div><div class="st">Saved traveller</div></div><span class="check on">${ic("check", 14, "#fff", 2.6)}</span></div>${FL.pax > 1 ? Array.from({length: FL.pax - 1}, (_, i) => `<div class="li"><span class="avatar" style="width:38px;height:38px;font-size:13px">${["PS", "RV", "NG", "AM"][i % 4]}</span><div class="grow"><div class="tt">${["Priya Sharma", "Rahul Verma", "Neha Gupta", "Arjun Mehta"][i % 4]}</div><div class="st">Saved traveller</div></div><span class="check on">${ic("check", 14, "#fff", 2.6)}</span></div>`).join("") : ""}</div>
    <div class="sec-h"><span class="h3">Contact</span></div><div class="card p16 small"><div class="row">${ic("phone", 16)} ${fmtPhone(S.user.phone)}</div><div class="row" style="margin-top:10px">${ic("mail", 16)} ${esc(S.user.email)}</div></div>
    <div class="sec-h"><span class="h3">Add-ons</span><span class="xs t-muted">optional</span></div>
    <div class="card list">${[["seat", "seat", "Choose seat", 199], ["ins", "shield", "Travel insurance", 249], ["fc", "clock", "Free cancellation", 399]].map(([k, i, t, p]) => `<div class="li" data-a="${k}">${ic(i, 20, "#3A3550")}<div class="grow"><div class="tt">${t}</div><div class="st">${inr(p)} per traveller</div></div><span class="check">${ic("check", 14, "#fff", 2.6)}</span></div>`).join("")}</div>
    <div class="card p16" style="margin-top:14px" id="fb"></div>
    <div style="height:16px"></div>
  </div></div>
  <div class="cta solid"><div class="row"><div style="flex:1"><div style="font-size:20px;font-weight:700" id="ft"></div><div class="xs t-muted">incl. taxes · ${FL.pax} traveller${FL.pax > 1 ? "s" : ""}</div></div><button class="btn btn-p" style="width:auto;padding:0 26px" id="fp">Continue</button></div></div>`;
  return {html, mount: el => {
    const tot = () => { const base = f.p * FL.pax, tax = Math.round(base * .12), ad = (add.seat ? 199 : 0) + (add.ins ? 249 : 0) + (add.fc ? 399 : 0), off = base + tax >= 4000 ? 500 : 0; return {base, tax, ad: ad * FL.pax, off, total: base + tax + ad * FL.pax - off} };
    const draw = () => { const t = tot(); $("#fb", el).innerHTML = `<div class="kv"><span>Base fare</span><b>${inr(t.base)}</b></div><div class="kv"><span>Taxes &amp; fees</span><b>${inr(t.tax)}</b></div>${t.ad ? `<div class="kv"><span>Add-ons</span><b>${inr(t.ad)}</b></div>` : ""}${t.off ? `<div class="kv"><span>Flight offer · auto-applied</span><b class="t-p">− ${inr(t.off)}</b></div>` : ""}<div class="kv total"><span style="color:var(--ink)">Total</span><span>${inr(t.total)}</span></div>`; $("#ft", el).textContent = inr(t.total) };
    $$("[data-a]", el).forEach(r => r.onclick = () => { const k = r.dataset.a; add[k] = !add[k]; $(".check", r).classList.toggle("on", add[k]); draw() });
    draw();
    $("#fp", el).onclick = () => { const t = tot(); pay({amount: t.total, sub: `${al.n} ${f.no} · ${FL.from} → ${FL.to} · ${FL.date} Dec`, coinWhy: "Flight booking", onSuccess: r => {
      const pnr = Math.random().toString(36).slice(2, 8).toUpperCase();
      S.bookings.unshift({k: "flight", t: `${al.n} ${f.no} · ${FL.from} → ${FL.to}`, s: `${dayName(FL.date)}, ${FL.date} Dec · ${f.d} · PNR ${pnr}`, ph: "flights", st: "Confirmed", when: "up"});
      addOrder({id: pnr, cat: "travel", t: `${al.n} ${FL.from} → ${FL.to}`, s: `Flight · PNR ${pnr}`, amt: t.total, st: "Upcoming", vis: ["ph", "flights"], via: r.via});
      addLedger(`${al.n} ${FL.from} → ${FL.to}`, "Flight", -t.total, "plane"); save();
      go("ticket", {pnr, f, coins: r.coins}, {replace: true});
    }}) };
  }};
};
R.ticket = p => {
  const f = p.f, al = AIRLINES[f.al];
  const html = `<div style="position:absolute;left:0;right:0;top:0;height:330px;background:radial-gradient(120% 100% at 50% 0%,#5B2BE0,#2A1471)"></div>${sb(true)}
  <div class="scroll" style="position:relative"><div class="pad">
    <div style="text-align:center;color:#fff;padding:20px 0 24px"><div class="tickc" style="width:72px;height:72px;margin:0 auto;background:#fff"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#5B2BE0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><div class="h2" style="margin-top:16px">Booking confirmed</div><div class="xs" style="opacity:.75;margin-top:4px">E-ticket sent to ${esc(S.user.email)}</div></div>
    <div class="ticket rv" style="animation-delay:.2s">
      <div style="padding:18px"><div class="between"><div class="row" style="gap:10px"><span style="width:32px;height:32px;border-radius:9px;background:${al.c};color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center">${f.al}</span><div><div class="small b">${al.n} · ${f.no}</div><div class="xs t-muted">${FL.cls}</div></div></div><span class="pill">CONFIRMED</span></div>
      <div class="between" style="margin-top:18px"><div><div style="font-size:34px;font-weight:800">${FL.from}</div><div class="xs t-muted">${f.d} · ${city(FL.from).n}</div></div><span class="plane-anim">${ic("plane", 22, "#5B2BE0")}</span><div style="text-align:right"><div style="font-size:34px;font-weight:800">${FL.to}</div><div class="xs t-muted">${f.a} · ${city(FL.to).n}</div></div></div></div>
      <div class="cut"></div>
      <div style="padding:18px;display:grid;grid-template-columns:1fr 1fr;gap:14px"><div><div class="xs t-muted">Passenger</div><b class="small">${esc(S.user.name)}${FL.pax > 1 ? ` +${FL.pax - 1}` : ""}</b></div><div><div class="xs t-muted">Date</div><b class="small">${dayName(FL.date)}, ${FL.date} Dec</b></div><div><div class="xs t-muted">PNR</div><b class="small">${p.pnr}</b></div><div><div class="xs t-muted">Seat</div><b class="small">14A</b></div></div>
      <div style="padding:0 18px 18px"><div class="barcode"></div></div>
    </div>
    <div class="coinbox" style="margin-top:14px">${coinIc()} ${p.coins} SiriPay Coins earned<span class="xs" style="font-weight:500;margin-left:auto">after your trip</span></div>
    <div style="height:16px"></div>
  </div></div>
  <div class="cta"><div class="btn-row"><button class="btn btn-w" onclick="toast('E-ticket downloaded','Saved as PDF','download')">${ic("download", 18)} E-ticket</button><button class="btn btn-p" onclick="go('bookings',{},{reset:true,anim:'fade'})">My bookings</button></div></div>`;
  return {html, mount: () => setTimeout(() => confetti(), 300)};
};

/* ---- hotels ---- */
R.hotels = () => {
  const html = `${sb()}${hdr("Goa · 26-28 Dec", {sub: "2 guests · 1 room", right: `<button class="ibtn" onclick="toast('Filters','Pool · free cancellation','filter')">${ic("filter", 18)}</button>`})}
  <div class="pad"><div class="chips" id="hc">${["Recommended", "Villas", "Beachfront", "Under ₹5,000"].map((c, i) => `<button class="chip ${i ? "" : "on"}" data-c="${c}">${c}</button>`).join("")}</div></div>
  <div class="scroll"><div class="pad" id="hl" style="padding-top:12px"></div></div>`;
  return {html, mount: el => {
    const draw = c => { const list = HOTELS.filter(h => c === "Recommended" || (c === "Villas" && h.id === "villa") || (c === "Beachfront" && /Beach|villa/i.test(h.s + h.n)) || (c === "Under ₹5,000" && h.p < 5000));
      $("#hl", el).innerHTML = list.map((h, i) => `<div class="rv" style="margin-bottom:18px;cursor:pointer;animation-delay:${i * .06}s" onclick="go('hotel',{id:'${h.id}'})">${photo(h.ph, "height:200px;border-radius:22px", `${h.tag ? `<span class="pill w" style="position:absolute;left:12px;top:12px">${h.tag}</span>` : ""}<button class="ibtn glass" style="position:absolute;right:12px;top:12px;width:34px;height:34px" onclick="event.stopPropagation();toast('Saved to wishlist','${h.n}','heart')">${ic("heart", 16, "#fff")}</button>`)}<div class="between" style="margin-top:10px"><b>${h.n}</b><span class="small b">★ ${h.r}</span></div><div class="xs t-muted">${h.s}</div><div class="between" style="margin-top:4px"><span><b>${inr(h.p)}</b><span class="xs t-muted"> / night</span><span class="strike" style="font-size:12px">${inr(h.mrp)}</span></span><span class="pill amb" style="height:20px;font-size:10px">+5% coins</span></div></div>`).join("") || `<div class="empty">No stays match</div>` };
    $$("[data-c]", el).forEach(b => b.onclick = () => { $$("[data-c]", el).forEach(x => x.classList.remove("on")); b.classList.add("on"); draw(b.dataset.c) }); draw("Recommended");
  }};
};
R.hotel = p => {
  const h = HOTELS.find(x => x.id === p.id); let nights = 2, room = 0;
  const rooms = [["Deluxe room", "Breakfast included · free cancellation", 0], ["Premium with pool view", "Breakfast + dinner", 1800]];
  const html = `<div style="position:absolute;left:0;right:0;top:0;height:320px;background:url(${IMG.p(h.ph)}) center/cover"><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35),transparent 40%)"></div></div>${sb(true)}
  <div class="hdr" style="position:relative"><button class="ibtn glass" onclick="back()">${ic("chevL", 20)}</button><span style="flex:1"></span><button class="ibtn glass" onclick="toast('Link copied','Share this stay','share')">${ic("share", 18)}</button><button class="ibtn glass" onclick="toast('Saved to wishlist','${h.n}','heart')">${ic("heart", 18)}</button></div>
  <div class="scroll" style="position:relative"><div style="height:200px"></div><div style="background:var(--bg);border-radius:28px 28px 0 0;padding:22px 20px;min-height:600px">
    <div class="h2">${h.n}</div><div class="small t-muted" style="margin:4px 0 10px">${h.s} · ${h.city}</div><div class="row small"><b>★ ${h.r}</b><span class="t-muted">· 128 reviews</span></div>
    <div class="grid4" style="margin:18px 0">${[["wifi", "Free Wi-Fi"], ["drop", "Pool"], ["dining", "Breakfast"], ["car", "Parking"]].map(([i, n]) => `<div style="text-align:center"><span class="ico-box" style="margin:0 auto">${ic(i, 19)}</span><div class="xs" style="margin-top:6px">${n}</div></div>`).join("")}</div>
    <div class="h3" style="margin-bottom:10px">Choose a room</div>
    <div id="rm">${rooms.map(([n, d, x], i) => `<div class="card li" data-r="${i}" style="margin-bottom:10px;border-radius:16px"><div class="grow"><div class="tt">${n}</div><div class="st">${d}</div><div class="small b" style="margin-top:4px">${inr(h.p + x)}<span class="xs t-muted"> / night</span></div></div><span class="radio ${i === 0 ? "on" : ""}"></span></div>`).join("")}</div>
    <div class="card p16 between"><div><b>Nights</b><div class="xs t-muted">26 Dec check-in</div></div><div class="row"><button class="ibtn" style="width:34px;height:34px" id="nm">${ic("minus", 15)}</button><b id="nn" style="width:20px;text-align:center">2</b><button class="ibtn" style="width:34px;height:34px" id="np">${ic("plus", 15)}</button></div></div>
  </div></div>
  <div class="cta solid"><div class="row"><div style="flex:1"><div style="font-size:20px;font-weight:700" id="ht"></div><div class="xs t-muted" id="hs"></div></div><button class="btn btn-p" style="width:auto;padding:0 26px" id="hb">Reserve</button></div></div>`;
  return {html, mount: el => {
    const tot = () => (h.p + rooms[room][2]) * nights;
    const draw = () => { $("#ht", el).textContent = inr(tot()); $("#hs", el).textContent = `${nights} night${nights > 1 ? "s" : ""} · ${rooms[room][0]}`; $("#nn", el).textContent = nights };
    $$("[data-r]", el).forEach(r => r.onclick = () => { room = +r.dataset.r; $$("[data-r] .radio", el).forEach((x, i) => x.classList.toggle("on", i === room)); draw() });
    $("#nm", el).onclick = () => { nights = Math.max(1, nights - 1); draw() }; $("#np", el).onclick = () => { nights = Math.min(14, nights + 1); draw() };
    draw();
    $("#hb", el).onclick = () => pay({amount: tot(), sub: `${h.n} · ${nights} night${nights > 1 ? "s" : ""}`, coinWhy: "Hotel booking", onSuccess: r => {
      const id = "HT" + Math.floor(1e6 + Math.random() * 9e6);
      S.bookings.unshift({k: "hotel", t: h.n, s: `26-${26 + nights} Dec · ${nights} night${nights > 1 ? "s" : ""} · 2 guests`, ph: h.ph, st: "Confirmed", when: "up"});
      addOrder({id, cat: "travel", t: h.n, s: `Hotel · ${nights} nights`, amt: tot(), st: "Upcoming", vis: ["ph", h.ph], via: r.via}); addLedger(h.n, "Hotel", -tot(), "hotel"); save();
      go("success", {title: "Stay booked", amount: tot(), sub: `${h.n} · check-in 26 Dec`, coins: r.coins, rows: [["Room", rooms[room][0]], ["Booking ID", id], ["Paid via", r.via]], primary: "My bookings", primaryGo: "go('bookings',{},{reset:true,anim:'fade'})", secondary: `${ic("pin", 18)} Directions`, secondaryGo: "toast('Opening maps','" + h.city + "','pin')"}, {replace: true});
    }});
  }};
};

/* ---- bus & trains ---- */
R.transport = p => {
  const bus = p.m === "bus"; const list = bus ? BUSES : TRAINS;
  const html = `${sb()}${hdr(bus ? "Bus tickets" : "Train tickets", {sub: "New Delhi → Jaipur · Fri, 26 Dec"})}
  <div class="scroll"><div class="pad">
    <div class="rv" style="border-radius:22px;overflow:hidden;height:130px;background:url(${IMG.p(bus ? "bus" : "trains")}) center/cover;position:relative"><div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(30,16,70,.85),transparent)"></div><div style="position:absolute;left:18px;top:24px;color:#fff"><div class="h2">DEL → JAI</div><div class="xs" style="opacity:.8">${list.length} ${bus ? "buses" : "trains"} found · ${bus ? "live seat map" : "IRCTC partner"}</div></div></div>
    ${list.map((x, i) => `<div class="card rv" style="padding:16px;margin-top:12px;cursor:pointer;animation-delay:${i * .06}s" onclick="bookTransport('${p.m}',${i})"><div class="between"><div><b class="small">${x.al}</b><div class="xs t-muted">${x.t}</div></div><b style="font-size:18px">${inr(x.p)}</b></div><div class="between" style="margin-top:12px"><b>${x.d}</b><span class="xs t-muted">${x.dur}</span><b>${x.a}</b></div><div class="between xs" style="margin-top:8px"><span class="${String(x.seats).startsWith("WL") ? "" : "t-p"} b" style="${String(x.seats).startsWith("WL") ? "color:#B7791F" : ""}">${bus ? x.seats + " seats left" : x.seats}</span><span class="t-muted">${bus ? "★ 4.4 · Live tracking" : "Free cancellation till chart"}</span></div></div>`).join("")}
    <div style="height:24px"></div>
  </div></div>`;
  return {html};
};
function bookTransport(m, i) {
  const x = (m === "bus" ? BUSES : TRAINS)[i];
  pay({amount: x.p, sub: `${x.al} · DEL → JAI · 26 Dec`, coinWhy: m === "bus" ? "Bus booking" : "Train booking", onSuccess: r => {
    const id = (m === "bus" ? "BS" : "PNR") + Math.floor(1e6 + Math.random() * 9e6);
    S.bookings.unshift({k: m === "bus" ? "bus" : "train", t: `${x.al} · DEL → JAI`, s: `Fri, 26 Dec · ${x.d} · ${id}`, ph: m === "bus" ? "bus" : "trains", st: "Confirmed", when: "up"});
    addOrder({id, cat: "travel", t: `${x.al} · DEL → JAI`, s: `${m === "bus" ? "Bus" : "Train"} · ${id}`, amt: x.p, st: "Upcoming", vis: ["ph", m === "bus" ? "bus" : "trains"], via: r.via}); addLedger(x.al, m === "bus" ? "Bus" : "Train", -x.p, m === "bus" ? "bus" : "train"); save();
    go("success", {title: "Ticket booked", amount: x.p, sub: `${x.al} · departs ${x.d}`, coins: r.coins, rows: [["Booking ID", id], ["Seat", m === "bus" ? "L4 · window" : "C3 · 42"], ["Paid via", r.via]], primary: "My bookings", primaryGo: "go('bookings',{},{reset:true,anim:'fade'})"}, {replace: true});
  }});
}
R.holidays = () => {
  const html = `${sb()}${hdr("Holidays")}<div class="scroll"><div class="pad">${HOLIDAYS.map((h, i) => `<div class="rv" style="margin-bottom:18px;animation-delay:${i * .06}s">${photo(h.ph, "height:190px;border-radius:22px", `<div class="ph-l" style="padding:16px"><b style="font-size:20px">${h.n}</b><span>${h.s}</span></div>`)}<div class="between" style="margin-top:10px"><span><b>${inr(h.p)}</b><span class="xs t-muted"> per person</span></span><button class="pill ink" style="height:34px;padding:0 16px" onclick="bookHoliday('${h.id}')">Book</button></div></div>`).join("")}<div style="height:20px"></div></div></div>`;
  return {html};
};
function bookHoliday(id) { const h = HOLIDAYS.find(x => x.id === id); pay({amount: h.p, sub: `${h.n} · ${h.s}`, coinWhy: "Holiday", onSuccess: r => { const bid = "HL" + Math.floor(1e5 + Math.random() * 9e5); S.bookings.unshift({k: "hotel", t: h.n, s: h.s, ph: h.ph, st: "Confirmed", when: "up"}); addOrder({id: bid, cat: "travel", t: h.n, s: "Holiday package", amt: h.p, st: "Upcoming", vis: ["ph", h.ph], via: r.via}); addLedger(h.n, "Holiday", -h.p, "palm"); save(); go("success", {title: "Holiday booked", amount: h.p, sub: h.n, coins: r.coins, rows: [["Booking ID", bid], ["Paid via", r.via]], primary: "My bookings", primaryGo: "go('bookings',{},{reset:true,anim:'fade'})"}, {replace: true}) }}) }

/* ---- experiences ---- */
R.experiences = p => {
  const html = `${sb()}<div class="hdr"><button class="ibtn" onclick="back()">${ic("chevL", 20)}</button><h2 style="text-align:left">Experiences<span class="sub t-p" style="cursor:pointer" onclick="toast('Location','Showing Delhi NCR','pin')">Delhi NCR ▾</span></h2><button class="ibtn" onclick="go('search',{q:'spa'})">${ic("search", 18)}</button></div>
  <div class="scroll"><div class="pad">
    <div class="hscroll" id="ec">${[{k: "All", ph: "dining"}, ...EXP_CATS].map(c => `<button data-c="${c.k}" style="width:66px;display:flex;flex-direction:column;align-items:center;gap:6px">${c.k === "All" ? `<span style="width:60px;height:60px;border-radius:50%;background:#16112A;display:grid;place-items:center">${ic("grid", 22, "#fff")}</span>` : `<span style="width:60px;height:60px;border-radius:50%;background:url(${IMG.p(c.ph)}) center/cover"></span>`}<span class="xs">${c.k}</span></button>`).join("")}</div>
    <div id="eb"></div>
  </div></div>`;
  return {html, mount: el => {
    let cat = p.cat || "All";
    const card = (v, i) => `<div class="card rv" style="padding:10px;margin-bottom:10px;display:flex;gap:12px;cursor:pointer;animation-delay:${i * .04}s" onclick="go('venue',{id:'${v.id}'})">${photo(v.ph, "width:92px;height:92px;border-radius:12px;flex:none")}<div style="flex:1;min-width:0"><div class="between"><b class="small">${v.n}</b><span class="pill ink" style="height:20px;font-size:10px">${v.r}★</span></div><div class="xs t-muted" style="margin:3px 0">${v.s}</div><div class="xs">${v.cost}</div><span class="pill" style="margin-top:6px;height:20px;font-size:10.5px">${ic("percent", 11, "#5B2BE0", 2)} ${v.deal}</span></div></div>`;
    const draw = () => {
      $$("#ec [data-c]", el).forEach(b => { const on = b.dataset.c === cat; b.querySelector("span").style.boxShadow = on ? "0 0 0 2px #fff,0 0 0 4px #5B2BE0" : "none"; b.querySelector(".xs").style.fontWeight = on ? 700 : 400 });
      const list = VENUES.filter(v => cat === "All" || v.cat === cat);
      $("#eb", el).innerHTML = (cat === "All" ? `<div class="rv" style="margin-top:16px;border-radius:24px;overflow:hidden;position:relative;height:180px;background:url(${IMG.p("rooftop")}) center/cover;cursor:pointer" onclick="go('venue',{id:'skyline'})"><div style="position:absolute;inset:0;background:linear-gradient(180deg,transparent 20%,rgba(10,6,25,.9))"></div><span class="pill w" style="position:absolute;left:14px;top:14px">DINE-OUT FESTIVAL</span><div style="position:absolute;left:16px;bottom:16px;color:#fff"><div style="font-size:26px;font-weight:800;color:#FFD88A">Flat 25% off</div><div class="small">at 120+ rooftop restaurants</div><div class="xs" style="opacity:.7">Pay with SiriPay · ends Sunday</div></div></div>` : "") +
        `<div class="sec-h"><span class="h3">${cat === "All" ? "Top picks near you" : cat}</span><span class="xs t-muted">${list.length} places</span></div>${list.map(card).join("") || `<div class="empty">Nothing here yet</div>`}<div style="height:24px"></div>`;
    };
    $$("#ec [data-c]", el).forEach(b => b.onclick = () => { cat = b.dataset.c; draw() }); draw();
  }};
};
R.venue = p => {
  const v = VENUES.find(x => x.id === p.id); let pk = 0, day = 0, slot = 2, guests = /for 2|for two/i.test(v.pk[0].n) ? 2 : 1;
  const slots = v.cat === "Dining" || v.cat === "Bars" ? ["12:30 PM", "1:30 PM", "7:30 PM", "8:30 PM", "9:30 PM"] : ["11:00 AM", "1:30 PM", "4:00 PM", "6:30 PM"];
  const days = [["Sat", 20], ["Sun", 21], ["Mon", 22], ["Tue", 23], ["Wed", 24]];
  const html = `<div style="position:relative;flex:none;background:url(${IMG.p(v.ph)}) center/cover"><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35),transparent 30%,rgba(10,6,25,.85))"></div>${sb(true)}
  <div class="hdr" style="position:relative"><button class="ibtn glass" onclick="back()">${ic("chevL", 20)}</button><span style="flex:1"></span><button class="ibtn glass" onclick="toast('Link copied','','share')">${ic("share", 18)}</button><button class="ibtn glass" onclick="toast('Saved','${v.n}','heart')">${ic("heart", 18)}</button></div>
  <div style="position:relative;padding:70px 20px 18px;color:#fff"><div class="h1">${v.n}</div><div class="xs" style="opacity:.85;margin-top:4px">${v.s}</div><span class="pill w" style="position:absolute;right:20px;bottom:22px">★ ${v.r}</span></div></div>
  <div class="scroll"><div class="pad" style="padding-top:16px">
    <div class="row" style="background:var(--pl);border-radius:16px;padding:12px 14px">${ic("percent", 20, "#5B2BE0")}<div><div class="small b" style="color:var(--pd)">${v.deal}</div><div class="xs t-p">Applied automatically when you pay</div></div></div>
    <div class="sec-h"><span class="h3">Choose a package</span></div>
    <div id="pk">${v.pk.map((x, i) => `<div class="card li" data-p="${i}" style="margin-bottom:10px;border-radius:16px;${i === 0 ? "box-shadow:0 0 0 1.5px #5B2BE0" : ""}"><div class="grow"><div class="tt">${x.n}</div><div class="st">${x.d}</div></div><div style="text-align:right;margin-right:6px"><b>${inr(x.p)}</b><div class="xs strike" style="margin:0">${inr(x.m)}</div></div><span class="radio ${i === 0 ? "on" : ""}"></span></div>`).join("")}</div>
    <div class="sec-h"><span class="h3">Date &amp; time</span></div>
    <div class="row" style="gap:8px" id="dd">${days.map(([d, n], i) => `<button class="card" data-d="${i}" style="flex:1;padding:8px 0;text-align:center;border-radius:14px"><div class="xs" style="opacity:.7">${d}</div><div class="h3">${n}</div></button>`).join("")}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px" id="ss">${slots.map((s, i) => `<button class="chip" data-s="${i}" style="height:34px;font-size:12.5px">${s}</button>`).join("")}</div>
    <div class="card p16 between" style="margin-top:16px"><div><b>Guests</b><div class="xs t-muted">How many people</div></div><div class="row"><button class="ibtn" style="width:34px;height:34px" id="gm">${ic("minus", 15)}</button><b id="gn" style="width:20px;text-align:center"></b><button class="ibtn" style="width:34px;height:34px" id="gpl">${ic("plus", 15)}</button></div></div>
    <div style="height:20px"></div>
  </div></div>
  <div class="cta solid"><div class="row"><div style="flex:1"><div style="font-size:20px;font-weight:700" id="vt"></div><div class="xs t-muted" id="vs"></div></div><button class="btn btn-p" style="width:auto;padding:0 26px" id="vb">Book now</button></div></div>`;
  return {html, mount: el => {
    const per = () => /for 2|for two|Couple/i.test(v.pk[pk].n) ? 1 : guests;
    const draw = () => {
      $$("[data-p]", el).forEach((r, i) => { r.style.boxShadow = i === pk ? "0 0 0 1.5px #5B2BE0" : ""; $(".radio", r).classList.toggle("on", i === pk) });
      $$("[data-d]", el).forEach((b, i) => { b.style.background = i === day ? "#16112A" : "#fff"; b.style.color = i === day ? "#fff" : "" });
      $$("[data-s]", el).forEach((b, i) => b.classList.toggle("on", i === slot));
      $("#gn", el).textContent = guests;
      const t = v.pk[pk].p * per(); $("#vt", el).textContent = inr(t); $("#vs", el).textContent = `${days[day][0]}, ${days[day][1]} Dec · ${slots[slot]} · ${guests} guest${guests > 1 ? "s" : ""}`;
    };
    $$("[data-p]", el).forEach(r => r.onclick = () => { pk = +r.dataset.p; draw() });
    $$("[data-d]", el).forEach(b => b.onclick = () => { day = +b.dataset.d; draw() });
    $$("[data-s]", el).forEach(b => b.onclick = () => { slot = +b.dataset.s; draw() });
    $("#gm", el).onclick = () => { guests = Math.max(1, guests - 1); draw() }; $("#gpl", el).onclick = () => { guests = Math.min(10, guests + 1); draw() };
    draw();
    $("#vb", el).onclick = () => { const t = v.pk[pk].p * per(); pay({amount: t, sub: `${v.n} · ${v.pk[pk].n}`, coinWhy: "Experience", onSuccess: r => {
      const id = "EXP-" + Math.floor(10000 + Math.random() * 89999), when = `${days[day][0]}, ${days[day][1]} Dec · ${slots[slot]}`;
      S.bookings.unshift({k: "exp", t: `${v.n} · ${v.pk[pk].n}`, s: `${when} · ${guests} guest${guests > 1 ? "s" : ""}`, ph: v.ph, st: "Confirmed", when: "up"});
      addOrder({id, cat: "exp", t: `${v.n} · ${v.pk[pk].n}`, s: `Experience · ${days[day][0]}, ${days[day][1]} Dec`, amt: t, st: "Upcoming", vis: ["ph", v.ph], via: r.via}); addLedger(v.n, "Experience", -t, "sparkle"); save();
      go("success", {title: "Slot booked!", amount: t, sub: `${v.n} · ${v.pk[pk].n}`, coins: r.coins, rows: [["Date & time", when], ["Guests", guests], ["Paid via", r.via], ["Booking ID", id]], primary: "My bookings", primaryGo: "go('bookings',{},{reset:true,anim:'fade'})", secondary: `${ic("pin", 18)} Directions`, secondaryGo: "toast('Opening maps','" + v.n + "','pin')"}, {replace: true});
    }}) };
  }};
};

R.bookings = () => {
  const html = `${sb()}${hdr("My bookings", {right: `<button class="ibtn" onclick="travelSheet()">${ic("plus", 19)}</button>`})}
  <div class="pad"><div id="bseg">${seg([`Upcoming (${S.bookings.filter(b => b.when === "up").length})`, "Completed", "Cancelled"])}</div><div class="chips" id="bf" style="margin-top:12px">${["All", "Flights", "Hotels", "Experiences", "Bus & train"].map((c, i) => `<button class="chip ${i ? "" : "on"}" data-f="${c}">${c}</button>`).join("")}</div></div>
  <div class="scroll"><div class="pad" id="bl" style="padding-top:12px"></div></div>`;
  return {html, mount: el => {
    let t = 0, f = "All";
    const kind = {Flights: ["flight"], Hotels: ["hotel"], Experiences: ["exp"], "Bus & train": ["bus", "train"]};
    const draw = () => {
      const w = ["up", "past", "cancel"][t];
      const list = S.bookings.filter(b => b.when === w && (f === "All" || kind[f].includes(b.k)));
      $("#bl", el).innerHTML = list.map((b, i) => `<div class="card rv" style="padding:12px;margin-bottom:12px;animation-delay:${i * .04}s"><div class="row" style="align-items:flex-start">${photo(b.ph, "width:76px;height:76px;border-radius:12px;flex:none")}<div style="flex:1;min-width:0"><div class="between"><span class="cap" style="font-size:10px">${({flight: "Flight", hotel: "Stay", exp: "Experience", bus: "Bus", train: "Train"})[b.k]}</span>${statusPill(b.st === "Confirmed" ? "Confirmed" : b.st)}</div><div class="small b" style="margin-top:4px">${b.t}</div><div class="xs t-muted">${b.s}</div></div></div>
        ${w === "up" ? `<div class="between" style="margin-top:12px;padding-top:10px;border-top:1px solid #F0EEF5"><button class="small t-muted b" onclick="toast('Booking details','${esc(b.t)}','info')">View details</button><div class="row" style="gap:14px"><button class="small t-red b" onclick="cancelBooking(${S.bookings.indexOf(b)})">Cancel</button><button class="small t-p b" onclick="toast('${b.k === "flight" ? "E-ticket downloaded" : b.k === "exp" ? "Opening maps" : "Voucher downloaded"}','','${b.k === "exp" ? "pin" : "download"}')">${b.k === "flight" ? "E-ticket" : b.k === "exp" ? "Directions" : "Voucher"}</button></div></div>` : w === "past" ? `<div class="between" style="margin-top:12px;padding-top:10px;border-top:1px solid #F0EEF5"><span class="xs t-muted">How was it?</span><span class="row" style="gap:2px">${[1, 2, 3, 4, 5].map(s => `<button onclick="this.parentElement.querySelectorAll('button').forEach((x,i)=>x.style.color=i<${s}?'#E7B23C':'#D5D1DF');toast('Thanks for rating','${s} star${s > 1 ? "s" : ""}','star')" style="color:#D5D1DF;font-size:18px">★</button>`).join("")}</span></div>` : ""}</div>`).join("") || `<div class="empty">${ic("calendar", 40, "#C9C4D6")}<div class="b" style="color:var(--ink);margin:12px 0 4px">No bookings here</div><div class="small">Plan your next trip in Travel</div><button class="btn btn-p" style="margin-top:16px;height:46px" onclick="travelSheet()">Explore travel</button></div>`;
    };
    segBind($("#bseg .seg", el), i => { t = i; draw() });
    $$("[data-f]", el).forEach(b => b.onclick = () => { $$("[data-f]", el).forEach(x => x.classList.remove("on")); b.classList.add("on"); f = b.dataset.f; draw() });
    draw();
  }};
};
function cancelBooking(i) {
  const b = S.bookings[i];
  sheet({title: "Cancel this booking?", sub: b.t, body: `<div class="card p16 small"><div class="kv"><span>Refund</span><b>As per partner policy</b></div><div class="kv"><span>Refund to</span><b>Original payment method</b></div><div class="kv"><span>Time</span><b>3-5 working days</b></div></div><div class="btn-row" style="margin-top:16px"><button class="btn btn-w" onclick="closeSheet()">Keep it</button><button class="btn" style="background:#E5484D;color:#fff" id="cb">Cancel booking</button></div>`, mount: sh => $("#cb", sh).onclick = () => { b.when = "cancel"; b.st = "Cancelled"; save(); markDirty(); const paid = b.amt || 3545, fee = Math.round(paid * .42), ref = paid - fee; closeSheet(() => go("success", {title: "Booking cancelled", amount: ref, sub: `${b.t} · refund`, rows: [["Paid", inr(paid)], ["Cancellation charges", "− " + inr(fee)], ["Refund to", "Original payment method"], ["Arrives", "5-7 working days"]], primary: "Done", primaryGo: "back()", secondary: "Help", secondaryGo: "go('help')"})) }});
}
