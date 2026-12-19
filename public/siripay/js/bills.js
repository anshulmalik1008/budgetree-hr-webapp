/* Recharge & bills */
R.bills = () => {
  const html = `${sb()}${hdr("Recharge &amp; Bills", {right: `<button class="ibtn" onclick="go('orders',{f:2})">${ic("history", 19)}</button>`})}
  <div class="scroll"><div class="pad">
    <div class="rv" style="border-radius:22px;overflow:hidden;position:relative;padding:18px;color:#fff;background:#1E1046 url(${IMG.p("electricity")}) right/cover;cursor:pointer" onclick="go('bill',{k:'electricity'})"><div style="position:absolute;inset:0;background:linear-gradient(90deg,#1E1046 45%,rgba(30,16,70,.3))"></div><div style="position:relative"><div class="xs" style="color:#FFD88A">BSES Rajdhani · due 24 Dec</div><div style="font-size:30px;font-weight:700;margin:4px 0">${inr(2340)}</div><div class="xs" style="opacity:.7">CA 1520 8834</div></div><span class="pill w" style="position:absolute;right:16px;bottom:16px;height:34px;padding:0 16px">Pay now</span></div>
    <div class="sec-h"><span class="h3">Recharge</span></div>${tileGrid(SERVICES.pay.filter(s => ["mobile", "dth", "fastag", "ncmc", "meter", "subscription"].includes(s.k)), s => svcGo(s).replace("sheetGo", "go"))}
    <div class="sec-h"><span class="h3">Pay bills</span></div>${tileGrid(SERVICES.pay.filter(s => !["mobile", "dth", "fastag", "ncmc", "meter", "subscription"].includes(s.k)), s => svcGo(s).replace("sheetGo", "go"))}
    <div class="row xs t-muted" style="justify-content:center;margin:22px 0 30px;gap:6px">${ic("shield", 14)} Bills paid via Bharat BillPay (BBPS) · RBI regulated</div>
  </div></div>`;
  return {html};
};

/* ---- mobile recharge ---- */
let MR = {num: "", op: "Jio", circle: "Delhi NCR", name: ""};
const OPS = {Jio: "#0F3CC9", Airtel: "#E40000", Vi: "#EE2737", BSNL: "#1C75BC"};
R.mobile = p => {
  if (p.num) { MR.num = p.num; MR.op = p.op || "Jio"; MR.name = p.name || "" }
  if (!MR.num) { MR.num = S.user.phone; MR.name = "My number" }
  const html = `${sb()}${hdr("Mobile recharge")}
  <div class="scroll"><div class="pad">
    <div class="field"><label>Mobile number</label><div class="inp" id="mi"><span class="pre">+91</span><input id="mnum" inputmode="numeric" maxlength="10" value="${MR.num}" placeholder="10-digit number"><button id="mct" aria-label="Pick from contacts">${ic("contacts", 21, "#5B2BE0")}</button></div></div>
    <div id="opc"></div>
    <div class="search" style="margin:16px 0 12px">${ic("search", 18)}<input id="ps" placeholder="Search plan or enter amount" inputmode="numeric"></div>
    <div class="chips" id="pc">${["Popular", "Unlimited", "Data", "Annual", "Top-up", "OTT"].map((c, i) => `<button class="chip ${i ? "" : "on"}" data-c="${c}">${c}</button>`).join("")}</div>
    <div id="pl" style="margin-top:14px"></div>
    <div style="height:20px"></div>
  </div></div>`;
  return {html, mount: el => {
    let cat = "Popular", q = "";
    const opc = $("#opc", el), n = $("#mnum", el);
    const drawOp = () => {
      const ok = validPhone(MR.num);
      opc.innerHTML = ok ? `<div class="card rv" style="padding:12px 14px;display:flex;align-items:center;gap:12px"><span style="width:40px;height:40px;border-radius:50%;background:${OPS[MR.op]};color:#fff;display:grid;place-items:center;font-weight:700;font-size:12px">${MR.op}</span><div style="flex:1"><div class="small b">${MR.op} Prepaid · ${MR.circle}${MR.name ? ` · <span class="t-muted" style="font-weight:500">${esc(MR.name)}</span>` : ""}</div><div class="xs ${MR.num === S.user.phone ? "t-red b" : "t-muted"}">${MR.num === S.user.phone ? "Current plan expires in 3 days" : "Operator detected automatically"}</div></div><button class="small t-p b" id="chop">Change</button></div>` : MR.num.length ? `<div class="hint ${MR.num.length === 10 ? "err" : ""}">${MR.num.length === 10 ? "Enter a valid mobile number" : "Keep typing…"}</div>` : "";
      const c = $("#chop", el); if (c) c.onclick = () => sheet({title: "Choose operator", body: `<div class="card list">${Object.keys(OPS).map(o => `<div class="li" onclick="MR.op='${o}';closeSheet(()=>refresh())"><span style="width:34px;height:34px;border-radius:50%;background:${OPS[o]};color:#fff;display:grid;place-items:center;font-weight:700;font-size:10px">${o}</span><div class="grow tt">${o} Prepaid</div><span class="radio ${MR.op === o ? "on" : ""}"></span></div>`).join("")}</div>`});
      drawPlans();
    };
    const drawPlans = () => {
      const ok = validPhone(MR.num);
      const list = PLANS.filter(pl => (q ? String(pl.p).includes(q) : pl.tags.includes(cat)));
      $("#pl", el).innerHTML = !ok ? `<div class="empty small">Enter a mobile number to see plans</div>` : list.length ? list.map((pl, i) => `<div class="card rv" style="padding:16px;margin-bottom:10px;cursor:pointer;animation-delay:${i * .04}s;${pl.top ? "box-shadow:0 0 0 1.5px #5B2BE0,var(--sh)" : ""};position:relative" onclick="rechargePlan(${pl.p})">${pl.top ? `<span class="pill" style="position:absolute;top:-10px;left:14px;background:#5B2BE0;color:#fff;height:20px;font-size:10px">MOST POPULAR</span>` : ""}<div class="row"><b style="font-size:22px;width:90px">${inr(pl.p)}</b><div style="flex:1"><div class="xs t-faint">Validity</div><div class="small b">${pl.v}</div></div><div style="flex:1"><div class="xs t-faint">Data</div><div class="small b">${pl.d}</div></div></div><div class="between" style="margin-top:10px;padding-top:10px;border-top:1px solid #F0EEF5"><span class="xs t-muted">${pl.x}</span>${ic("chevR", 16, "#A29DB3")}</div></div>`).join("")
        : q && +q >= 10 ? `<div class="card p16" style="cursor:pointer" onclick="rechargePlan(${+q})"><div class="between"><div><b>Recharge ${inr(+q)}</b><div class="xs t-muted">Custom amount · talktime as per operator</div></div><span class="pill ink">Pay</span></div></div>` : `<div class="empty small">No plans match</div>`;
    };
    n.oninput = () => { n.value = n.value.replace(/\D/g, "").slice(0, 10); MR.num = n.value; MR.name = MR.num === S.user.phone ? "My number" : ""; if (MR.num.length === 10) { MR.op = ["Jio", "Airtel", "Vi"][+MR.num[9] % 3]; $("#mi", el).classList.add("ok") } else $("#mi", el).classList.remove("ok"); drawOp() };
    $("#mct", el).onclick = () => { if (S.perms.contacts === "allowed") go("contacts"); else permDialog("contacts", ok => ok ? go("contacts") : toast("Contacts not allowed", "Type the number instead", "info")) };
    $$("#pc .chip", el).forEach(c => c.onclick = () => { $$("#pc .chip", el).forEach(x => x.classList.remove("on")); c.classList.add("on"); cat = c.dataset.c; q = ""; $("#ps", el).value = ""; drawPlans() });
    $("#ps", el).oninput = e => { q = e.target.value.replace(/\D/g, ""); e.target.value = q; drawPlans() };
    drawOp();
  }};
};
function rechargePlan(amt) {
  const pl = PLANS.find(p => p.p === amt);
  const off = amt === 299 && MR.num === S.user.phone ? 5 : 0;
  pay({amount: amt - off, sub: `${MR.op} prepaid · ${fmtPhone(MR.num)}${pl ? ` · ${pl.v}` : ""}`, coinWhy: "Mobile recharge", onSuccess: r => {
    const id = rid();
    addOrder({id, cat: "bill", t: `${MR.op} prepaid · ${MR.num.slice(0, 5)} ${MR.num.slice(5)}`, s: `Recharge · ₹${amt} plan`, amt: amt - off, st: "Success", vis: ["ph", "mobile"], via: r.via, plan: pl ? `₹${amt} · ${pl.v} · ${pl.d}` : `₹${amt}`});
    addLedger(`${MR.op} prepaid`, `₹${amt} plan`, -(amt - off), "phone"); save();
    go("success", {title: "Recharge successful", amount: amt - off, sub: `${MR.op} · ${fmtPhone(MR.num)}`, coins: r.coins, rows: [["Plan", pl ? `${pl.v} · ${pl.d}` : "Custom amount"], ["Paid via", r.via], ["Order ID", id], ["Operator ref.", "JIO" + Math.floor(1e7 + Math.random() * 9e7)]], primary: "Done", secondary: `${ic("refresh", 18)} Recharge again`, secondaryGo: "back()"}, {replace: true});
  }});
}
R.contacts = () => {
  const html = `${sb()}${hdr("Recharge for")}
  <div class="pad"><div class="search">${ic("search", 18)}<input id="cs" placeholder="Search name or number"></div></div>
  <div class="scroll"><div class="pad" id="cl"></div></div>`;
  return {html, mount: el => {
    const draw = q => {
      const list = CONTACTS.filter(c => (c.n + c.m).toLowerCase().includes(q));
      $("#cl", el).innerHTML = (!q ? `<div class="sec-h" style="margin-top:16px"><span class="b">Recent</span></div><div class="row" style="gap:18px">${CONTACTS.slice(3, 7).map(c => `<button style="display:flex;flex-direction:column;align-items:center;gap:6px" onclick="pickContact('${c.m}')"><span class="avatar" style="width:52px;height:52px">${initials(c.n)}</span><span class="xs">${c.n.split(" ")[0]}</span></button>`).join("")}</div>` : "") +
      `<div class="sec-h"><span class="b">All contacts</span><span class="xs t-muted">${list.length}</span></div><div class="card list">${list.map(c => `<div class="li" onclick="pickContact('${c.m}')"><span class="avatar" style="width:40px;height:40px;font-size:13px">${initials(c.n)}</span><div class="grow"><div class="tt">${c.n}</div><div class="st">${fmtPhone(c.m)}</div></div><span class="pill" style="background:#F3F1F8;color:var(--ink2)">${c.op}</span></div>`).join("") || `<div class="empty small">No contacts found</div>`}</div><div style="height:30px"></div>`;
    };
    $("#cs", el).oninput = e => draw(e.target.value.trim().toLowerCase()); draw("");
  }};
};
function pickContact(m) { const c = CONTACTS.find(x => x.m === m); MR.num = m; MR.op = c.op; MR.name = c.n; const t = stack[stack.length - 2]; if (t) t.dirty = true; back() }

/* ---- generic bill ---- */
R.bill = p => {
  const B = BILLERS[p.k]; const st = {biller: B.billers[0], id: "", fetched: false};
  const html = `${sb()}${hdr(B.label)}
  <div class="scroll"><div class="pad">
    <div class="card li" id="bl" style="border-radius:18px"><span class="ico-box">${ic(B.ic, 20)}</span><div class="grow"><div class="tt" id="bn">${B.billers[0]}</div><div class="st t-p b">${S.perms.location === "allowed" || S.perms.location === "once" ? "Detected near you · " : ""}Change biller</div></div>${ic("chevD", 18, "#A29DB3")}</div>
    <div class="field" style="margin-top:16px"><label>${B.field}</label><div class="inp" id="bi"><input id="bid" placeholder="${B.ph}" autocomplete="off"><button class="xs t-p b" id="demo">Use demo</button></div><div class="hint" id="bh">We'll fetch your latest bill instantly</div></div>
    <div id="bd"></div>
  </div></div>
  <div class="cta"><button class="btn btn-p dis" id="bgo">Fetch bill</button></div>`;
  return {html, mount: el => {
    const inp = $("#bid", el), b = $("#bgo", el), bd = $("#bd", el);
    $("#bl", el).onclick = () => sheet({title: "Select biller", body: `<div class="card list">${B.billers.map(x => `<div class="li" data-b="${esc(x)}"><span class="ico-box">${ic(B.ic, 18)}</span><div class="grow tt">${x}</div><span class="radio ${x === st.biller ? "on" : ""}"></span></div>`).join("")}</div>`, mount: sh => $$("[data-b]", sh).forEach(r => r.onclick = () => { st.biller = r.dataset.b; $("#bn", el).textContent = st.biller; st.fetched = false; bd.innerHTML = ""; check(); closeSheet() })});
    const check = () => { st.id = inp.value.trim(); b.classList.toggle("dis", st.id.length < 4); b.textContent = st.fetched ? `Pay ${inr(B.amount)}` : "Fetch bill" };
    inp.oninput = () => { st.fetched = false; bd.innerHTML = ""; check() };
    $("#demo", el).onclick = () => { inp.value = B.demo; inp.oninput() };
    b.onclick = async () => {
      if (st.fetched) return payBill(p.k, st);
      b.innerHTML = `<span class="spin"></span> Fetching bill`;
      bd.innerHTML = `<div class="card p16" style="margin-top:4px">${[70, 50, 60, 40, 55].map(w => `<div class="skel" style="height:14px;width:${w}%;margin:10px 0"></div>`).join("")}</div>`;
      await wait(1300);
      st.fetched = true;
      bd.innerHTML = `<div class="card p16 rv"><div class="between"><b>Bill details</b><span class="pill">Fetched</span></div><div class="divider"></div>
        <div class="kv"><span>Customer name</span><b>${esc(S.user.name)}</b></div><div class="kv"><span>${B.field}</span><b>${esc(st.id)}</b></div><div class="kv"><span>Bill date</span><b>04 Dec 2026</b></div><div class="kv"><span>Due</span><b>${B.due}</b></div>
        <div class="kv total"><span style="color:var(--ink)">Amount due</span><span>${inr(B.amount, 2)}</span></div></div>
        <div class="card rv" style="margin-top:10px;animation-delay:.08s"><div class="li" onclick="S.autopay['${p.k}']=!S.autopay['${p.k}'];save();this.querySelector('.tg').classList.toggle('on');toast(S.autopay['${p.k}']?'AutoPay on':'AutoPay off',S.autopay['${p.k}']?'We\\'ll pay on the due date':'You\\'ll pay manually','clock')">${ic("clock", 20, "#3A3550")}<div class="grow"><div class="tt">Enable AutoPay</div><div class="st">Never miss a due date</div></div>${toggle(S.autopay[p.k], "")}</div></div>
        <div class="coinbox rv" style="margin-top:10px;animation-delay:.12s">${coinIc()} Earn ${Math.round(B.amount / 100)} SiriPay Coins on this payment</div>`;
      check();
    };
    check();
  }};
};
function payBill(k, st) {
  const B = BILLERS[k];
  pay({amount: B.amount, sub: `${st.biller} · ${B.label.toLowerCase()}`, coinWhy: B.label, onSuccess: r => {
    const id = rid(), ref = "BD0" + Math.floor(1e8 + Math.random() * 9e8);
    addOrder({id, cat: "bill", t: `${st.biller.replace(" Power Ltd", "")} · ${B.label.replace(" bill", "").toLowerCase()}`, s: `Bill · BBPS ref ${ref}`, amt: B.amount, st: "Paid", vis: ["ph", SERVICES.pay.find(s => s.k === k).ph], via: r.via});
    addLedger(st.biller, B.label, -B.amount, B.ic); save();
    go("success", {title: "Payment successful", amount: B.amount, sub: `${st.biller} · ${B.label}`, coins: r.coins, rows: [["Paid via", r.via], ["Transaction ID", id], ["BBPS ref.", ref], ["Date & time", new Date().toLocaleString("en-IN", {day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit"})]]}, {replace: true});
  }});
}

/* ---- FASTag ---- */
R.fastag = () => {
  const html = `${sb()}${hdr("FASTag recharge")}
  <div class="scroll"><div class="pad">
    <div class="field"><label>Vehicle number</label><div class="inp" id="fi">${ic("car", 20, "#6E6982")}<input id="vn" placeholder="e.g. DL 3C AB 1234" style="text-transform:uppercase;letter-spacing:1px;font-weight:600" maxlength="13"></div><div class="hint">Your FASTag bank is detected automatically</div></div>
    <div id="fd"></div>
  </div></div>
  <div class="cta"><button class="btn btn-p dis" id="fgo">Continue</button></div>`;
  return {html, mount: el => {
    let amt = 500, found = false; const vn = $("#vn", el), b = $("#fgo", el), fd = $("#fd", el);
    const draw = async () => {
      const v = vn.value.toUpperCase().replace(/[^A-Z0-9 ]/g, "");
      vn.value = v; const ok = v.replace(/ /g, "").length >= 8;
      if (!ok) { found = false; fd.innerHTML = ""; b.classList.add("dis"); return }
      if (!found) { fd.innerHTML = `<div class="card p16">${[60, 40, 70].map(w => `<div class="skel" style="height:14px;width:${w}%;margin:10px 0"></div>`).join("")}</div>`; await wait(900); found = true }
      fd.innerHTML = `<div class="card li rv" style="border-radius:18px"><img src="${IMG.b("hdfc")}" style="width:40px;height:40px;border-radius:10px"><div class="grow"><div class="tt">HDFC Bank FASTag</div><div class="st t-p b">Auto-detected</div></div></div>
        <div class="card p16 rv" style="margin-top:10px;animation-delay:.05s"><div class="kv"><span>Customer</span><b>${esc(S.user.name)}</b></div><div class="kv"><span>Vehicle class</span><b>Car / Jeep / Van</b></div><div class="kv"><span>Current balance</span><b>₹185.40</b></div></div>
        <div class="small b" style="margin:18px 0 10px">Recharge amount</div><div class="inp"><span class="pre">₹</span><input id="fa" inputmode="numeric" value="${amt}" style="font-size:22px;font-weight:700"></div>
        <div class="row" style="gap:8px;margin-top:10px">${[300, 500, 1000, 2000].map(a => `<button class="chip ${a === amt ? "on" : ""}" style="flex:1;justify-content:center" data-a="${a}">${inr(a)}</button>`).join("")}</div>`;
      $$("[data-a]", el).forEach(c => c.onclick = () => { amt = +c.dataset.a; draw() });
      $("#fa", el).oninput = e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 5); amt = +e.target.value; $$("[data-a]", el).forEach(c => c.classList.toggle("on", +c.dataset.a === amt)); b.textContent = `Proceed to pay ${inr(amt)}`; b.classList.toggle("dis", amt < 100) };
      b.textContent = `Proceed to pay ${inr(amt)}`; b.classList.toggle("dis", amt < 100);
    };
    let t; vn.oninput = () => { clearTimeout(t); t = setTimeout(draw, 350) };
    b.onclick = () => pay({amount: amt, sub: `HDFC FASTag · ${vn.value}`, coinWhy: "FASTag", onSuccess: r => {
      const id = rid(); addOrder({id, cat: "bill", t: `HDFC FASTag · ${vn.value}`, s: "Recharge", amt, st: "Success", vis: ["ph", "fastag"], via: r.via}); addLedger("HDFC FASTag", "Recharge", -amt, "car"); save();
      go("success", {title: "FASTag recharged", amount: amt, sub: `${vn.value} · new balance ${inr(185.4 + amt, 2)}`, coins: r.coins, rows: [["Paid via", r.via], ["Order ID", id], ["Bank", "HDFC Bank"]]}, {replace: true});
    }});
  }};
};
