/* Gift cards: store, brand, cart, unwrap, my cards, send a gift */
R.gifthome = () => {
  const active = S.cards.filter(c => c.status === "Active");
  const html = `${sb()}<div class="hdr left"><h2>Gift cards</h2><button class="ibtn" onclick="go('mycards')" aria-label="My cards">${ic("card", 19)}</button>${cartBtn()}</div>
  <div class="scroll"><div class="pad">
    <div class="search rv" style="margin-bottom:14px" onclick="go('store')">${ic("search", 19)}<span style="color:var(--faint)">Search ${BRANDS.length > 20 ? "500+" : ""} brands</span></div>
    <div class="rv" style="border-radius:26px;overflow:hidden;position:relative;height:200px;background:#1E1046 url(${IMG.p("occ_birthday")}) right center/cover;color:#fff;padding:20px">
      <div style="position:absolute;inset:0;background:linear-gradient(90deg,#1E1046 35%,rgba(30,16,70,.2))"></div>
      <div style="position:relative"><div class="cap" style="color:#CBBFF2">SiriPay Gift</div><div class="h2" style="margin:8px 0 6px;max-width:220px;line-height:1.15">Send a gift they'll actually love</div><div class="xs" style="opacity:.75">Themes · brand cards · share on WhatsApp</div>
      <div class="row" style="margin-top:16px"><button class="btn btn-w" style="height:40px;width:auto;padding:0 18px;font-size:13.5px" onclick="go('giftcreate',{occ:'Birthday'})">Create a gift</button><button class="btn" style="height:40px;width:auto;padding:0 16px;font-size:13.5px;background:rgba(255,255,255,.16);color:#fff" onclick="go('giftreceive',{sample:1})">See a sample</button></div></div>
    </div>
    <div class="row" style="gap:10px;margin-top:14px">
      <div class="card rv" style="flex:1;padding:14px;cursor:pointer" onclick="go('store')"><span class="ico-box">${ic("bag", 19)}</span><div class="b small" style="margin-top:10px">Buy gift cards</div><div class="xs t-muted">500+ brands · up to 16% off</div></div>
      <div class="card rv" style="flex:1;padding:14px;cursor:pointer;animation-delay:.05s" onclick="go('mycards')"><span class="ico-box dk">${ic("card", 19)}</span><div class="b small" style="margin-top:10px">My gift cards</div><div class="xs t-muted">${active.length} active · ${inr(active.reduce((a, c) => a + c.v, 0))}</div></div>
    </div>
    <div class="sec-h"><span class="h3">Popular brands</span><a onclick="go('store')">See all</a></div>
    <div class="grid3">${["amazon", "myntra", "swiggy", "pvr", "flipkart", "zomato"].map((id, i) => `<div class="rv" style="cursor:pointer;animation-delay:${i * .03}s" onclick="go('brand',{id:'${id}'})">${cardImg(id)}<div class="xs b" style="margin-top:6px">${brand(id).short || brand(id).name}</div><div class="xs t-p b">Save ${brand(id).off}%</div></div>`).join("")}</div>
    <div class="sec-h"><span class="h3">Send a gift · pick an occasion</span><span class="xs t-muted">${OCCASIONS.length} occasions</span></div>
    <div class="grid3">${OCCASIONS.map((o, i) => `<div class="ph g-tile rv" style="aspect-ratio:.8;background-image:url(${IMG.p(o.ph)});animation-delay:${i * .03}s" onclick="go('giftcreate',{occ:'${o.k}'})"><div class="ph-l"><b style="font-size:13px">${o.k}</b></div></div>`).join("")}</div>
    <div style="height:24px"></div>
  </div></div>`;
  return {html, nav: "gifthome"};
};

R.store = p => {
  const html = `${sb()}${hdr("Gift cards", {right: cartBtn()})}
  <div class="pad"><div class="search" onclick="$('#bs').focus()">${ic("search", 19)}<input id="bs" placeholder="Search ${BRANDS.length > 20 ? "500+" : BRANDS.length} brands"></div></div>
  <div class="scroll" id="sc"><div class="pad">
    <div class="hscroll" style="margin-top:14px">${["All", ...GIFT_CATS.map(c => c.k)].map(c => `<button data-cat="${c}" style="display:flex;flex-direction:column;align-items:center;gap:6px;width:72px">${c === "All" ? `<span style="width:66px;height:66px;border-radius:18px;display:grid;place-items:center;background:#16112A">${ic("grid", 24, "#fff")}</span>` : `<span style="width:66px;height:66px;border-radius:18px;background:url(${IMG.p(GIFT_CATS.find(g => g.k === c).photo)}) center/cover"></span>`}<span class="xs b catl">${c}</span></button>`).join("")}</div>
    <div class="card rv" style="padding:12px 14px;margin-top:14px;display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,#F3EFFE,#fff)">${ic("percent", 22, "#5B2BE0")}<div><div class="b small">You've saved ${inr(S.saved)} on gift cards</div><div class="xs t-muted">Across 9 purchases this year</div></div></div>
    <div id="storeBody"></div>
  </div></div>`;
  return {html, mount: el => {
    let cat = p.cat || "All", q = "";
    const body = $("#storeBody", el);
    const tile = (b, i) => `<div class="rv" style="cursor:pointer;animation-delay:${Math.min(i, 10) * .03}s" onclick="go('brand',{id:'${b.id}'})"><div style="position:relative">${cardImg(b.id)}<span class="disc">${b.off}%</span></div><div class="small b" style="margin-top:8px">${b.short || b.name}</div><div class="xs t-p b">Save ${b.off}% · instant</div></div>`;
    const draw = () => {
      $$("[data-cat]", el).forEach(b => { const on = b.dataset.cat === cat; b.querySelector("span").style.boxShadow = on ? "0 0 0 3px #fff,0 0 0 5px #5B2BE0" : "none"; b.querySelector(".catl").style.color = on ? "#5B2BE0" : "" });
      const list = BRANDS.filter(b => (cat === "All" || b.cat === cat) && (!q || (b.name + b.cat).toLowerCase().includes(q)));
      if (q || cat !== "All") { body.innerHTML = `<div class="sec-h"><span class="h3">${q ? `Results for "${esc(q)}"` : cat}</span><span class="xs t-muted">${list.length} brands</span></div>${list.length ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">${list.map(tile).join("")}</div>` : `<div class="empty">No brands match. Try another name.</div>`}`; return }
      body.innerHTML = `<div class="sec-h"><span class="h3">Top categories</span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${GIFT_CATS.slice(0, 4).map((c, i) => { const bs = BRANDS.filter(b => b.cat === c.k); return `<div class="rv" style="border-radius:18px;overflow:hidden;position:relative;height:120px;cursor:pointer;background:url(${IMG.c(bs[0].id)}) center/cover;animation-delay:${i * .05}s" data-c2="${c.k}"><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,10,46,.1),rgba(18,10,46,.75))"></div><span class="pill w" style="position:absolute;left:10px;top:10px">${c.k}</span><span class="xs b" style="position:absolute;left:12px;bottom:10px;color:#FFD88A">${c.up}</span><span style="position:absolute;right:10px;bottom:8px;display:flex">${bs.slice(0, 3).map(b => `<img src="${IMG.c(b.id)}" style="width:26px;height:26px;border-radius:50%;object-fit:cover;border:2px solid #fff;margin-left:-8px">`).join("")}</span></div>` }).join("")}</div>
        <div class="sec-h"><span class="h3">Top savings</span></div><div class="hscroll">${[...BRANDS].sort((a, b) => b.off - a.off).slice(0, 8).map((b, i) => `<div style="width:150px">${tile(b, i)}</div>`).join("")}</div>
        <div class="sec-h"><span class="h3">All brands</span><span class="xs t-muted">${BRANDS.length} shown</span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">${BRANDS.map(tile).join("")}</div><div style="height:30px"></div>`;
      $$("[data-c2]", body).forEach(d => d.onclick = () => { cat = d.dataset.c2; draw(); $("#sc", el).scrollTo({top: 0, behavior: "smooth"}) });
    };
    $$("[data-cat]", el).forEach(b => b.onclick = () => { cat = b.dataset.cat; draw() });
    $("#bs", el).oninput = e => { q = e.target.value.trim().toLowerCase(); draw() };
    draw();
  }};
};

R.brand = p => {
  const b = brand(p.id); let val = p.v || b.vals[Math.min(2, b.vals.length - 1)];
  const html = `${sb()}${hdr(b.short || b.name, {sub: b.tag, right: cartBtn()})}
  <div class="scroll"><div class="pad">
    <div style="perspective:1000px;margin-top:6px"><div id="bc" style="transition:transform .2s;transform-style:preserve-3d"><img src="${IMG.c(b.id)}" style="width:100%;border-radius:20px;box-shadow:0 24px 40px -18px rgba(30,16,70,.55);animation:tickIn .6s var(--spring)"></div></div>
    <div class="row" style="margin:14px 0 4px;gap:8px"><span class="pill">${ic("shield", 12, "#5B2BE0", 2)} Assured by SiriPay</span><span class="pill" style="background:#fff;box-shadow:inset 0 0 0 1px var(--pl2);color:var(--ink2)">${ic("bolt", 12)} Instant delivery</span></div>
    <div class="small t-p b" style="margin-top:14px">Get for ${b.off}% off</div>
    <div style="font-size:34px;font-weight:700;letter-spacing:-1px" id="bp"></div>
    <div class="small b" style="margin:14px 0 10px">Card value</div>
    <div class="row" id="vals" style="gap:8px;flex-wrap:wrap">${b.vals.map(v => `<button class="chip" data-v="${v}" style="flex:1;justify-content:center;height:46px;font-size:14px">${inr(v)}</button>`).join("")}<button class="chip" data-v="c" style="flex:1;justify-content:center;height:46px;font-size:14px">Custom</button></div>
    <div id="cust" style="display:none;margin-top:10px"><div class="inp"><span class="pre">₹</span><input id="cv" inputmode="numeric" placeholder="Enter ₹100 to ₹10,000"></div><div class="hint" id="ch"></div></div>
    <div class="row" style="margin-top:16px;background:var(--pl);border-radius:16px;padding:12px 14px">${ic("tag", 20, "#5B2BE0")}<div><div class="small b" style="color:var(--pd)">Best coupon + SiriPay Coins applied in cart</div><div class="xs t-p">Nothing to type, we pick the best saving for you</div></div></div>
    <div class="card" style="margin-top:14px">
      ${[["How to use", `<ol style="padding-left:18px;display:grid;gap:6px"><li>Open the ${esc(b.short || b.name)} app and go to Gift Cards</li><li>Tap Add Gift Card and enter card number &amp; PIN</li><li>Balance is added instantly to your account</li></ol>`], ["Where it works", esc(b.where) + " · all of India"], ["Validity & terms", "Valid for 12 months from purchase. Cannot be exchanged for cash. Multiple cards can be used on one order."]].map(([q, a], i) => `<div class="acc ${i ? "" : "open"}" style="${i ? "border-top:1px solid #F0EEF5" : ""}"><div class="q">${q}${ic("plus", 18, "#6E6982")}</div><div class="a">${a}</div></div>`).join("")}
    </div>
    <div style="height:20px"></div>
  </div></div>
  <div class="cta solid"><div class="row"><div style="flex:1"><div style="font-size:20px;font-weight:700" id="bp2"></div><div class="xs t-p b">${b.off}% off</div></div><button class="btn btn-w" style="width:auto;padding:0 18px" id="add">${ic("plus", 18)} Add</button><button class="btn btn-p" style="width:auto;padding:0 22px" id="buy">Buy now</button></div></div>`;
  return {html, mount: el => {
    const draw = () => {
      $$("#vals .chip", el).forEach(c => c.classList.toggle("on", c.dataset.v === "c" ? !b.vals.includes(val) || $("#cust", el).style.display === "block" : +c.dataset.v === val && $("#cust", el).style.display !== "block"));
      const ok = val >= 100 && val <= 10000;
      $("#bp", el).innerHTML = ok ? `${inr(priceAfter(val, b.off))}<span class="strike">${inr(val)}</span>` : "-";
      $("#bp2", el).textContent = ok ? inr(priceAfter(val, b.off)) : "-";
      $("#add", el).classList.toggle("dis", !ok); $("#buy", el).classList.toggle("dis", !ok);
    };
    $$("#vals .chip", el).forEach(c => c.onclick = () => {
      if (c.dataset.v === "c") { $("#cust", el).style.display = "block"; $("#cv", el).focus(); val = +$("#cv", el).value || 0 }
      else { $("#cust", el).style.display = "none"; val = +c.dataset.v }
      draw();
    });
    $("#cv", el).oninput = e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 5); val = +e.target.value; $("#ch", el).textContent = val && (val < 100 || val > 10000) ? "Choose between ₹100 and ₹10,000" : ""; $("#ch", el).className = "hint err"; draw() };
    $$(".acc .q", el).forEach(q => q.onclick = () => q.parentElement.classList.toggle("open"));
    const card = $("#bc", el);
    card.parentElement.addEventListener("pointermove", e => { const r = card.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; card.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)` });
    card.parentElement.addEventListener("pointerleave", () => card.style.transform = "");
    $("#add", el).onclick = () => { addToCart(b.id, val, $("img", card)) };
    $("#buy", el).onclick = () => buyNow(b.id, val);
    draw();
  }};
};
function addToCart(id, v, fromImg) {
  const ex = S.cart.find(c => c.id === id && c.v === v); if (ex) ex.q++; else S.cart.push({id, v, q: 1}); save(); markDirty();
  const bag = $$("#app .screen").pop().querySelector('[aria-label="Cart"]');
  if (fromImg && bag) {
    const a = $("#app").getBoundingClientRect(), r = fromImg.getBoundingClientRect(), t = bag.getBoundingClientRect();
    const f = document.createElement("div"); f.className = "fly"; f.innerHTML = `<img src="${fromImg.src}" style="width:100%;height:100%;object-fit:cover">`;
    f.style.cssText = `left:${r.left - a.left}px;top:${r.top - a.top}px;width:${r.width}px;height:${r.height}px`;
    $("#app").appendChild(f);
    requestAnimationFrame(() => requestAnimationFrame(() => { f.style.left = t.left - a.left + 6 + "px"; f.style.top = t.top - a.top + 6 + "px"; f.style.width = "30px"; f.style.height = "20px"; f.style.opacity = ".6"; f.style.borderRadius = "6px" }));
    setTimeout(() => { f.remove(); let bd = bag.querySelector(".badge"); if (!bd) { bd = document.createElement("span"); bd.className = "badge"; bag.appendChild(bd) } bd.textContent = cartCount(); bd.classList.remove("pop"); void bd.offsetWidth; bd.classList.add("pop") }, 820);
  }
  toast("Added to cart", `${brand(id).short || brand(id).name} · ${inr(v)} card`, "bag");
}
function buyNow(id, v) {
  const b = brand(id), price = priceAfter(v, b.off);
  pay({amount: price, sub: `${b.short || b.name} gift card · ${inr(v)}`, art: IMG.c(id), coinWhy: "Gift card", onSuccess: r => {
    const cards = issueCards([{id, v, q: 1}], r.via); go("unwrap", {cards}, {replace: true});
  }});
}
function issueCards(items, via) {
  const out = [];
  items.forEach(it => { for (let i = 0; i < it.q; i++) {
    const b = brand(it.id), num = Array.from({length: 4}, () => String(1000 + Math.floor(Math.random() * 9000))).join(" ");
    const card = {id: it.id, v: it.v, no: num, pin: String(100000 + Math.floor(Math.random() * 900000)), exp: "19 Dec 2027", status: "Active", isNew: true};
    S.cards.unshift(card); out.push(card);
    const price = priceAfter(it.v, b.off);
    addOrder({id: rid(), cat: "gift", t: `${b.short || b.name} gift card · ${inr(it.v)}`, s: `Gift card · ${nowTime()}`, amt: price, st: "Delivered", vis: ["card", it.id], via});
    addLedger(`${b.short || b.name} gift card`, "Gift card", -price, "gift");
    S.saved += it.v - price;
  } });
  save(); return out;
}

/* ---- cart ---- */
function cartMath(useCoins = S.useCoins !== false) {
  const value = S.cart.reduce((a, c) => a + c.v * c.q, 0);
  const disc = S.cart.reduce((a, c) => a + (c.v - priceAfter(c.v, brand(c.id).off)) * c.q, 0);
  const after = value - disc;
  const coupon = S.cart.length ? Math.min(250, Math.round(after * .02)) : 0;
  const coins = useCoins && S.cart.length ? Math.min(S.coins, 250, Math.max(0, (after - coupon) * 10)) : 0;
  const coinRs = Math.round(coins / 10);
  return {value, disc, coupon, coins, coinRs, total: Math.max(0, after - coupon - coinRs)};
}
R.cart = () => {
  const m = cartMath();
  if (!S.cart.length) return {html: `${sb()}${hdr("Cart")}<div class="scroll"><div class="pad" style="text-align:center">
    <div class="float" style="width:200px;height:200px;border-radius:50%;background:var(--pl);margin:40px auto 24px;display:grid;place-items:center">${ic("gift", 90, "#B9A6F5", 1.2)}</div>
    <div class="h2">Your cart is empty</div><div class="small t-muted" style="margin:6px 0 30px">Add gift cards from 500+ brands and check out together</div>
    <div class="sec-h" style="text-align:left"><span class="h3">Popular right now</span></div><div class="grid3">${["pvr", "ajio", "starbucks"].map(id => `<div style="cursor:pointer;text-align:left" onclick="go('brand',{id:'${id}'})">${cardImg(id)}<div class="xs b" style="margin-top:6px">${brand(id).name}</div><div class="xs t-p">Save ${brand(id).off}%</div></div>`).join("")}</div>
    </div></div><div class="cta"><button class="btn btn-p" onclick="go('store')">Browse gift cards</button></div>`};
  const html = `${sb()}${hdr("Cart", {right: `<span class="xs t-muted" style="width:42px;text-align:right">${cartCount()} item${cartCount() > 1 ? "s" : ""}</span>`})}
  <div class="scroll"><div class="pad">
    ${S.cart.map((c, i) => { const b = brand(c.id); return `<div class="card rv" style="padding:12px;margin-bottom:10px;display:flex;gap:12px;animation-delay:${i * .05}s" id="ci${i}">
      <img src="${IMG.c(c.id)}" style="width:92px;height:62px;border-radius:10px;object-fit:cover;cursor:pointer" onclick="go('brand',{id:'${c.id}',v:${c.v}})">
      <div style="flex:1;min-width:0"><div class="between"><b class="small">${b.short || b.name} gift card</b><button onclick="cartRemove(${i})" aria-label="Remove">${ic("x", 16, "#A29DB3")}</button></div>
      <div class="xs t-muted">Value ${inr(c.v)} · ${b.off}% off</div>
      <div class="between" style="margin-top:8px"><b>${inr(priceAfter(c.v, b.off) * c.q)}<span class="strike">${inr(c.v * c.q)}</span></b>
      <div class="row" style="gap:0;background:#F3F1F8;border-radius:10px"><button style="width:32px;height:30px;display:grid;place-items:center" onclick="cartQty(${i},-1)">${ic("minus", 14)}</button><b class="small" style="width:22px;text-align:center">${c.q}</b><button style="width:32px;height:30px;display:grid;place-items:center" onclick="cartQty(${i},1)">${ic("plus", 14)}</button></div></div>
      <button class="xs t-p b row" style="gap:4px;margin-top:6px" onclick="GF.pack=null;GF.brand='${c.id}';GF.v=${c.v};go('giftcreate',{occ:'Birthday'})">${ic("gift", 13, "#5B2BE0")} Send as gift</button></div></div>` }).join("")}
    <div class="row" style="padding:12px 14px;border-radius:16px;border:1.5px dashed #B9A6F5;background:#FBFAFF">${ic("tag", 20, "#5B2BE0")}<div style="flex:1"><div class="small b" style="color:var(--pd)">Best offer auto-applied</div><div class="xs t-p">WELCOME2 · you save ${inr(m.coupon)}</div></div><span class="pill">${ic("check", 12, "#5B2BE0", 2.4)} Applied</span></div>
    <div class="card" style="margin-top:10px"><div class="li" onclick="S.useCoins=${!(S.useCoins !== false)};save();refresh()">${coinIc(26)}<div class="grow"><div class="tt">Use ${Math.min(S.coins, 250)} SiriPay Coins</div><div class="st">− ${inr(Math.round(Math.min(S.coins, 250) / 10))}</div></div>${toggle(S.useCoins !== false, "")}</div></div>
    <div class="card p16" style="margin-top:10px"><div class="b" style="margin-bottom:6px">Bill summary</div>
      <div class="kv"><span>Card value (${cartCount()} cards)</span><b>${inr(m.value)}</b></div><div class="kv"><span>Brand discounts</span><b class="t-p">− ${inr(m.disc)}</b></div><div class="kv"><span>Coupon WELCOME2</span><b class="t-p">− ${inr(m.coupon)}</b></div>${m.coinRs ? `<div class="kv"><span>SiriPay Coins</span><b class="t-p">− ${inr(m.coinRs)}</b></div>` : ""}
      <div class="kv total"><span style="color:var(--ink)">To pay</span><span>${inr(m.total)}</span></div>
      <div class="xs t-p b" style="margin-top:6px">You save ${inr(m.value - m.total)} on this order</div></div>
    <div style="height:20px"></div>
  </div></div>
  <div class="cta solid"><div class="row"><div style="flex:1"><div style="font-size:20px;font-weight:700">${inr(m.total)}</div><div class="xs t-muted">${cartCount()} gift cards</div></div><button class="btn btn-p" style="width:auto;padding:0 28px" onclick="checkoutCart()">Proceed to pay</button></div></div>`;
  return {html};
};
function cartQty(i, d) { S.cart[i].q += d; if (S.cart[i].q <= 0) return cartRemove(i); save(); markDirty(); refresh() }
function cartRemove(i) { const el = $("#ci" + i); const it = S.cart[i]; const go2 = () => { S.cart.splice(i, 1); save(); markDirty(); refresh(); toast("Removed from cart", `${brand(it.id).name} · ${inr(it.v)}`, "trash") }; if (el) { el.style.transition = "all .3s"; el.style.transform = "translateX(-110%)"; el.style.opacity = 0; setTimeout(go2, 280) } else go2() }
function checkoutCart() {
  const m = cartMath(), items = S.cart.map(c => ({...c}));
  pay({amount: m.total, sub: `${cartCount()} gift cards · offer &amp; coins applied`, art: IMG.c(items[0].id), coinWhy: "Gift cards",
    items: items.map(c => ({img: IMG.c(c.id), t: `${brand(c.id).short || brand(c.id).name} gift card`, s: `${inr(c.v)} × ${c.q}`, amt: priceAfter(c.v, brand(c.id).off) * c.q})),
    rows: [["Card value", inr(m.value)], ["Brand discounts", "− " + inr(m.disc), "t-p"], ["Best offer · WELCOME2", "− " + inr(m.coupon), "t-p"]].concat(m.coinRs ? [["SiriPay Coins", "− " + inr(m.coinRs), "t-p"]] : []),
    onSuccess: r => {
    S.coins -= m.coins; if (m.coins) addLedger("SiriPay Coins used", "Gift card order", -m.coins, "coin", true);
    const cards = issueCards(items, r.via); S.cart = []; save();
    go("unwrap", {cards}, {replace: true});
  }});
}

/* ---- unwrap & reveal ---- */
R.unwrap = p => {
  const c = p.cards[0], b = brand(c.id);
  const html = `${sb(true)}<div class="env-wrap" style="color:#fff">
    <div class="glow"></div>
    <div class="cap" style="color:#FFD88A;position:relative">Payment successful</div>
    <div class="h2" style="text-align:center;margin:10px 30px 36px;position:relative;line-height:1.2">Your ${esc(b.short || b.name)} card${p.cards.length > 1 ? ` + ${p.cards.length - 1} more are` : " is"} ready to unwrap</div>
    <div class="env" id="env"><div class="seal">${`<img src="assets/fav.svg" width="34" height="34">`}</div><div class="amt">${inr(c.v)} · SiriPay Gift</div></div>
    <div class="swipe-hint">SWIPE UP TO REVEAL<div style="display:flex;justify-content:center;margin-top:8px">${ic("chevD", 22, "#9C93C7")}</div></div>
  </div>`;
  return {html, dark: true, mount: el => {
    const env = $("#env", el); let y0 = null, dy = 0, done = false;
    $(".swipe-hint svg", el).style.transform = "rotate(180deg)";
    const open = () => { if (done) return; done = true; env.style.transition = "transform .6s var(--ease),opacity .6s"; env.style.transform = "translateY(-120px) scale(1.1)"; env.style.opacity = 0; confetti(80); setTimeout(() => go("cardready", {cards: p.cards}, {replace: true}), 520) };
    env.addEventListener("pointerdown", e => { y0 = e.clientY; env.style.transition = "none"; env.setPointerCapture(e.pointerId) });
    env.addEventListener("pointermove", e => { if (y0 == null) return; dy = Math.min(0, e.clientY - y0); env.style.transform = `translateY(${dy}px) rotate(${dy / 40}deg)` });
    env.addEventListener("pointerup", () => { y0 = null; env.style.transition = ""; if (dy < -70 || Math.abs(dy) < 4) open(); else env.style.transform = ""; dy = 0 });
  }};
};
R.cardready = p => {
  const c = p.cards[0], b = brand(c.id), saved = c.v - priceAfter(c.v, b.off);
  const html = `${sb(true)}<div class="hdr"><button class="ibtn glass" onclick="tab('home')">${ic("x", 18)}</button><span style="flex:1"></span><button class="ibtn glass" onclick="toast('Share link copied','Paste it in any chat','share')">${ic("share", 18)}</button></div>
  <div class="scroll"><div class="pad" style="text-align:center">
    <div class="cap" style="color:#FFD88A">Unwrapped</div><div class="h2" style="margin:6px 0 2px">${inr(c.v)} ${esc(b.short || b.name)} card</div><div class="small" style="color:#CBBFF2">You saved ${inr(saved)} on this card</div>
    <div class="flipcard" style="margin:22px 0"><div class="inner" style="animation:flipIn 1s var(--ease) both"><img src="${IMG.c(c.id)}" style="width:100%;border-radius:20px;box-shadow:0 30px 60px rgba(0,0,0,.5)"></div></div>
    <div style="text-align:left;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:16px">
      <div class="xs" style="opacity:.6">Card number</div><div class="between"><b style="font-size:17px;letter-spacing:1px">${c.no}</b><button onclick="copyTxt('${c.no}','Card number')">${ic("copy", 18, "#fff")}</button></div>
      <div style="height:1px;background:rgba(255,255,255,.12);margin:12px 0"></div>
      <div class="xs" style="opacity:.6">PIN</div><div class="between"><b style="font-size:17px;letter-spacing:4px">${c.pin.split("").join(" ")}</b><button onclick="copyTxt('${c.pin}','PIN')">${ic("copy", 18, "#fff")}</button></div>
      <div style="height:1px;background:rgba(255,255,255,.12);margin:12px 0"></div><div class="between xs"><span style="opacity:.6">Valid till</span><b>${c.exp}</b></div>
    </div>
    ${p.cards.length > 1 ? `<div class="small" style="color:#CBBFF2;margin-top:12px">+ ${p.cards.length - 1} more card${p.cards.length > 2 ? "s" : ""} saved in My gift cards</div>` : ""}
  </div></div>
  <div class="cta" style="background:none"><button class="btn btn-w" onclick="toast('Opening ${esc(b.short || b.name)}','Card number copied for you','arrow');copyTxt('${c.no}')">Use on ${esc(b.short || b.name)} ${ic("arrow", 18)}</button>
  <div class="btn-row" style="margin-top:10px"><button class="btn" style="background:rgba(255,255,255,.1);color:#fff" onclick="GF.brand='${c.id}';GF.v=${c.v};GF.pack=null;go('giftcreate',{occ:'Birthday'})">${ic("gift", 18, "#fff")} Gift it</button><button class="btn" style="background:rgba(255,255,255,.1);color:#fff" onclick="go('mycards',{},{reset:true,anim:'fade'})">My gift cards</button></div></div>`;
  return {html, dark: true};
};
function copyTxt(t, what) { try { navigator.clipboard.writeText(t) } catch (e) {} if (what) toast(`${what} copied`, t, "copy") }

R.mycards = () => {
  const html = `${sb()}${hdr("My gift cards", {right: `<button class="ibtn" onclick="go('store')">${ic("plus", 19)}</button>`})}
  <div class="pad"><div id="mseg">${seg([`Active (${S.cards.filter(c => c.status === "Active").length})`, "Used", "Gifted"])}</div></div>
  <div class="scroll"><div class="pad" id="ml" style="padding-top:14px"></div></div>`;
  return {html, mount: el => {
    const draw = i => {
      const st = ["Active", "Used", "Gifted"][i]; const list = S.cards.filter(c => c.status === st);
      const tot = list.reduce((a, c) => a + c.v, 0);
      $("#ml", el).innerHTML = (i === 0 ? `<div class="rv" style="border-radius:20px;padding:18px;color:#fff;background:linear-gradient(135deg,#2A1471,#5B2BE0);margin-bottom:12px"><div class="small" style="opacity:.75">Total balance</div><div class="between"><span style="font-size:30px;font-weight:700">${inr(tot)}</span><span class="small" style="opacity:.75">${list.length} cards</span></div></div>` : "") +
        (list.length ? list.map((c, k) => { const b = brand(c.id); const idx = S.cards.indexOf(c); return `<div class="card rv" style="padding:12px;margin-bottom:10px;display:flex;gap:14px;align-items:center;cursor:pointer;animation-delay:${k * .04}s" onclick="cardSheet(${idx})"><img src="${IMG.c(c.id)}" style="width:86px;height:56px;border-radius:9px;object-fit:cover;${st !== "Active" ? "filter:grayscale(1);opacity:.7" : ""}"><div style="flex:1"><div class="small b">${b.short || b.name} ${c.isNew ? `<span class="pill" style="height:18px;font-size:10px;margin-left:4px">NEW</span>` : ""}</div><div class="b" style="font-size:17px">${inr(c.v)}</div><div class="xs ${c.soon ? "t-red b" : "t-muted"}">${c.soon ? "Expires in 12 days" : (st === "Used" ? c.exp : st === "Gifted" ? "Sent to " + (c.to || "a friend") : "Expires " + c.exp)}</div></div>${ic("chevR", 18, "#C9C4D6")}</div>` }).join("")
        : `<div class="empty">${ic("card", 40, "#C9C4D6")}<div class="b" style="color:var(--ink);margin:12px 0 4px">No ${st.toLowerCase()} cards</div><div class="small">${st === "Gifted" ? "Cards you send to friends show here" : "Cards you finish show here"}</div></div>`);
    };
    segBind($("#mseg .seg", el), draw); draw(0);
  }};
};
function cardSheet(i) {
  const c = S.cards[i], b = brand(c.id); c.isNew = false; save();
  sheet({title: `${b.short || b.name} · ${inr(c.v)}`, sub: c.status === "Active" ? "Tap the eye to show the PIN" : c.status, body: `
    <img src="${IMG.c(c.id)}" style="width:100%;border-radius:16px;margin-bottom:14px">
    <div class="card p16"><div class="xs t-muted">Card number</div><div class="between"><b style="font-size:16px;letter-spacing:.5px">${c.no}</b><button onclick="copyTxt('${c.no}','Card number')">${ic("copy", 18, "#5B2BE0")}</button></div><div class="divider"></div>
    <div class="xs t-muted">PIN</div><div class="between"><b style="font-size:16px;letter-spacing:4px" id="pin">••••••</b><div class="row"><button id="eye">${ic("eye", 19, "#5B2BE0")}</button><button onclick="copyTxt('${c.pin}','PIN')">${ic("copy", 18, "#5B2BE0")}</button></div></div><div class="divider"></div><div class="kv"><span>Valid till</span><b>${c.exp}</b></div></div>
    ${c.status === "Active" ? `<div class="btn-row" style="margin-top:14px"><button class="btn btn-w" onclick="closeSheet(()=>{GF.brand='${c.id}';GF.v=${c.v};GF.pack=null;go('giftcreate',{occ:'Birthday'})})">${ic("gift", 18)} Gift it</button><button class="btn btn-p" onclick="copyTxt('${c.no}');closeSheet(()=>toast('Opening ${esc(b.short || b.name)}','Card number copied','arrow'))">Use now</button></div>` : ""}`, mount: sh => {
      let shown = false; $("#eye", sh).onclick = () => { shown = !shown; $("#pin", sh).textContent = shown ? c.pin : "••••••" };
    }});
}

/* ---- send a gift ---- */
let GF = {occ: "Birthday", theme: 0, to: "", msg: "", pack: "food", brand: null, v: 1500};
const MSGS = {Birthday: "Happy birthday! Here's something you'll love.", Wedding: "Wishing you a lifetime of love and happiness.", Anniversary: "Happy anniversary to my favourite people!", Diwali: "Wishing you a bright and happy Diwali!", Christmas: "Merry Christmas! Treat yourself.", "Thank you": "Thank you for everything - this one's on me.", "New job": "Congrats on the new job! You earned this.", Rakhi: "Happy Raksha Bandhan! Love you always.", "Valentine's": "For my favourite person. Happy Valentine's!", "New baby": "Congratulations on the little one!", Farewell: "All the best for the next chapter!", Holi: "Happy Holi! Have a colourful one.", "Mother's Day": "Happy Mother's Day! You're the best."};
function themesFor(occ) { const base = OCCASIONS.find(o => o.k === occ)?.ph || "occ_birthday"; return [base, "occ_birthday", "occ_diwali", "occ_thankyou"].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4).concat(["gift"]).slice(0, 4) }
const giftSteps = n => `<div class="row" style="padding:0 20px 14px;gap:0">${["Personalise", "Add gift", "Preview & pay"].map((t, i) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;position:relative">${i ? `<span style="position:absolute;right:50%;width:100%;top:11px;height:2px;background:${i <= n ? "#5B2BE0" : "#E6E2EF"};z-index:0;transition:.4s"></span>` : ""}<span style="width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:700;z-index:1;background:${i <= n ? "#5B2BE0" : "#E6E2EF"};color:${i <= n ? "#fff" : "#8E89A0"}">${i < n ? ic("check", 12, "#fff", 3) : i + 1}</span><span class="xs ${i === n ? "b" : "t-muted"}">${t}</span></div>`).join("")}</div>`;

R.giftcreate = p => {
  if (p.occ && p.occ !== GF.occ) { GF.occ = p.occ; GF.theme = 0; GF.msg = "" }
  const th = themesFor(GF.occ);
  const html = `${sb()}${hdr(`${GF.occ} gift`)}${giftSteps(0)}
  <div class="scroll"><div class="pad">
    <div id="gprev" class="rv" style="border-radius:24px;overflow:hidden;position:relative;height:280px;background:#1E1046 center/cover;box-shadow:0 0 0 3px #fff,0 0 0 5px #5B2BE0">
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(30,16,70,.05) 30%,rgba(30,16,70,.92))"></div>
      <div style="position:absolute;left:0;right:0;bottom:18px;text-align:center;color:#fff;padding:0 20px"><div class="h2" id="gpH"></div><div class="small" style="opacity:.85;margin-top:6px" id="gpM"></div><div class="xs" style="opacity:.65;margin-top:8px">- ${esc(S.user.name.split(" ")[0])}</div></div>
    </div>
    <div class="sec-h"><span class="h3" style="font-size:15px">Choose a theme</span><span class="xs t-muted">${th.length} themes</span></div>
    <div class="grid4" id="ths">${th.map((t, i) => `<button data-t="${i}" style="aspect-ratio:.8;border-radius:14px;background:url(${IMG.p(t)}) center/cover;transition:box-shadow .2s"></button>`).join("")}</div>
    <div class="field" style="margin-top:18px"><label>Receiver's name</label><div class="inp">${ic("person", 19, "#6E6982")}<input id="gto" placeholder="e.g. Mansi" value="${esc(GF.to)}" maxlength="24"></div></div>
    <div class="field"><label>Message</label><div class="inp" style="height:auto;padding:12px 16px;align-items:flex-start"><textarea id="gmsg" rows="2" maxlength="120" style="flex:1;border:0;outline:0;resize:none;font-size:15px;background:none">${esc(GF.msg || MSGS[GF.occ] || MSGS.Birthday)}</textarea></div><div class="hint" style="text-align:right" id="gcnt"></div></div>
  </div></div>
  <div class="cta"><button class="btn btn-p" id="nx">Next: add a gift</button></div>`;
  return {html, mount: el => {
    const pv = $("#gprev", el), to = $("#gto", el), m = $("#gmsg", el);
    const draw = () => {
      pv.style.backgroundImage = `url(${IMG.p(th[GF.theme])})`;
      $$("[data-t]", el).forEach(b => b.style.boxShadow = +b.dataset.t === GF.theme ? "0 0 0 2px #fff,0 0 0 4px #5B2BE0" : "none");
      GF.to = to.value.trim(); GF.msg = m.value;
      $("#gpH", el).textContent = `Happy ${GF.occ === "Thank you" ? "Thank you" : GF.occ}${GF.to ? ", " + GF.to : ""}!`.replace("Happy Thank you", "Thank you");
      $("#gpM", el).textContent = GF.msg; $("#gcnt", el).textContent = `${GF.msg.length}/120`;
      $("#nx", el).classList.toggle("dis", !GF.to);
    };
    $$("[data-t]", el).forEach(b => b.onclick = () => { GF.theme = +b.dataset.t; pv.animate([{opacity: .4}, {opacity: 1}], {duration: 400}); draw() });
    to.oninput = m.oninput = draw; draw(); if (!GF.to) setTimeout(() => to.focus(), 450);
    $("#nx", el).onclick = () => go("giftadd");
  }};
};
R.giftadd = () => {
  const html = `${sb()}${hdr("Add gift")}${giftSteps(1)}
  <div class="pad"><div id="gseg">${seg(["SiriPay multi-brand cards", "Pick a brand"], GF.brand ? 1 : 0)}</div></div>
  <div class="scroll"><div class="pad" id="gl" style="padding-top:14px"></div></div>
  <div class="cta solid"><div class="row"><div style="flex:1"><div style="font-size:20px;font-weight:700" id="gtot"></div><div class="xs t-muted" id="gsub"></div></div><button class="btn btn-p" style="width:auto;padding:0 26px" id="gnx">Preview</button></div></div>`;
  return {html, mount: el => {
    let mode = GF.brand ? 1 : 0;
    const price = () => GF.brand ? priceAfter(GF.v, brand(GF.brand).off) : priceAfter(GF.v, GIFT_PACKS.find(p => p.k === GF.pack).off);
    const foot = () => { const ok = GF.brand || GF.pack; $("#gtot", el).textContent = ok ? inr(price()) : "-"; $("#gsub", el).textContent = ok ? `${GF.brand ? brand(GF.brand).short || brand(GF.brand).name : GIFT_PACKS.find(p => p.k === GF.pack).n} · ${inr(GF.v)}` : "Pick a gift"; $("#gnx", el).classList.toggle("dis", !ok) };
    const vals = `<div class="row" style="gap:8px;margin:14px 0 6px">${[500, 1000, 1500, 2000, 5000].map(v => `<button class="chip ${GF.v === v ? "on" : ""}" data-v="${v}" style="flex:1;justify-content:center;padding:0">${inr(v)}</button>`).join("")}</div>`;
    const draw = () => {
      if (mode === 0) {
        $("#gl", el).innerHTML = `<div class="small b">Gift value</div>${vals}` + GIFT_PACKS.map((p, i) => `<div class="rv" style="margin-top:12px;animation-delay:${i * .05}s"><div data-p="${p.k}" style="border-radius:20px;padding:16px;color:#fff;background:${p.bg};position:relative;overflow:hidden;height:120px;cursor:pointer;box-shadow:${GF.pack === p.k && !GF.brand ? "0 0 0 3px #fff,0 0 0 5px #5B2BE0" : "none"};transition:box-shadow .2s"><div style="font-size:22px;font-weight:700;letter-spacing:-.5px">${p.n}</div><div class="xs" style="opacity:.8;margin-top:4px;max-width:55%">${p.sub}</div><div class="row" style="position:absolute;left:16px;bottom:14px;gap:4px">${p.brands.map(b => `<img src="${IMG.c(b)}" style="width:30px;height:30px;border-radius:50%;object-fit:cover;border:2px solid #fff">`).join("")}</div><img src="${IMG.c(p.art)}" style="position:absolute;right:-10px;top:22px;width:130px;border-radius:12px;transform:rotate(-8deg)"></div><div class="between" style="margin-top:8px"><span class="xs t-p b">${p.off}% off · Get for ${inr(priceAfter(GF.v, p.off))}</span>${GF.pack === p.k && !GF.brand ? `<span class="pill">${ic("check", 12, "#5B2BE0", 2.6)} Added</span>` : `<span class="xs t-muted">Tap to add</span>`}</div></div>`).join("");
        $$("[data-p]", el).forEach(d => d.onclick = () => { GF.pack = d.dataset.p; GF.brand = null; draw() });
      } else {
        $("#gl", el).innerHTML = `<div class="small b">Gift value</div>${vals}<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px">${BRANDS.slice(0, 14).map(b => `<div data-b="${b.id}" style="cursor:pointer"><div style="border-radius:13px;box-shadow:${GF.brand === b.id ? "0 0 0 3px #5B2BE0" : "none"};transition:.2s">${cardImg(b.id)}</div><div class="xs b" style="margin-top:6px">${b.short || b.name}</div><div class="xs t-p">${b.off}% off</div></div>`).join("")}</div>`;
        $$("[data-b]", el).forEach(d => d.onclick = () => { GF.brand = d.dataset.b; draw() });
      }
      $$("[data-v]", el).forEach(c => c.onclick = () => { GF.v = +c.dataset.v; draw() });
      foot();
    };
    segBind($("#gseg .seg", el), i => { mode = i; if (i === 0 && !GF.pack) GF.pack = "food"; draw() });
    draw();
    $("#gnx", el).onclick = () => go("giftpreview");
  }};
};
function giftArt() { return GF.brand ? [GF.brand] : GIFT_PACKS.find(p => p.k === GF.pack).brands }
R.giftpreview = () => {
  const name = GF.brand ? (brand(GF.brand).short || brand(GF.brand).name) + " gift card" : GIFT_PACKS.find(p => p.k === GF.pack).n;
  const price = GF.brand ? priceAfter(GF.v, brand(GF.brand).off) : priceAfter(GF.v, GIFT_PACKS.find(p => p.k === GF.pack).off);
  const html = `${sb()}${hdr("Preview")}${giftSteps(2)}
  <div class="scroll"><div class="pad">
    <div class="small t-muted" style="text-align:center;margin-bottom:10px">This is what ${esc(GF.to)} will see</div>
    <div style="border-radius:26px;overflow:hidden;background:linear-gradient(180deg,#2A1471,#120A2E);color:#fff;text-align:center;padding:24px 18px;position:relative">
      <div class="xs" style="opacity:.7">${esc(S.user.name.split(" ")[0])} ✦</div><div class="h2" style="margin-bottom:16px">sent you a gift</div>
      <div style="position:relative;height:150px">${giftArt().map((b, i, a) => `<img src="${IMG.c(b)}" style="position:absolute;left:50%;top:${10 + i * 8}px;width:150px;border-radius:12px;transform:translateX(-50%) rotate(${(i - (a.length - 1) / 2) * 12}deg) translateX(${(i - (a.length - 1) / 2) * 50}px);box-shadow:0 12px 24px rgba(0,0,0,.4);animation:tickIn .6s ${i * .12}s var(--spring) both">`).join("")}</div>
      <div style="margin-top:20px;font-size:20px;font-weight:700">Happy ${esc(GF.occ)}, ${esc(GF.to)}!</div><div class="small" style="opacity:.8;margin-top:6px">${esc(GF.msg || MSGS[GF.occ])}</div>
      <div class="btn btn-w" style="height:44px;margin-top:16px;pointer-events:none">Open my gift</div>
    </div>
    <div class="card p16" style="margin-top:14px"><div class="kv"><span>${esc(name)}</span><b>${inr(GF.v)}</b></div><div class="kv"><span>Discount</span><b class="t-p">− ${inr(GF.v - price)}</b></div><div class="kv total"><span style="color:var(--ink)">To pay</span><span>${inr(price)}</span></div></div>
    <div class="row xs t-muted" style="margin-top:12px;gap:8px">${ic("info", 15)} You'll get a link to share on WhatsApp, SMS or email</div>
  </div></div>
  <div class="cta"><button class="btn btn-p" id="gp">Pay ${inr(price)}</button></div>`;
  return {html, mount: el => { $("#gp", el).onclick = () => pay({amount: price, sub: `${name} for ${esc(GF.to)}`, art: IMG.c(giftArt()[0]), coinWhy: "Gift", onSuccess: r => {
    S.cards.unshift({id: giftArt()[0], v: GF.v, no: "GIFT " + Math.floor(Math.random() * 1e8), pin: "-", exp: "19 Dec 2027", status: "Gifted", to: GF.to});
    addOrder({id: rid(), cat: "gift", t: `${name} · gift to ${GF.to}`, s: `Gift · ${GF.occ}`, amt: price, st: "Sent", vis: ["card", giftArt()[0]], via: r.via});
    addLedger(`Gift to ${GF.to}`, GF.occ, -price, "gift"); save();
    go("giftsent", {}, {replace: true});
  }}) }};
};
R.giftsent = () => {
  const link = `siripay.co/g/${Math.random().toString(36).slice(2, 8)}`;
  const html = `${sb()}<div class="scroll"><div class="succ"><div class="tickc"><div class="in">${ic("send", 34, "#fff", 2)}</div></div>
    <div class="h2 rv" style="margin-top:24px">Gift ready to share</div><div class="small t-muted rv" style="margin-top:6px">${esc(GF.to)} can open it any time in the next 90 days</div></div>
    <div class="pad"><div class="card p16 rv"><div class="xs t-muted">Gift link</div><div class="between"><b class="t-p">${link}</b><button onclick="copyTxt('https://${link}','Link')">${ic("copy", 18, "#5B2BE0")}</button></div></div>
    <div class="grid3" style="margin-top:14px">${[["send", "WhatsApp"], ["mail", "SMS"], ["share", "More"]].map(([i, n]) => `<button class="card" style="padding:14px;display:flex;flex-direction:column;align-items:center;gap:8px" onclick="toast('Shared on ${n}','${esc(GF.to)} will get your gift','${i}')"><span class="ico-box">${ic(i, 19)}</span><span class="xs b">${n}</span></button>`).join("")}</div></div></div>
  <div class="cta"><div class="btn-row"><button class="btn btn-w" onclick="go('giftreceive',{})">See preview</button><button class="btn btn-p" onclick="tab('home')">Done</button></div></div>`;
  return {html, mount: () => confetti()};
};
R.giftreceive = p => {
  const art = p.sample ? ["myntra", "swiggy", "taj"] : giftArt();
  const html = `<div style="position:absolute;inset:0;background:radial-gradient(100% 60% at 50% 30%,#5B2BE0,#1E1046 60%,#120A2E)"></div>${sb(true)}
  <div class="hdr" style="position:relative"><span class="cap" style="color:#CBBFF2;flex:1;padding-left:6px">Receiver's preview</span><button class="ibtn glass" onclick="back()">${ic("x", 18)}</button></div>
  <div style="flex:1;position:relative;color:#fff;text-align:center;display:flex;flex-direction:column;align-items:center;padding:10px 24px">
    <div class="small" style="opacity:.75">${p.sample ? "Anshul" : esc(S.user.name.split(" ")[0])} ✦</div><div class="h1">sent you a gift</div>
    <div id="gbox" style="margin-top:40px;width:260px;height:220px;position:relative;cursor:pointer;touch-action:none">
      <div class="glow" style="left:-50px;top:-70px"></div>
      ${art.map((b, i, a) => `<img class="gimg" src="${IMG.c(b)}" style="position:absolute;left:55px;top:40px;width:150px;border-radius:12px;transition:transform .8s var(--spring) ${i * .08}s,opacity .4s;opacity:0;box-shadow:0 14px 28px rgba(0,0,0,.45)" data-r="${(i - (a.length - 1) / 2) * 14}" data-x="${(i - (a.length - 1) / 2) * 62}">`).join("")}
      <div id="gb" style="position:absolute;inset:30px 40px 0;border-radius:24px;background:linear-gradient(150deg,#7A4DF2,#3F1AB3);box-shadow:0 30px 50px -20px rgba(0,0,0,.6);transition:transform .6s var(--ease),opacity .5s"><div style="position:absolute;left:50%;top:0;bottom:0;width:26px;transform:translateX(-50%);background:linear-gradient(#FFD88A,#E7B23C)"></div><div style="position:absolute;left:0;right:0;top:50%;height:26px;transform:translateY(-50%);background:linear-gradient(90deg,#FFD88A,#E7B23C)"></div></div>
    </div>
    <div class="h3" id="gmsgT" style="margin-top:34px;opacity:0;transition:opacity .6s .4s">${p.sample ? "Happy Birthday, Mansi!" : `Happy ${esc(GF.occ)}, ${esc(GF.to)}!`}</div>
    <div class="small" id="gmsgS" style="opacity:0;transition:opacity .6s .5s;color:#CBBFF2;margin-top:6px">${art.length} brand card${art.length > 1 ? "s" : ""} worth ${inr(p.sample ? 4500 : GF.v)}</div>
    <div class="swipe-hint" id="ghint" style="margin-top:30px">DRAG UP TO OPEN</div>
    <div style="flex:1"></div><img src="assets/wordmark-white.png" style="height:20px;opacity:.8;margin-bottom:30px">
  </div>`;
  return {html, dark: true, mount: el => {
    let y0 = null, opened = false; const gb = $("#gb", el);
    const open = () => { if (opened) return; opened = true; gb.style.transform = "translateY(160px) scale(.9)"; gb.style.opacity = 0; $$(".gimg", el).forEach(im => { im.style.opacity = 1; im.style.transform = `translateX(${im.dataset.x}px) rotate(${im.dataset.r}deg) translateY(-20px)` }); $("#gmsgT", el).style.opacity = 1; $("#gmsgS", el).style.opacity = 1; $("#ghint", el).style.display = "none"; confetti(90) };
    const box = $("#gbox", el);
    box.addEventListener("pointerdown", e => { y0 = e.clientY });
    box.addEventListener("pointermove", e => { if (y0 == null || opened) return; const d = Math.min(0, e.clientY - y0); gb.style.transform = `translateY(${d / 3}px) rotate(${d / 60}deg)` });
    box.addEventListener("pointerup", e => { const d = e.clientY - (y0 ?? e.clientY); y0 = null; if (d < -50 || Math.abs(d) < 5) open(); else gb.style.transform = "" });
  }};
};
