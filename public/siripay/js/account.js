/* Orders, profile, history, refer, help, settings */
const OCATS = [["All", null], ["Gift cards", "gift"], ["Recharge & bills", "bill"], ["Travel", "travel"], ["Experiences", "exp"], ["Gold & silver", "gold"]];
const visHtml = (v, s = 52) => v[0] === "card" ? `<img src="${IMG.c(v[1])}" style="width:${s}px;height:${Math.round(s * .66)}px;border-radius:8px;object-fit:cover;flex:none">` : photo(v[1], `width:${s}px;height:${Math.round(s * .77)}px;border-radius:10px;flex:none`);

R.orders = p => {
  const spent = S.orders.filter(o => !["Refunded", "Credited"].includes(o.st)).reduce((a, o) => a + o.amt, 0);
  const html = `${sb()}<div class="hdr left"><h2>Orders</h2><button class="ibtn" onclick="go('search')">${ic("search", 18)}</button><button class="ibtn" onclick="go('history')">${ic("history", 18)}</button></div>
  <div class="pad"><div class="rv" style="border-radius:22px;padding:18px;color:#fff;background:linear-gradient(135deg,#2A1471,#5B2BE0);display:flex;justify-content:space-between"><div><div class="xs" style="opacity:.7">This month</div><div style="font-size:22px;font-weight:700">${inr(spent)} spent</div></div><div style="text-align:right"><div class="xs" style="opacity:.7">Saved</div><div style="font-size:22px;font-weight:700;color:#FFD88A">${inr(S.saved)}</div></div></div>
  <div class="chips" id="oc" style="margin-top:14px">${OCATS.map(([l, k], i) => `<button class="chip" data-i="${i}">${l} <span class="n">${k ? S.orders.filter(o => o.cat === k).length : S.orders.length}</span></button>`).join("")}</div></div>
  <div class="scroll"><div class="pad" id="ol" style="padding-top:8px"></div></div>`;
  return {html, nav: "orders", mount: el => {
    let f = p.f || 0;
    const draw = () => {
      $$("#oc .chip", el).forEach((c, i) => c.classList.toggle("on", i === f));
      const k = OCATS[f][1]; const list = S.orders.filter(o => !k || o.cat === k);
      const days = [...new Set(list.map(o => o.day))];
      $("#ol", el).innerHTML = days.map(d => `<div class="cap" style="margin:16px 0 8px">${d}</div><div class="card list">${list.filter(o => o.day === d).map(o => `<div class="li rv" onclick="go('order',{id:'${o.id}'})">${visHtml(o.vis)}<div class="grow"><div class="tt" style="font-size:13.5px">${esc(o.t)}</div><div class="st">${esc(o.s)}</div></div><div style="text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:5px"><b class="small">${o.st === "Credited" ? "+ " : ""}${inr(o.amt)}</b>${statusPill(o.st)}</div></div>`).join("")}</div>`).join("") || `<div class="empty">${ic("receipt", 40, "#C9C4D6")}<div class="b" style="color:var(--ink);margin:12px 0 4px">No orders yet</div><div class="small">Everything you buy shows up here</div></div>`;
      $("#ol", el).innerHTML += `<div style="height:24px"></div>`;
    };
    $$("#oc .chip", el).forEach((c, i) => c.onclick = () => { f = i; draw(); c.scrollIntoView({behavior: "smooth", inline: "center", block: "nearest"}) });
    draw();
  }};
};
R.order = p => {
  const o = S.orders.find(x => x.id === p.id);
  const steps = {gift: ["Payment received", "Card issued by brand", "Delivered to My gift cards"], bill: ["Payment received", "Sent to biller via BBPS", o.st === "Refunded" ? "Failed · refunded to source" : "Payment confirmed"], travel: ["Payment received", "Booking confirmed", "E-ticket sent to email"], exp: ["Payment received", "Slot confirmed by venue", "Reminder set for your visit"], gold: ["Payment received", "Price locked", o.st === "Credited" ? "Credited to wallet" : "Added to your locker"]}[o.cat] || ["Payment received", "Processing", "Done"];
  const primary = {gift: ["Open card", "go('mycards')"], bill: [o.vis[1] === "mobile" ? "Repeat recharge" : "Pay again", o.vis[1] === "mobile" ? "go('mobile')" : "go('bills')"], travel: ["My bookings", "go('bookings')"], exp: ["My bookings", "go('bookings')"], gold: ["Buy more", "go('metal',{m:'gold'})"]}[o.cat];
  const html = `${sb()}${hdr("Order details", {right: `<button class="ibtn" onclick="toast('Invoice shared','','share')">${ic("share", 18)}</button>`})}
  <div class="scroll"><div class="pad">
    <div class="card p16 rv row" style="gap:14px">${visHtml(o.vis, 60)}<div style="flex:1"><div class="b">${esc(o.t)}</div><div class="xs t-muted" style="margin:3px 0 6px">${esc(o.s)}</div>${statusPill(o.st)}</div><b style="font-size:20px">${inr(o.amt)}</b></div>
    <div class="sec-h"><span class="h3">Status</span></div>
    <div class="card p16">${steps.map((s, i) => `<div class="row rv" style="align-items:flex-start;gap:14px;animation-delay:${.1 + i * .15}s"><div style="display:flex;flex-direction:column;align-items:center"><span style="width:22px;height:22px;border-radius:50%;background:${o.st === "Refunded" && i === 2 ? "#E5484D" : "#5B2BE0"};display:grid;place-items:center">${ic(o.st === "Refunded" && i === 2 ? "x" : "check", 12, "#fff", 3)}</span>${i < steps.length - 1 ? `<span style="width:2px;height:30px;background:#5B2BE0"></span>` : ""}</div><div style="padding-bottom:12px"><div class="small b">${s}</div><div class="xs t-muted">${o.day} · ${["10:05:12", "10:05:14", "10:05:19"][i]} AM</div></div></div>`).join("")}</div>
    <div class="sec-h"><span class="h3">Payment details</span></div>
    <div class="card p16">${o.plan ? `<div class="kv"><span>Plan</span><b>${o.plan}</b></div>` : ""}<div class="kv"><span>Paid via</span><b>${o.via || "SiriPay Coins + UPI"}</b></div><div class="kv"><span>Order ID</span><b>${o.id}</b></div><div class="kv"><span>Amount</span><b>${inr(o.amt, 2)}</b></div></div>
    <div class="coinbox" style="margin-top:12px">${coinIc()} You won ${Math.max(1, Math.round(o.amt / 100))} SiriPay Coins on this order</div>
    <div style="height:20px"></div>
  </div></div>
  <div class="cta"><div class="btn-row"><button class="btn btn-w" onclick="go('help')">Need help?</button><button class="btn btn-p" onclick="${primary[1]}">${primary[0]}</button></div></div>`;
  return {html};
};

R.profile = () => {
  const html = `${sb()}<div class="hdr left"><h2>Profile</h2><button class="ibtn" onclick="go('notifs')">${ic("bell", 19)}${S.notifs.some(n => n.unread) ? `<span class="dot"></span>` : ""}</button></div>
  <div class="scroll"><div class="pad">
    <div class="rv" style="border-radius:24px;padding:18px;color:#fff;background:linear-gradient(135deg,#2A1471,#5B2BE0);position:relative;overflow:hidden">
      <div style="position:absolute;right:-40px;top:-40px;width:180px;height:180px;border-radius:50%;border:1px solid rgba(255,255,255,.15)"></div>
      <div class="row" style="cursor:pointer" onclick="go('details')">${avatarHtml(58)}<div style="flex:1"><div class="h3">${esc(S.user.name)}</div><div class="xs" style="opacity:.75">${fmtPhone(S.user.phone)}</div></div>${ic("chevR", 20, "#fff")}</div>
      <div class="between" style="margin-top:16px;padding-top:12px;border-top:1px solid rgba(255,255,255,.15)"><button class="row small b" style="color:#fff" onclick="coinsSheet()">${coinIc(20)} ${S.coins.toLocaleString("en-IN")} SiriPay Coins</button><span class="xs b" style="color:#FFD88A">Saved ${inr(S.saved)} so far</span></div>
    </div>
    <div class="grid3" style="margin-top:12px">${[["coin", "SiriPay Coins", S.coins.toLocaleString("en-IN"), "coinsSheet()"], ["card", "Gift cards", S.cards.filter(c => c.status === "Active").length + " active", "go('mycards')"], ["plane", "Bookings", S.bookings.filter(b => b.when === "up").length + " upcoming", "go('bookings')"]].map(([i, t, s, g], k) => `<button class="card rv" style="padding:12px;text-align:left;animation-delay:${k * .05}s" onclick="${g}"><span class="ico-box" style="width:34px;height:34px">${ic(i, 17)}</span><div class="small b" style="margin-top:8px">${t}</div><div class="xs t-muted">${s}</div></button>`).join("")}</div>
    <div class="card list" style="margin-top:12px">
      <div class="li" onclick="go('refer')"><span class="ico-box">${ic("users", 19)}</span><div class="grow"><div class="tt">Refer &amp; earn ₹500</div><div class="st">Invite friends &amp; family</div></div><span class="pill">NEW</span>${ic("chevR", 18, "#A29DB3")}</div>
      <div class="li" onclick="go('help')"><span class="ico-box">${ic("info", 19)}</span><div class="grow"><div class="tt">Help &amp; support</div><div class="st">We're here 24×7</div></div>${ic("chevR", 18, "#A29DB3")}</div>
    </div>
    <div class="card list" style="margin-top:12px">
      ${[["person", "Profile details", "go('details')"], ["history", "Coins history", "go('history')"], ["lock", "Settings &amp; security", "go('settings')"], ["shield", "About SiriPay", "go('about')"]].map(([i, t, g]) => `<div class="li" onclick="${g}">${ic(i, 20, "#3A3550")}<div class="grow tt" style="font-weight:500">${t}</div>${ic("chevR", 18, "#A29DB3")}</div>`).join("")}
    </div>
    <button class="btn btn-w" style="margin-top:14px;color:#E5484D" onclick="logout()">${ic("logout", 18, "#E5484D")} Log out</button>
    <div class="xs t-faint" style="text-align:center;margin:14px 0 30px">SiriPay by Budgetree · v1.0</div>
  </div></div>`;
  return {html, nav: "profile"};
};
function logout() {
  sheet({title: "Log out of SiriPay?", sub: "Your cards, orders and coins stay safe", body: `<div class="btn-row" style="margin-top:6px"><button class="btn btn-w" onclick="closeSheet()">Stay</button><button class="btn" style="background:#E5484D;color:#fff" onclick="closeSheet(()=>{S.auth=false;save();LG={ch:'phone',v:S.user.phone};go('welcome',{},{reset:true,anim:'fade'})})">Log out</button></div>`});
}
R.details = () => {
  const html = `${sb()}${hdr("Profile details")}
  <div class="scroll"><div class="pad">
    <div style="display:flex;justify-content:center;margin:6px 0 20px">${avatarHtml(96)}</div>
    <div class="card list">
      <div class="li" style="cursor:default"><div class="grow"><div class="st" style="margin:0 0 3px">Full name</div><input id="dn" value="${esc(S.user.name)}" style="border:0;outline:0;font-size:15px;font-weight:600;width:100%;background:none"></div><button class="small t-p b" onclick="$('#dn').focus()">Edit</button></div>
      <div class="li" style="cursor:default"><div class="grow"><div class="st" style="margin:0 0 3px">Mobile</div><div class="tt">${fmtPhone(S.user.phone)}</div></div><span class="pill">Verified</span></div>
      <div class="li" style="cursor:default"><div class="grow"><div class="st" style="margin:0 0 3px">Email</div><div class="tt">${esc(S.user.email)}</div></div><span class="pill">Verified</span></div>
      <div class="li" style="cursor:default"><div class="grow"><div class="st" style="margin:0 0 3px">Date of birth</div><input id="dd" type="date" value="${S.user.dob || ""}" style="border:0;outline:0;font-size:15px;font-weight:600;background:none;color:${S.user.dob ? "inherit" : "#A29DB3"}"></div><span class="xs t-muted">For birthday rewards</span></div>
    </div>
    <div class="row small" style="margin-top:14px;padding:13px 14px;border-radius:14px;background:#FFF8E6;border:1px solid #F3E3B5;color:#5B4210;cursor:pointer" onclick="toast('KYC','PAN verification opens in the full app','shield')">${ic("shield", 18, "#B7791F")}<div style="flex:1"><b>Complete KYC to buy gold above ₹2 lakh</b><div class="xs">Takes 2 minutes with PAN</div></div>${ic("chevR", 16, "#B7791F")}</div>
  </div></div>
  <div class="cta"><button class="btn btn-p" id="ds">Save changes</button></div>`;
  return {html, mount: el => { $("#ds", el).onclick = () => { const n = $("#dn", el).value.trim(); if (n.length < 2) return toast("Enter your name", "", "info"); S.user.name = n; S.user.dob = $("#dd", el).value || null; save(); markDirty(); toast("Profile updated"); back() } }};
};
R.history = () => {
  const html = `${sb()}${hdr("Coins history", {right: `<button class="ibtn" onclick="toast('Statement emailed','Last 3 months · PDF','mail')">${ic("download", 18)}</button>`})}
  <div class="pad"><div class="row" style="gap:10px"><div class="card" style="flex:1;padding:12px"><div class="xs t-muted">Worth</div><b style="font-size:18px">${inr(S.coins)}</b></div><div class="card" style="flex:1;padding:12px"><div class="xs t-muted">SiriPay Coins</div><b style="font-size:18px" class="row">${coinIc(18)} ${S.coins}</b></div></div>
  <div class="chips" id="hc" style="margin-top:12px">${["All", "Gift cards", "Bills", "Travel", "Coins"].map((c, i) => `<button class="chip ${i ? "" : "on"}" data-c="${c}">${c}</button>`).join("")}</div></div>
  <div class="scroll"><div class="pad" id="hl"></div></div>`;
  return {html, mount: el => {
    const m = {"Gift cards": ["gift"], Bills: ["bolt", "phone", "car", "tv", "wifi", "flame", "drop", "cylinder", "card", "postpaid"], Travel: ["plane", "hotel", "bus", "train", "palm", "sparkle"], Coins: ["coin"]};
    const draw = c => { const list = S.ledger.filter(l => c === "All" || (c === "Coins" ? l.coin : m[c].includes(l.ic) && !l.coin)); const days = [...new Set(list.map(l => l.day))];
      $("#hl", el).innerHTML = days.map(d => `<div class="cap" style="margin:16px 0 8px">${d}</div><div class="card list">${list.filter(l => l.day === d).map(l => `<div class="li" style="cursor:default"><span class="ico-box">${l.coin ? coinIc(22) : ic(l.ic, 19)}</span><div class="grow"><div class="tt" style="font-size:14px">${esc(l.t)}</div><div class="st">${esc(l.s)}</div></div><b class="small" style="color:${l.a > 0 ? "#5B2BE0" : "var(--ink)"}">${l.a > 0 ? "+ " : "− "}${l.coin ? Math.abs(l.a) : inr(Math.abs(l.a))}</b></div>`).join("")}</div>`).join("") + `<div style="height:24px"></div>` };
    $$("[data-c]", el).forEach(b => b.onclick = () => { $$("[data-c]", el).forEach(x => x.classList.remove("on")); b.classList.add("on"); draw(b.dataset.c) }); draw("All");
  }};
};
R.refer = () => {
  const code = (S.user.name.split(" ")[0] || "SIRI").toUpperCase().slice(0, 8) + "250";
  const html = `<div style="position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(135deg,#2A1471,#5B2BE0)"></div>${sb(true)}${hdr("", {light: true})}
  <div style="position:relative;color:#fff;padding:0 20px 24px;height:190px"><div class="cap" style="color:#CBBFF2">Refer your friends</div><div class="h1" style="margin-top:8px">Earn up to<br><span style="color:#FFD88A">₹500 rewards</span></div><div class="xs" style="opacity:.8;margin-top:8px">For every friend who makes a first purchase</div>
    <img src="${IMG.c("amazon")}" class="float" style="position:absolute;right:16px;top:-10px;width:120px;border-radius:12px;transform:rotate(10deg)"><img src="${IMG.c("swiggy")}" class="float" style="position:absolute;right:40px;top:70px;width:110px;border-radius:12px;transform:rotate(-8deg);animation-delay:1s"></div>
  <div class="scroll" style="position:relative"><div class="pad">
    <div class="card p16"><div class="b" style="margin-bottom:12px">How it works</div>${[["Share your code", "with friends on WhatsApp or SMS"], ["They get 2% extra off", "up to ₹100 on their first purchase"], ["You get 2% back", "up to ₹100 when they buy, max ₹500"]].map(([a, b], i) => `<div class="row" style="align-items:flex-start;margin-bottom:12px"><span style="width:24px;height:24px;border-radius:50%;background:#5B2BE0;color:#fff;display:grid;place-items:center;font-size:12px;font-weight:700;flex:none">${i + 1}</span><div><div class="small b">${a}</div><div class="xs t-muted">${b}</div></div></div>`).join("")}</div>
    <div class="small t-muted" style="margin:18px 0 8px">Your referral code</div>
    <div class="between" style="border:1.5px dashed #5B2BE0;border-radius:16px;padding:14px 16px;background:#FBFAFF"><b style="font-size:20px;letter-spacing:3px;color:#5B2BE0">${code}</b><button class="small t-p b row" style="gap:4px" onclick="copyTxt('${code}','Code')">Copy ${ic("copy", 15, "#5B2BE0")}</button></div>
    <div class="card p16" style="margin-top:12px"><div class="between"><div><div class="xs t-muted">Friends joined</div><b style="font-size:20px">2</b></div><div style="text-align:right"><div class="xs t-muted">You earned</div><b style="font-size:20px;color:#5B2BE0">₹160</b></div></div></div>
    <div style="height:20px"></div>
  </div></div>
  <div class="cta"><button class="btn btn-p" onclick="if(navigator.share){navigator.share({title:'SiriPay',text:'Use my code ${code} on SiriPay and get 2% extra off!'}).catch(()=>{})}else{copyTxt('Use my code ${code} on SiriPay and get 2% extra off!','Invite message')}">${ic("share", 18, "#fff")} Invite friends</button></div>`;
  return {html};
};
R.help = () => {
  const html = `${sb()}${hdr("Help &amp; support")}
  <div class="pad"><div class="search">${ic("search", 18)}<input id="hq" placeholder="Search your question"></div></div>
  <div class="scroll"><div class="pad">
    <div class="grid4" style="margin-top:14px">${[["gift", "Gift cards", "card"], ["bolt", "Bills", "recharge"], ["plane", "Travel", "flight"], ["coin", "Gold", "gold"]].map(([i, t, q]) => `<button class="card" style="padding:12px 4px;display:flex;flex-direction:column;align-items:center;gap:6px" onclick="$('#hq').value='${q}';$('#hq').dispatchEvent(new Event('input'))">${ic(i, 20, "#5B2BE0")}<span class="xs">${t}</span></button>`).join("")}</div>
    <div class="cap" style="margin:22px 0 10px">Popular questions</div>
    <div class="card" id="fq"></div>
    <div style="height:100px"></div>
  </div></div>
  <div class="cta"><button class="btn btn-ink" style="justify-content:space-between;padding:0 18px" onclick="go('chat')"><span class="row">${ic("chat", 19, "#fff")}<span style="text-align:left">Chat with us<div class="xs" style="opacity:.7;font-weight:400">Avg. reply in 2 mins · 24×7</div></span></span>${ic("chevR", 18, "#fff")}</button></div>`;
  return {html, mount: el => {
    const draw = q => { const list = FAQ.filter(([a, b]) => (a + b).toLowerCase().includes(q)); $("#fq", el).innerHTML = list.map(([a, b], i) => `<div class="acc" style="${i ? "border-top:1px solid #F0EEF5" : ""}"><div class="q">${a}${ic("plus", 18, "#6E6982")}</div><div class="a">${b}</div></div>`).join("") || `<div class="empty small">No answers found. Try chat - we reply in 2 minutes.</div>`; $$(".acc .q", el).forEach(x => x.onclick = () => x.parentElement.classList.toggle("open")) };
    $("#hq", el).oninput = e => draw(e.target.value.toLowerCase()); draw("");
  }};
};
R.chat = () => {
  const html = `${sb()}${hdr("SiriPay support", {sub: "● Online · replies in 2 mins"})}
  <div class="scroll" id="cs"><div class="pad" id="cm" style="display:flex;flex-direction:column;gap:10px;padding-top:10px"></div></div>
  <div class="row" style="padding:10px 16px 28px;background:#fff;box-shadow:0 -1px 0 var(--pl2)"><div class="search" style="flex:1;height:46px"><input id="ci" placeholder="Type your message"></div><button id="cb" style="width:46px;height:46px;border-radius:50%;background:#5B2BE0;display:grid;place-items:center">${ic("send", 19, "#fff")}</button></div>`;
  return {html, mount: el => {
    const box = $("#cm", el);
    const add = (t, me) => { const d = document.createElement("div"); d.className = "rv"; d.style.cssText = `max-width:78%;padding:11px 14px;border-radius:18px;font-size:14px;line-height:1.45;${me ? "align-self:flex-end;background:#5B2BE0;color:#fff;border-bottom-right-radius:6px" : "align-self:flex-start;background:#fff;box-shadow:var(--sh);border-bottom-left-radius:6px"}`; d.textContent = t; box.appendChild(d); $("#cs", el).scrollTop = 1e6 };
    const bot = async t => { const ty = document.createElement("div"); ty.style.cssText = "align-self:flex-start;background:#fff;border-radius:18px;padding:12px 16px;box-shadow:var(--sh)"; ty.innerHTML = `<span class="t-faint">typing…</span>`; box.appendChild(ty); await wait(900); ty.remove(); add(t) };
    bot(`Hi ${S.user.name.split(" ")[0]}! I'm Siri from SiriPay support. How can I help you today?`);
    const reply = q => { q = q.toLowerCase(); if (/refund|fail|deduct/.test(q)) return "Failed payments are refunded automatically within 24 hours. I can see your Airtel Xstream payment of ₹999 was refunded on 12 Dec."; if (/gift|card|pin/.test(q)) return "Your gift cards are in Gift › My gift cards. Tap any card to see its number and PIN."; if (/gold|silver/.test(q)) return "You can buy or sell digital gold any time from Gold & Silver. Selling credits your wallet instantly."; if (/flight|booking|cancel/.test(q)) return "Open Travel › My bookings to manage or cancel. Refunds follow the airline's policy."; return "Got it! A support specialist will also follow up by email within 2 hours." };
    const send = () => { const i = $("#ci", el), t = i.value.trim(); if (!t) return; add(t, true); i.value = ""; bot(reply(t)) };
    $("#cb", el).onclick = send; $("#ci", el).addEventListener("keydown", e => e.key === "Enter" && send());
  }};
};
R.settings = () => {
  const P = S.perms, lab = v => v === "allowed" ? "Allowed" : v === "once" ? "Only this time" : v === "denied" ? "Not allowed" : "Not asked yet";
  const html = `${sb()}${hdr("Settings &amp; security")}
  <div class="scroll"><div class="pad">
    <div class="cap" style="margin:6px 0 8px">Security</div>
    <div class="card list"><div class="li" onclick="S.settings.lock=!S.settings.lock;save();refresh();toast(S.settings.lock?'App lock on':'App lock off','','lock')">${ic("fingerprint", 20, "#3A3550")}<div class="grow"><div class="tt">App lock</div><div class="st">Biometric or PIN</div></div>${toggle(S.settings.lock, "")}</div>
      <div class="li" onclick="toast('Payment PIN','Change it from the full app','key')">${ic("key", 20, "#3A3550")}<div class="grow"><div class="tt">Payment PIN</div><div class="st">Change your 4-digit PIN</div></div>${ic("chevR", 18, "#A29DB3")}</div></div>
    <div class="cap" style="margin:20px 0 8px">Preferences</div>
    <div class="card list"><div class="li" onclick="S.settings.notif=!S.settings.notif;save();refresh()">${ic("bell", 20, "#3A3550")}<div class="grow"><div class="tt">Notifications</div><div class="st">Offers, bills &amp; reminders</div></div>${toggle(S.settings.notif, "")}</div>
      <div class="li" onclick="S.settings.remind=!S.settings.remind;save();refresh()">${ic("clock", 20, "#3A3550")}<div class="grow"><div class="tt">Bill reminders</div><div class="st">3 days before due date</div></div>${toggle(S.settings.remind, "")}</div></div>
    <div class="cap" style="margin:20px 0 8px">App permissions</div>
    <div class="card list">${[["location", "compass", "Location", "Offers and billers near you"], ["contacts", "contacts", "Contacts", "Recharge a friend in one tap"], ["sms", "mail", "SMS", "Auto-read OTPs, bill reminders"]].map(([k, i, t, s]) => `<div class="li" onclick="permToggle('${k}')">${ic(i, 20, "#3A3550")}<div class="grow"><div class="tt">${t}</div><div class="st">${s} · <span class="${P[k] === "allowed" || P[k] === "once" ? "t-p b" : ""}">${lab(P[k])}</span></div></div>${toggle(P[k] === "allowed" || P[k] === "once", "")}</div>`).join("")}</div>
    <div class="cap" style="margin:20px 0 8px">Privacy</div>
    <div class="card list"><div class="li" onclick="toast('Data export requested','We\\'ll email it within 24 hours','download')">${ic("download", 20, "#3A3550")}<div class="grow tt" style="font-weight:500">Download my data</div>${ic("chevR", 18, "#A29DB3")}</div><div class="li" onclick="App.resetDemo()">${ic("refresh", 20, "#3A3550")}<div class="grow"><div class="tt" style="font-weight:500">Restart the demo</div><div class="st">Clears this preview's data</div></div>${ic("chevR", 18, "#A29DB3")}</div></div>
    <div style="height:30px"></div>
  </div></div>`;
  return {html};
};
function permToggle(k) { const on = S.perms[k] === "allowed" || S.perms[k] === "once"; if (on) { S.perms[k] = "denied"; save(); refresh(); toast("Permission turned off", "", "info") } else permDialog(k, () => refresh()) }
R.about = () => {
  const html = `${sb()}${hdr("About SiriPay")}<div class="scroll"><div class="pad" style="text-align:center">
    <div style="width:96px;height:96px;border-radius:28px;background:#fff;box-shadow:var(--sh);margin:20px auto;display:grid;place-items:center;animation:tickIn .6s var(--spring)"><img src="assets/fav.svg" width="60"></div>
    <img src="assets/wordmark.png" style="height:26px;margin:0 auto"><div class="small t-muted" style="margin-top:8px">Version 1.0 · by Budgetree Technology Pvt. Ltd.</div>
    <div class="card list" style="margin-top:24px;text-align:left">${[["shield", "FACE member", "RBI-recognised fintech SRO"], ["lock", "ISO/IEC 27001:2022", "Information security certified"], ["star", "DPIIT recognised", "Startup India"]].map(([i, t, s]) => `<div class="li" style="cursor:default"><span class="ico-box">${ic(i, 19)}</span><div class="grow"><div class="tt">${t}</div><div class="st">${s}</div></div></div>`).join("")}</div>
    <div class="card list" style="margin-top:12px;text-align:left">${["Terms of use", "Privacy policy", "Grievance redressal", "Open-source licences"].map(t => `<div class="li" onclick="toast('${t}','Opens siripay.co','globe')"><div class="grow tt" style="font-weight:500">${t}</div>${ic("chevR", 18, "#A29DB3")}</div>`).join("")}</div>
  </div></div>`;
  return {html};
};
