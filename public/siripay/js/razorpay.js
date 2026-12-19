/* Payment: SiriPay summary -> Razorpay checkout -> result. Used by every vertical. */
let PAY = null;
const UPI_APPS = [["gpay", "GPay", "#4285F4", "G"], ["phonepe", "PhonePe", "#5F259F", "Pe"], ["paytm", "Paytm", "#00B9F1", "Pt"], ["bhim", "BHIM", "#F37021", "B"], ["cred", "CRED", "#1A1A1A", "C"]];
const rzMark = (s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 20 17"><path d="M7 0h9l-9 16H0z" fill="#3395FF"/><path d="M13.5 6h6.5l-6 10.5H7.5z" fill="#072654"/></svg>`;
const secured = (light) => `<div class="rz-sec" style="${light ? "color:#CBBFF2" : ""}">${ic("lock", 12, light ? "#CBBFF2" : "#6E6982")} Secured by ${rzMark(14)} <b style="${light ? "color:#fff" : ""}">Razorpay</b></div>`;
const upiIc = (k, sel) => { const a = UPI_APPS.find(x => x[0] === k); return `<button class="upi ${sel ? "on" : ""}" data-upi="${k}"><span><i style="background:${a[2]}">${a[3]}</i></span>${a[1]}</button>` };

/* o: {amount, sub, items?:[{img,t,s,amt}], rows?:[[k,v,cls]], art, coinWhy, onSuccess, useWallet?} */
function pay(o) { PAY = {useWallet: o.useWallet !== false && S.coins > 0, ...o}; go("payment") }
const coinCap = () => PAY.coinFull ? PAY.amount : Math.floor(PAY.amount * .10);
const payWallet = () => PAY.useWallet ? Math.min(S.coins, coinCap()) : 0;
const payRest = () => PAY.amount - payWallet();

R.payment = () => {
  const o = PAY, w = payWallet(), rest = payRest();
  const items = o.items || [{img: o.art, t: o.sub, s: "", amt: o.amount}];
  const html = `${sb()}${hdr("Payment", {sub: "Review and pay"})}
  <div class="scroll"><div class="pad">
    <div class="card list rv">${items.map(i => `<div class="li" style="cursor:default">${i.img ? `<img src="${i.img}" style="width:58px;height:38px;border-radius:8px;object-fit:cover">` : `<span class="ico-box">${ic(i.ic || "receipt", 19)}</span>`}<div class="grow"><div class="tt" style="font-size:13.5px">${i.t}</div>${i.s ? `<div class="st">${i.s}</div>` : ""}</div><b class="small">${inr(i.amt)}</b></div>`).join("")}</div>
    ${o.rows ? `<div class="card p16 rv" style="margin-top:12px;animation-delay:.05s">${o.rows.map(([k, v, c]) => `<div class="kv"><span>${k}</span><b class="${c || ""}">${v}</b></div>`).join("")}<div class="kv total"><span style="color:var(--ink)">Order total</span><span>${inr(o.amount)}</span></div></div>` : ""}
    <div class="card rv" style="margin-top:12px;animation-delay:.1s"><div class="li" id="wt">${coinIc(40)}<div class="grow"><div class="tt">Use SiriPay Coins</div><div class="st ${w ? "t-p b" : ""}">${S.coins.toLocaleString("en-IN")} coins${w ? ` · − ${inr(w)}` : ""}</div></div>${toggle(o.useWallet && S.coins > 0, "")}</div><div class="xs t-muted" style="padding:0 16px 12px;margin-top:-4px">${o.coinFull ? "Gift cards: coins can pay the full amount" : `Coins can cover up to 10% here (${inr(coinCap())})`}</div></div>
    ${rest > 0 ? `<div class="row rv" style="margin-top:12px;background:var(--pl);border-radius:16px;padding:13px 14px;animation-delay:.15s">${ic("shield", 22, "#5B2BE0")}<div><div class="small b" style="color:var(--pd)">You'll pay ${inr(rest)} on Razorpay</div><div class="xs t-p">UPI, cards, netbanking, wallets &amp; EMI</div></div></div>` : `<div class="row rv" style="margin-top:12px;background:var(--pl);border-radius:16px;padding:13px 14px">${ic("check", 20, "#5B2BE0", 2.4)}<div class="small b" style="color:var(--pd)">Fully paid with SiriPay Coins</div></div>`}
    <div style="height:20px"></div>
  </div></div>
  <div class="cta solid" style="padding-bottom:4px"><button class="btn btn-p" id="pb">${rest > 0 ? `Pay ${inr(rest)}` : `Pay with ${o.amount.toLocaleString("en-IN")} coins`}</button>${secured()}</div>`;
  return {html, mount: el => {
    $("#wt", el).onclick = () => { if (!S.coins) return toast("No SiriPay Coins yet", "You'll get them as refunds and rewards", "info"); PAY.useWallet = !PAY.useWallet; refresh() };
    $("#pb", el).onclick = () => payRest() > 0 ? go("rzp", {}, {anim: "up"}) : go("rzproc", {method: "SiriPay Coins"}, {anim: "fade"});
  }};
};

/* ---- Razorpay checkout ---- */
function rzHead(back = false) {
  return `<div class="rz-head">${sb(true)}<div class="between" style="padding:6px 16px 0"><button class="ibtn glass" onclick="${back ? "back()" : "rzClose()"}" aria-label="Back">${ic(back ? "chevL" : "chevL", 20, "#fff")}</button><button class="ibtn glass" onclick="rzClose()" aria-label="Close">${ic("x", 18, "#fff")}</button></div>
    <div style="margin-top:-36px"><div class="lg"><img src="assets/fav.svg" width="32"></div><div class="b" style="margin-top:8px">SiriPay</div><div class="xs" style="color:#CBBFF2">Budgetree Technology Pvt. Ltd.</div><div style="font-size:30px;font-weight:700;margin-top:10px;letter-spacing:-.8px">${inr(payRest())}</div></div></div>`;
}
function rzClose() {
  sheet({title: "Cancel payment?", sub: `${inr(payRest())} to SiriPay`, body: `<div class="small t-muted" style="margin-bottom:16px">Your order is saved. You can pay later from the same screen.</div><div class="btn-row"><button class="btn btn-w" onclick="closeSheet()">Continue paying</button><button class="btn" style="background:#E5484D;color:#fff" onclick="closeSheet(()=>go('rzfail',{reason:'You cancelled the payment',method:'-'},{anim:'fade'}))">Cancel</button></div>`});
}
R.rzp = () => {
  const html = `${rzHead()}<div class="rz-body"><div class="scroll"><div class="pad" style="padding-top:18px">
    <div class="card li" style="border-radius:16px;cursor:default">${ic("person", 20, "#6E6982")}<div class="grow"><div class="tt" style="font-size:13.5px">${fmtPhone(S.user.phone)}</div><div class="st">${esc(S.user.email)}</div></div><button class="small t-p b" onclick="toast('Contact details','Taken from your SiriPay profile','person')">Edit</button></div>
    <div class="between" style="margin:20px 0 10px"><b>UPI · pay with any app</b><span class="pill" style="height:22px;font-size:10.5px">Recommended</span></div>
    <div class="card" style="padding:14px 8px;display:flex;justify-content:space-around">${UPI_APPS.map(a => upiIc(a[0])).join("")}</div>
    <div class="b" style="margin:22px 0 10px">All payment methods</div>
    <div class="card list">${[["qr", "UPI QR", "Scan with any UPI app", "qr"], ["send", "UPI ID", "Pay with your VPA, e.g. name@okhdfc", "upiid"], ["card", "Cards", "Visa, Mastercard, RuPay, Amex", "card", "Saved •• 4417"], ["building", "Netbanking", "All Indian banks", "nb"], ["wallet", "Wallets", "Paytm, Amazon Pay, Mobikwik", "wallets"], ["percent", "EMI", "Cards &amp; cardless · from ₹490/mo", "emi"], ["clock", "Pay Later", "Simpl, LazyPay, ICICI PayLater", "paylater"]].map(([i, t, s, v, tag]) => `<div class="li" onclick="go('rzv',{v:'${v}'})"><span class="ico-box" style="width:34px;height:34px">${ic(i, 17)}</span><div class="grow"><div class="tt" style="font-size:13.5px">${t}</div><div class="st">${s}</div></div>${tag ? `<span class="pill" style="background:#F3F1F8;color:var(--ink2);height:20px;font-size:10px">${tag}</span>` : ic("chevR", 16, "#A29DB3")}</div>`).join("")}</div>
  </div></div>${secured()}</div>`;
  return {html, cls: "rz", mount: el => $$("[data-upi]", el).forEach(b => b.onclick = () => { b.classList.add("on"); setTimeout(() => go("rzv", {v: "upiapp", app: b.dataset.upi}), 180) })};
};

const BANKS_NB = [["hdfc", "HDFC"], ["icic", "ICICI"], ["sbin", "SBI"], ["utib", "Axis"], ["barb", "BoB"], ["cnrb", "Canara"]];
R.rzv = p => {
  const v = p.v; let body = "", cta = "";
  if (v === "upiapp") {
    const a = UPI_APPS.find(x => x[0] === p.app);
    body = `<div style="text-align:center;padding-top:26px"><div style="position:relative;width:92px;height:92px;margin:0 auto"><span class="ring-pulse"></span><span style="width:92px;height:92px;border-radius:50%;background:${a[2]};color:#fff;font-weight:800;font-size:26px;display:grid;place-items:center">${a[3]}</span></div>
      <div class="h3" style="margin-top:24px">Complete the payment in ${a[1]}</div><div class="small t-muted" style="margin-top:4px">We sent a request to your ${a[1]} app</div>
      <div class="pill" style="height:40px;padding:0 18px;margin-top:16px;font-size:16px;background:#fff;box-shadow:inset 0 0 0 1px var(--pl2)">${ic("clock", 17, "#5B2BE0")} <span id="tm" style="font-variant-numeric:tabular-nums">04:59</span></div></div>
      <div class="card p16" style="margin-top:20px">${[["Open " + a[1], "Tap the SiriPay request notification"], ["Check amount", `${inr(payRest())} to SiriPay (Razorpay)`], ["Enter UPI PIN", "Payment confirms here automatically"]].map(([x, y], i) => `<div class="row" style="align-items:flex-start;margin:${i ? "12px" : 0} 0 0"><span style="width:24px;height:24px;border-radius:50%;flex:none;display:grid;place-items:center;font-size:11.5px;font-weight:700;background:${i ? "var(--pl)" : "var(--p)"};color:${i ? "var(--p)" : "#fff"}" id="st${i}">${i + 1}</span><div><div class="small b">${x}</div><div class="xs t-muted">${y}</div></div></div>`).join("")}</div>
      <div class="small t-muted" style="text-align:center;margin-top:18px">Didn't get the request? <span class="t-p b" style="cursor:pointer" onclick="back()">Try another app</span></div>`;
  } else if (v === "upiid") {
    body = `<div class="h3" style="margin-top:6px">Pay with UPI ID</div><div class="small t-muted" style="margin:4px 0 18px">A collect request will reach your UPI app</div>
      <div class="field"><label>UPI ID</label><div class="inp" id="ui"><input id="vpa" placeholder="name@bank" autocomplete="off" autocapitalize="off"><span id="vok"></span></div><div class="hint" id="vh">Try fail@upi to see a failed payment</div></div>
      <div id="vn"></div><div class="xs t-muted b" style="margin:16px 0 8px">Suggested</div><div class="qr">${["@okhdfcbank", "@ybl", "@paytm", "@okicici"].map(x => `<button data-s="${x}">${x}</button>`).join("")}</div>`;
    cta = `<button class="btn btn-p dis" id="go">Verify &amp; pay ${inr(payRest())}</button>`;
  } else if (v === "qr") {
    let cells = ""; let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let r = 0; r < 25; r++) for (let c = 0; c < 25; c++) { const f = (r < 7 && c < 7) || (r < 7 && c > 17) || (r > 17 && c < 7); if (!f && rnd() < .48) cells += `<rect x="${c * 8}" y="${r * 8}" width="8" height="8"/>` }
    const fnd = (x, y) => `<rect x="${x}" y="${y}" width="56" height="56" rx="6"/><rect x="${x + 8}" y="${y + 8}" width="40" height="40" rx="4" fill="#fff"/><rect x="${x + 16}" y="${y + 16}" width="24" height="24" rx="3" fill="#5B2BE0"/>`;
    body = `<div style="text-align:center"><div class="h3" style="margin:8px 0 18px">Scan to pay with any UPI app</div>
      <div style="display:inline-block;padding:14px;background:#fff;border-radius:20px;box-shadow:var(--sh)"><svg width="200" height="200" viewBox="0 0 200 200" fill="#14111F">${cells}${fnd(0, 0)}${fnd(144, 0)}${fnd(0, 144)}<rect x="78" y="78" width="44" height="44" rx="10" fill="#fff"/><image href="assets/fav.svg" x="84" y="84" width="32" height="32"/></svg></div>
      <div style="display:flex;justify-content:center;gap:10px;margin-top:14px">${UPI_APPS.map(a => `<span style="width:28px;height:28px;border-radius:50%;background:${a[2]};color:#fff;font-size:9px;font-weight:700;display:grid;place-items:center">${a[3]}</span>`).join("")}</div>
      <div class="pill" style="height:36px;padding:0 16px;margin-top:16px;background:#fff;box-shadow:inset 0 0 0 1px var(--pl2)">${ic("clock", 15, "#5B2BE0")} QR valid <span id="tm">11:59</span></div></div>`;
    cta = `<button class="btn btn-w" id="go">I've paid</button>`;
  } else if (v === "card") {
    body = `<div class="b" style="margin:4px 0 10px">Saved cards</div>
      <div class="card li" style="border-radius:16px" id="sc"><span style="width:46px;height:30px;border-radius:6px;background:#1A1F71;color:#fff;font-size:10px;font-weight:800;display:grid;place-items:center">VISA</span><div class="grow"><div class="tt" style="font-size:13.5px">HDFC Bank •••• 4417</div><div class="st">Credit card · tokenised</div></div><span class="radio" id="scr"></span></div>
      <div class="b" style="margin:20px 0 10px">Add a new card</div>
      <div class="field"><label>Card number</label><div class="inp"><input id="cn" inputmode="numeric" placeholder="1234 5678 9012 3456" maxlength="19" autocomplete="cc-number"><span id="cb"></span></div></div>
      <div class="row" style="gap:10px"><div class="field" style="flex:1"><label>Expiry</label><div class="inp"><input id="ce" inputmode="numeric" placeholder="MM / YY" maxlength="7"></div></div><div class="field" style="flex:1"><label>CVV</label><div class="inp"><input id="cv" inputmode="numeric" type="password" placeholder="•••" maxlength="4"></div></div></div>
      <div class="field"><label>Name on card</label><div class="inp"><input id="cnm" value="${esc(S.user.name.toUpperCase())}"></div></div>
      <div class="row small" style="align-items:flex-start"><span class="check on" style="margin-top:2px">${ic("check", 14, "#fff", 2.6)}</span><div><div class="b" style="color:var(--ink2)">Save card securely as per RBI guidelines</div><div class="xs t-muted">Card is tokenised · we never store the CVV</div></div></div>`;
    cta = `<button class="btn btn-p dis" id="go">Pay ${inr(payRest())}</button>`;
  } else if (v === "nb") {
    body = `<div class="h3" style="margin:4px 0 14px">Netbanking</div><div class="search">${ic("search", 18)}<input id="bq" placeholder="Search your bank"></div>
      <div class="xs t-muted b" style="margin:16px 0 10px">Popular banks</div><div class="grid3" id="bg">${BANKS_NB.map(([c, n]) => `<button class="card" data-b="${c}" data-n="${n}" style="padding:14px 6px;display:flex;flex-direction:column;align-items:center;gap:8px;transition:box-shadow .2s"><img src="${IMG.b(c)}" style="width:34px;height:34px;border-radius:8px"><span class="small b">${n}</span></button>`).join("")}</div>
      <div class="xs t-muted b" style="margin:18px 0 10px">All banks</div><div class="card list">${[["idfb", "IDFC FIRST Bank"], ["aubl", "AU Small Finance Bank"], ["mahb", "Bank of Maharashtra"], ["bdbl", "Bandhan Bank"]].map(([c, n]) => `<div class="li" data-b="${c}" data-n="${n}"><img src="${IMG.b(c)}" style="width:28px;height:28px;border-radius:6px"><div class="grow tt" style="font-weight:500">${n}</div>${ic("chevR", 16, "#A29DB3")}</div>`).join("")}</div>`;
  } else {
    const L = {wallets: ["Wallets", [["Paytm Wallet", "#00B9F1", "Pt", "Balance ₹1,204"], ["Amazon Pay", "#232F3E", "a", "Balance ₹530"], ["Mobikwik", "#1A3EC8", "M", "Link wallet"]]], emi: ["EMI", [["HDFC Credit Card EMI", "#004C8F", "H", "3 months · ₹1,982/mo"], ["ICICI Card EMI", "#B02A30", "I", "6 months · ₹1,005/mo"], ["ZestMoney cardless", "#3E2BB8", "Z", "No cost · 3 months"]]], paylater: ["Pay Later", [["Simpl", "#00D1C1", "S", "Pay in 15 days"], ["LazyPay", "#E83E5A", "L", "Limit ₹10,000"], ["ICICI PayLater", "#B02A30", "I", "Pay next month"]]]}[v];
    body = `<div class="h3" style="margin:4px 0 14px">${L[0]}</div><div class="card list">${L[1].map(([n, c, l, s]) => `<div class="li" data-w="${n}"><span style="width:36px;height:36px;border-radius:10px;background:${c};color:#fff;font-weight:700;font-size:12px;display:grid;place-items:center">${l}</span><div class="grow"><div class="tt" style="font-size:13.5px">${n}</div><div class="st">${s}</div></div>${ic("chevR", 16, "#A29DB3")}</div>`).join("")}</div>`;
  }
  const html = `${rzHead(true)}<div class="rz-body"><div class="scroll"><div class="pad" style="padding-top:18px">${body}</div></div>${cta ? `<div class="pad" style="padding-top:8px">${cta}</div>` : ""}${secured()}</div>`;
  return {html, cls: "rz", mount: el => {
    const tm = $("#tm", el);
    if (tm) { let s = v === "qr" ? 719 : 299; const t = setInterval(() => { if (!el.isConnected) return clearInterval(t); s--; tm.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}` }, 1000) }
    if (v === "upiapp") {
      const a = UPI_APPS.find(x => x[0] === p.app);
      setTimeout(() => { if (el.isConnected) { $("#st1", el).style.cssText += ";background:#5B2BE0;color:#fff" } }, 1400);
      setTimeout(() => { if (el.isConnected) { $("#st2", el).style.cssText += ";background:#5B2BE0;color:#fff" } }, 2600);
      setTimeout(() => { if (stack[stack.length - 1]?.el === el) go("rzproc", {method: `${a[1]} · UPI`}, {anim: "fade"}) }, 3600);
    }
    if (v === "upiid") {
      const i = $("#vpa", el), b = $("#go", el);
      const chk = () => { const ok = /^[\w.-]{2,}@[a-z]{2,}$/i.test(i.value.trim()); b.classList.toggle("dis", !ok); $("#vok", el).innerHTML = ok ? `<span style="width:22px;height:22px;border-radius:50%;background:#5B2BE0;display:grid;place-items:center">${ic("check", 13, "#fff", 3)}</span>` : ""; $("#vn", el).innerHTML = ok ? `<div class="row small b" style="background:var(--pl);border-radius:14px;padding:11px 14px;color:var(--pd);animation:rv .3s both">${ic("shield", 18, "#5B2BE0")} Verified · ${esc((i.value.startsWith("fail") ? "Test user" : S.user.name).toUpperCase())}</div>` : "" };
      i.oninput = chk; $$("[data-s]", el).forEach(x => x.onclick = () => { i.value = (i.value.split("@")[0] || S.user.name.split(" ")[0].toLowerCase()) + x.dataset.s; chk() });
      setTimeout(() => i.focus(), 400);
      b.onclick = () => i.value.trim().toLowerCase().startsWith("fail@") ? go("rzfail", {reason: "UPI request declined by your bank", method: "UPI ID"}, {anim: "fade"}) : go("rzv", {v: "upiapp", app: "bhim"});
    }
    if (v === "qr") $("#go", el).onclick = () => go("rzproc", {method: "UPI QR"}, {anim: "fade"});
    if (v === "card") {
      const n = $("#cn", el), e = $("#ce", el), c = $("#cv", el), b = $("#go", el); let saved = false;
      const chk = () => { const ok = saved || (n.value.replace(/\D/g, "").length >= 15 && /^\d{2} \/ \d{2}$/.test(e.value) && c.value.length >= 3); b.classList.toggle("dis", !ok) };
      n.oninput = () => { const d = n.value.replace(/\D/g, "").slice(0, 16); n.value = d.replace(/(\d{4})(?=\d)/g, "$1 "); const br = d[0] === "4" ? ["VISA", "#1A1F71"] : d[0] === "5" ? ["MC", "#EB001B"] : d[0] === "6" ? ["RuPay", "#0F7A3C"] : null; $("#cb", el).innerHTML = br ? `<span style="padding:3px 7px;border-radius:5px;background:${br[1]};color:#fff;font-size:9px;font-weight:800">${br[0]}</span>` : ""; saved = false; $("#scr", el).classList.remove("on"); chk() };
      e.oninput = () => { const d = e.value.replace(/\D/g, "").slice(0, 4); e.value = d.length > 2 ? d.slice(0, 2) + " / " + d.slice(2) : d; chk() };
      c.oninput = () => { c.value = c.value.replace(/\D/g, ""); chk() };
      $("#sc", el).onclick = () => { saved = !saved; $("#scr", el).classList.toggle("on", saved); chk() };
      b.onclick = () => go("rzotp", {card: saved ? "4417" : n.value.replace(/\D/g, "").slice(-4)});
    }
    if (v === "nb") {
      $$("[data-b]", el).forEach(x => x.onclick = () => go("rzbank", {b: x.dataset.b, n: x.dataset.n}));
      $("#bq", el).oninput = e => { const q = e.target.value.toLowerCase(); $$("[data-n]", el).forEach(x => x.style.display = x.dataset.n.toLowerCase().includes(q) ? "" : "none") };
    }
    $$("[data-w]", el).forEach(x => x.onclick = () => go("rzproc", {method: x.dataset.w}, {anim: "fade"}));
  }};
};
R.rzotp = p => {
  const html = `${sb()}<div style="display:flex;align-items:center;gap:12px;padding:8px 20px 12px;border-bottom:1px solid var(--pl2);background:#fff"><img src="${IMG.b("hdfc")}" style="width:34px;height:34px;border-radius:8px"><div style="flex:1"><b class="small">HDFC Bank</b><div class="xs t-muted">Secure payment · 3-D Secure</div></div><span style="background:#1A1F71;color:#fff;font-size:10px;font-weight:700;padding:5px 8px;border-radius:6px">VISA Secure</span></div>
  <div class="scroll"><div class="pad" style="padding-top:18px">
    <div class="card p16">${[["Merchant", "SiriPay (via Razorpay)"], ["Amount", `INR ${payRest().toLocaleString("en-IN")}.00`], ["Date", new Date().toLocaleDateString("en-IN", {day: "2-digit", month: "short", year: "numeric"})], ["Card", `XXXX XXXX XXXX ${p.card}`]].map(([k, v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join("")}</div>
    <div class="h3" style="margin-top:24px">Enter OTP</div><div class="small t-muted" style="margin:4px 0 14px">Sent to your mobile ending ******${S.user.phone.slice(-4)} · use 000000 to see a failure</div>
    <div class="otp" id="otp">${[0, 1, 2, 3, 4, 5].map(i => `<div class="box" style="border-radius:10px"></div>`).join("")}<input id="oi" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div>
    <div class="xs t-muted" style="margin-top:14px" id="rs">Resend OTP in 00:30</div>
    <button class="btn dis" id="go" style="margin-top:20px;background:#1A1F71;color:#fff;border-radius:12px">Submit</button>
    <button class="small b" style="color:#E5484D;display:block;margin:18px auto 0" onclick="go('rzfail',{reason:'Payment cancelled on bank page',method:'Card'},{anim:'fade'})">Cancel payment</button>
    <div class="xs t-faint" style="text-align:center;margin-top:40px">This page is served by your bank. Don't share the OTP with anyone.</div>
  </div></div>`;
  return {html, mount: el => {
    const i = $("#oi", el), bx = $$(".box", el), b = $("#go", el);
    const paint = () => { bx.forEach((x, k) => { x.textContent = i.value[k] || ""; x.classList.toggle("cur", k === i.value.length && document.activeElement === i) }); b.classList.toggle("dis", i.value.length < 6) };
    i.oninput = () => { i.value = i.value.replace(/\D/g, "").slice(0, 6); paint() }; i.onfocus = i.onblur = paint;
    $("#otp", el).onclick = () => i.focus(); setTimeout(() => i.focus(), 400);
    let s = 30; const t = setInterval(() => { if (!el.isConnected) return clearInterval(t); s--; const r = $("#rs", el); if (s > 0) r.textContent = `Resend OTP in 00:${String(s).padStart(2, "0")}`; else { r.innerHTML = `<button class="b" style="color:#1A1F71">Resend OTP</button>`; r.firstChild.onclick = () => { s = 30; toast("OTP resent", "Check SMS from HDFC Bank", "mail") }; clearInterval(t) } }, 1000);
    b.onclick = () => i.value === "000000" ? go("rzfail", {reason: "Incorrect OTP entered", method: "Card"}, {anim: "fade"}) : go("rzproc", {method: `Card •• ${p.card}`}, {anim: "fade"});
  }};
};
R.rzbank = p => {
  const html = `${sb()}<div style="display:flex;align-items:center;gap:12px;padding:8px 20px 12px;border-bottom:1px solid var(--pl2);background:#fff"><img src="${IMG.b(p.b)}" style="width:34px;height:34px;border-radius:8px"><div style="flex:1"><b class="small">${p.n} NetBanking</b><div class="xs t-muted">Secure login</div></div>${ic("lock", 16, "#6E6982")}</div>
  <div class="scroll"><div class="pad" style="padding-top:20px">
    <div class="card p16"><div class="kv"><span>Pay to</span><b>SiriPay (via Razorpay)</b></div><div class="kv"><span>Amount</span><b>${inr(payRest(), 2)}</b></div></div>
    <div class="field" style="margin-top:20px"><label>Customer ID</label><div class="inp"><input value="58204417" readonly></div></div>
    <div class="row small" style="background:#FFF8E6;border:1px solid #F3E3B5;border-radius:14px;padding:12px 14px;color:#5B4210">${ic("info", 18, "#B7791F")} In the real app you'd sign in on ${p.n}'s own secure page here.</div>
    <button class="btn btn-ink" style="margin-top:18px" onclick="go('rzproc',{method:'${p.n} netbanking'},{anim:'fade'})">Confirm payment</button>
    <button class="small b" style="color:#E5484D;display:block;margin:18px auto 0" onclick="go('rzfail',{reason:'Payment cancelled on bank page',method:'${p.n} netbanking'},{anim:'fade'})">Cancel</button>
  </div></div>`;
  return {html};
};
R.rzproc = p => {
  const html = `<div style="position:absolute;inset:0;background:radial-gradient(120% 70% at 50% 35%,#5B2BE0,#2A1471 60%,#120A2E)"></div>${sb(true)}
  <div style="position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-align:center">
    <div style="position:relative;width:124px;height:124px"><svg width="124" height="124" style="position:absolute;inset:0;animation:spin 1.1s linear infinite"><circle cx="62" cy="62" r="56" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="6"/><path d="M62 6a56 56 0 0 1 56 56" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg><div style="position:absolute;left:40px;top:40px;width:44px;height:44px;border-radius:13px;background:#fff;display:grid;place-items:center"><img src="assets/fav.svg" width="30"></div></div>
    <div class="h3" style="margin-top:34px;font-size:20px">Processing your payment</div><div class="small" style="color:#CBBFF2;margin-top:6px">Please don't press back or close the app</div>
    <div class="pill" style="margin-top:22px;height:38px;padding:0 18px;background:rgba(255,255,255,.12);color:#fff;font-size:14px">${inr(payRest() || PAY.amount)} · ${esc(p.method)}</div>
  </div>${secured(true)}`;
  return {html, dark: true, mount: el => setTimeout(() => { if (el.isConnected) finishPay(p.method) }, 1700)};
};
R.rzfail = p => {
  const html = `${sb()}${hdr("Payment", {back: false})}<div class="scroll"><div class="pad" style="text-align:center">
    <div style="width:108px;height:108px;border-radius:50%;background:#FFEDEE;display:grid;place-items:center;margin:20px auto 0;animation:tickIn .5s var(--spring)"><div style="width:72px;height:72px;border-radius:50%;background:#E5484D;display:grid;place-items:center">${ic("x", 34, "#fff", 2.8)}</div></div>
    <div class="h2" style="margin-top:22px">Payment failed</div><div class="small t-muted" style="margin-top:4px">${esc(p.reason)}</div>
    <div class="card p16" style="margin-top:20px;text-align:left">${[["Amount", inr(payRest())], ["Method", p.method], ["Payment ID", "pay_" + Math.random().toString(36).slice(2, 16)]].map(([k, v]) => `<div class="kv"><span>${k}</span><b>${esc(v)}</b></div>`).join("")}</div>
    <div class="row small" style="margin-top:12px;background:#FFF8E6;border:1px solid #F3E3B5;border-radius:16px;padding:13px 14px;color:#5B4210;text-align:left">${ic("shield", 20, "#B7791F")}<div><b>If money was debited, you get it back</b><div class="xs">Instantly as SiriPay Coins, or to your bank in 5-7 days</div></div></div>
    <div class="xs t-muted" style="margin-top:14px">Your order and coins are saved</div>
  </div></div>
  <div class="cta"><button class="btn btn-p" onclick="retryPay()">Retry ${inr(payRest())}</button><button class="btn btn-w" style="margin-top:10px" onclick="abandonPay()">Pay later</button></div>`;
  return {html};
};
function rzStackBase() { return stack.map(s => s.name).lastIndexOf("payment") }
function retryPay() { const i = rzStackBase(); stack.splice(i + 1).forEach(s => s.el.remove()); go("rzp", {}, {anim: "up"}) }
function abandonPay() { const i = rzStackBase(); stack.splice(i).forEach(s => s.el.remove()); const t = stack[stack.length - 1]; if (t) { t.el.style.visibility = ""; animate(t.el, "enter-fade") } else tab("home"); toast("Payment not completed", "You can try again any time", "info") }
function finishPay(method) {
  const o = PAY, w = payWallet(), rest = payRest();
  const via = w >= o.amount ? "SiriPay Coins" : w > 0 ? `${w} coins + ${method}` : method;
  S.coins -= w; if (w) addLedger("SiriPay Coins used", o.coinWhy || "Payment", -w, "coin", true);
  const coins = Math.round((o.amount - w) / 100); if (coins) earnCoins(coins, o.coinWhy || "Reward");
  // collapse the checkout screens, keep 'payment' on top so onSuccess can replace it
  const i = rzStackBase(); stack.splice(i + 1).forEach(s => s.el.remove()); const top = stack[stack.length - 1]; if (top) top.el.style.visibility = "";
  if (rest > 0) {
    // Razorpay success moment, then hand back to SiriPay
    const ov = document.createElement("div"); ov.className = "screen dark"; ov.style.zIndex = 70;
    ov.innerHTML = `<div style="position:absolute;inset:0;background:radial-gradient(120% 70% at 50% 35%,#5B2BE0,#2A1471 60%,#120A2E)"></div>${sb(true)}<div style="position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff"><div class="tickc" style="background:#fff"><div class="in"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div></div><div class="h2" style="margin-top:26px">Payment successful</div><div style="font-size:34px;font-weight:700;margin-top:4px">${inr(rest)}</div><div class="small" style="color:#CBBFF2;margin-top:4px">Paid to SiriPay via Razorpay · ${esc(method)}</div><div style="width:120px;height:4px;border-radius:2px;background:rgba(255,255,255,.15);margin-top:30px;overflow:hidden"><div style="height:100%;background:#FFD88A;animation:grow 1.4s linear both;transform-origin:left"></div></div><div class="xs" style="color:#CBBFF2;margin-top:10px">Taking you back to SiriPay…</div></div>${secured(true)}`;
    $("#app").appendChild(ov);
    setTimeout(() => { o.onSuccess({via, coins, wallet: w}); save(); markDirty(); setTimeout(() => { ov.style.transition = "opacity .35s"; ov.style.opacity = 0; setTimeout(() => ov.remove(), 360) }, 450) }, 1500);
  } else { o.onSuccess({via, coins, wallet: w}); save(); markDirty() }
}
