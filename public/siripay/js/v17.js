/* v17 - premium motion layer + the flows that complete the app (matches the Figma board) */

/* ---------- extra icons ---------- */
Object.assign(ICONS, {
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7" r="1.2"/>',
  text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
  device: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
});

/* ---------- brand mark for the assistant ---------- */
const aiLogo = s => `<img src="assets/fav.svg" alt="SiriPay" class="ailogo" style="width:${s}px;height:${s}px">`;

/* ---------- motion helpers ---------- */
function countUp(el) {
  const to = +el.dataset.count, fmt = el.dataset.fmt || "int", dec = +(el.dataset.dec || 0), dur = 900, t0 = performance.now();
  const f = v => fmt === "inr" ? inr(v, dec) : Number(v).toLocaleString("en-IN", {minimumFractionDigits: dec, maximumFractionDigits: dec});
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = f(to * e); if (k < 1) requestAnimationFrame(step) };
  requestAnimationFrame(step);
}
function bindTilt(card) {
  if (card._tilt) return; card._tilt = 1;
  card.addEventListener("pointermove", e => {
    const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(700px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg) translateZ(0)`;
    card.style.setProperty("--gx", `${(x + .5) * 100}%`); card.style.setProperty("--gy", `${(y + .5) * 100}%`);
  });
  card.addEventListener("pointerleave", () => { card.style.transform = "" });
}
function enhance(el) {
  if (el.classList.contains("static")) return;
  $$("[data-count]", el).forEach(countUp);
  $$(".gc, .tilt", el).forEach(bindTilt);
  // stagger anything in the scroll area that has no animation of its own
  let k = 0;
  $$(".scroll > .pad > *, .scroll > .pad > .card.list > .li", el).forEach(n => {
    if (n.classList.contains("rv") || n.closest(".rv") !== n && n.closest(".rv")) return;
    if (k > 14) return;
    n.classList.add("rv2"); n.style.animationDelay = `${.04 + k++ * .045}s`;
  });
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.matches("section.screen")) requestAnimationFrame(() => enhance(n)) }))).observe(document.getElementById("app"), {childList: true});

/* reel-style verify: the button folds into a pill, a light sweeps across, then it turns into a tick */
async function verifyMorph(btn, label = "Verified", ms = 1100) {
  const w = btn.offsetWidth; btn.style.width = w + "px"; btn.classList.add("vm");
  btn.dataset.old = btn.innerHTML; btn.innerHTML = `<span class="vm-dots"><i></i><i></i><i></i></span><i class="vm-sweep"></i>`;
  await wait(ms);
  btn.classList.add("vm-ok"); btn.innerHTML = `<span class="vm-tick">${ic("check", 18, "#fff", 3)}</span> ${label}`;
  await wait(650);
}
function resetMorph(btn) { btn.classList.remove("vm", "vm-ok"); btn.style.width = ""; if (btn.dataset.old) btn.innerHTML = btn.dataset.old }

/* ---------- splash ---------- */
R.splash = () => {
  const html = `<div class="sp-bg"><i class="beam"></i><i class="glow"></i>${[150, 210, 280].map((s, i) => `<i class="ring" style="width:${s * 2}px;height:${s * 2}px;animation-delay:${i * .18}s"></i>`).join("")}</div>
  ${sb(true)}
  <div class="sp-stage">
    <div class="sp-fan">
      <img class="f1" src="${IMG.c("myntra")}" alt=""><img class="f3" src="${IMG.c("swiggy")}" alt=""><img class="f2" src="${IMG.c("amazon")}" alt="">
    </div>
    <div class="sp-logo"><img src="assets/fav.svg" alt="SiriPay"><i class="gl"></i></div>
    <span class="sp-coin c1">${coinIc(40)}</span><span class="sp-coin c2">${coinIc(26)}</span>
    ${[[52, 120, 0], [330, 330, .6], [96, 470, 1.1], [300, 470, .3], [200, 60, .9]].map(([x, y, d]) => `<i class="sp-star" style="left:${x}px;top:${y}px;animation-delay:${d}s"></i>`).join("")}
  </div>
  <div class="sp-foot">
    <img src="assets/wordmark-white.png" alt="SiriPay" class="sp-wm">
    <div class="sp-tag">Pay smart. Gift better. Save on everything.</div>
    <div class="sp-load"><i></i></div>
    <div class="sp-trust">FACE member · ISO 27001 · Secured by Razorpay</div>
  </div>`;
  return {html, dark: true, cls: "splash", mount: () => setTimeout(() => { if (stack[stack.length - 1]?.name === "splash") go(S.auth ? "home" : "welcome", {}, {replace: true}) }, 2900)};
};

/* ---------- permissions only in context: location on first Home visit ---------- */
(() => {
  const home = R.home;
  R.home = p => {
    const v = home(p), m = v.mount;
    v.mount = (el, pp) => {
      m && m(el, pp);
      if (S.perms.location == null) {
        let n = 0; const t = setInterval(() => {
          if (stack[stack.length - 1]?.el !== el || ++n > 20) return clearInterval(t);
          if ($("#app .scrim")) return;
          clearInterval(t); permDialog("location", ok => ok && toast("Location on", "Showing offers near Greater Noida", "pin"));
        }, 900);
      }
    };
    return v;
  };
})();

/* ---------- gift: create your own template ---------- */
const GC = {img: null, head: "", sub: "", font: 0, color: 0, stickers: []};
const GFONTS = [["Bold", "'Inter',sans-serif", 800], ["Script", "'Brush Script MT','Segoe Script',cursive", 400], ["Classic", "Georgia,'Times New Roman',serif", 700], ["Fun", "'Comic Sans MS','Chalkboard SE',cursive", 700]];
const GCOLS = ["#FFD66B", "#FFFFFF", "#FF8FB1", "#8EC5FF", "#C9B6FF"];
(() => {
  const tf = themesFor;
  themesFor = occ => GF.custom ? [GF.custom].concat(tf(occ)).slice(0, 4) : tf(occ);
  const ip = IMG.p; IMG.p = k => (k && (k.startsWith("data:") || k.includes("/"))) ? k : ip(k);
  const gc = R.giftcreate;
  R.giftcreate = p => {
    const v = gc(p), m = v.mount;
    v.mount = el => {
      m(el);
      const grid = $("#ths", el);
      grid.insertAdjacentHTML("afterbegin", `<button class="custom-tile" id="ctile" aria-label="Create your own">${ic("plus", 20, "#5B2BE0", 2.2)}<span>Your photo<br>&amp; text</span></button>`);
      grid.style.gridTemplateColumns = "repeat(5,1fr)";
      $("#ctile", el).onclick = () => photoPicker();
    };
    return v;
  };
})();
function photoPicker() {
  const ph = ["occ_birthday", "occ_holi", "occ_wedding", "occ_diwali", "occ_anniversary", "occ_baby", "occ_valentine", "occ_mothers", "occ_newjob"];
  sheet({title: "Add a photo", sub: "Pick a memory for the front of the card", body: `
    <div class="grid3">${[["camera", "Take photo", "cam"], ["image", "Gallery", "gal"], ["palette", "Just colours", "col"]].map(([i, t, k]) => `<button class="card pick-o" data-k="${k}">${ic(i, 24, "#5B2BE0")}<span>${t}</span></button>`).join("")}</div>
    <div class="cap" style="margin:18px 0 10px">Recent photos</div>
    <div class="grid3 photos">${ph.map(k => `<button class="ph-pick" data-p="${k}" style="background-image:url(${IMG.p(k)})"></button>`).join("")}</div>
    <div class="row xs t-faint" style="margin-top:14px;gap:6px">${ic("lock", 13, "#9A95AD")} Only the photo you pick is uploaded</div>
    <input type="file" accept="image/*" id="gpf" hidden>`, mount: sh => {
      const use = src => { GC.img = src; closeSheet(() => go("giftcustom")) };
      $$(".ph-pick", sh).forEach(b => b.onclick = () => { b.classList.add("on"); setTimeout(() => use(IMG.p(b.dataset.p)), 220) });
      const f = $("#gpf", sh);
      $$("[data-k]", sh).forEach(b => b.onclick = () => { if (b.dataset.k === "col") use(null); else f.click() });
      f.onchange = e => { const file = e.target.files[0]; if (!file) return; const rd = new FileReader(); rd.onload = () => use(rd.result); rd.readAsDataURL(file) };
    }});
}
R.giftcustom = () => {
  if (!GC.head) GC.head = `Happy ${GF.occ === "Thank you" ? "Thank you" : GF.occ}${GF.to ? ", " + GF.to : ""}!`.replace("Happy Thank you", "Thank you");
  if (!GC.sub) GC.sub = GF.msg || MSGS[GF.occ] || MSGS.Birthday;
  const html = `${sb()}${hdr("Design your card", {right: `<button class="lnk" id="rst">Reset</button>`})}
  <div class="scroll"><div class="pad">
    <div class="gcanvas tilt" id="cv"><div class="gcv-img" id="cvi"></div><div class="gcv-txt"><div class="gcv-h" id="cvh" contenteditable="false"></div><div class="gcv-s" id="cvs"></div><div class="gcv-f">- ${esc(S.user.name.split(" ")[0])}</div></div><div id="stk"></div><span class="gcv-badge">Gift inside</span></div>
    <div class="grid4 tools" id="tools">${[["image", "Photo"], ["text", "Text"], ["palette", "Colour"], ["smile", "Stickers"]].map(([i, t], k) => `<button class="tool ${k === 1 ? "on" : ""}" data-t="${k}">${ic(i, 22, "currentColor")}<span>${t}</span></button>`).join("")}</div>
    <div class="card p16" id="panel"></div>
  </div></div>
  <div class="cta"><button class="btn btn-p" id="sv">Save design &amp; attach gift</button></div>`;
  return {html, mount: el => {
    const cv = $("#cv", el), panel = $("#panel", el);
    const draw = () => {
      $("#cvi", el).style.backgroundImage = GC.img ? `url(${GC.img})` : `linear-gradient(135deg,${GCOLS[GC.color]}55,#5B2BE0)`;
      const h = $("#cvh", el); h.textContent = GC.head; h.style.fontFamily = GFONTS[GC.font][1]; h.style.fontWeight = GFONTS[GC.font][2]; h.style.color = GCOLS[GC.color];
      $("#cvs", el).textContent = GC.sub;
      $("#stk", el).innerHTML = GC.stickers.map((s, i) => `<span class="stk" data-i="${i}" style="left:${s.x}%;top:${s.y}%">${s.e}</span>`).join("");
      $$(".stk", el).forEach(dragSticker);
    };
    const dragSticker = n => {
      n.onpointerdown = e => { e.preventDefault(); n.setPointerCapture(e.pointerId); const r = cv.getBoundingClientRect();
        n.onpointermove = ev => { const s = GC.stickers[+n.dataset.i]; s.x = Math.max(2, Math.min(86, (ev.clientX - r.left) / r.width * 100 - 6)); s.y = Math.max(2, Math.min(86, (ev.clientY - r.top) / r.height * 100 - 6)); n.style.left = s.x + "%"; n.style.top = s.y + "%" };
        n.onpointerup = () => { n.onpointermove = null } };
    };
    const panels = [
      () => `<div class="cap" style="margin-bottom:10px">Photo</div><div class="btn-row"><button class="btn btn-w" id="chg">${ic("image", 18)} Change photo</button><button class="btn btn-w" id="rmv">Remove</button></div>`,
      () => `<label class="cap">Headline</label><div class="inp" style="margin:8px 0 14px"><input id="th" maxlength="40" value="${esc(GC.head)}"><span class="xs t-faint" id="thc">${GC.head.length}/40</span></div>
             <label class="cap">Message</label><div class="inp" style="margin:8px 0 14px"><input id="ts" maxlength="60" value="${esc(GC.sub)}"></div>
             <div class="row" style="gap:8px;flex-wrap:wrap"><span class="cap" style="margin-right:4px">Font</span>${GFONTS.map(([n], i) => `<button class="chip ${i === GC.font ? "on" : ""}" data-f="${i}" style="font-family:${GFONTS[i][1]}">${n}</button>`).join("")}</div>`,
      () => `<div class="cap" style="margin-bottom:12px">Text colour</div><div class="row" style="gap:12px">${GCOLS.map((c, i) => `<button class="sw ${i === GC.color ? "on" : ""}" data-c="${i}" style="background:${c}"></button>`).join("")}</div>`,
      () => `<div class="cap" style="margin-bottom:12px">Tap to add · drag on the card</div><div class="row" style="gap:10px;flex-wrap:wrap">${["🎂", "🎉", "✨", "💜", "🎁", "🥂", "🌸", "⭐"].map(e => `<button class="emo" data-e="${e}">${e}</button>`).join("")}</div>`,
    ];
    const show = k => {
      $$(".tool", el).forEach((b, i) => b.classList.toggle("on", i === k));
      panel.innerHTML = panels[k](); panel.animate([{opacity: 0, transform: "translateY(8px)"}, {opacity: 1, transform: "none"}], {duration: 260, easing: "ease-out"});
      if (k === 0) { $("#chg", panel).onclick = photoPicker; $("#rmv", panel).onclick = () => { GC.img = null; draw() } }
      if (k === 1) {
        $("#th", panel).oninput = e => { GC.head = e.target.value; $("#thc", panel).textContent = `${GC.head.length}/40`; draw() };
        $("#ts", panel).oninput = e => { GC.sub = e.target.value; draw() };
        $$("[data-f]", panel).forEach(b => b.onclick = () => { GC.font = +b.dataset.f; $$("[data-f]", panel).forEach(x => x.classList.toggle("on", x === b)); draw(); $("#cvh", el).animate([{transform: "scale(.9)"}, {transform: "scale(1)"}], {duration: 260}) });
      }
      if (k === 2) $$("[data-c]", panel).forEach(b => b.onclick = () => { GC.color = +b.dataset.c; $$("[data-c]", panel).forEach(x => x.classList.toggle("on", x === b)); draw() });
      if (k === 3) $$("[data-e]", panel).forEach(b => b.onclick = () => { if (GC.stickers.length >= 6) return toast("That's plenty", "Up to 6 stickers", "info"); GC.stickers.push({e: b.dataset.e, x: 15 + Math.random() * 60, y: 8 + Math.random() * 40}); draw(); const n = $$(".stk", el).pop(); n && n.animate([{transform: "scale(0) rotate(-30deg)"}, {transform: "scale(1.2)"}, {transform: "scale(1)"}], {duration: 420, easing: "cubic-bezier(.34,1.56,.64,1)"}) });
    };
    $$(".tool", el).forEach((b, i) => b.onclick = () => show(i));
    $("#rst", el).onclick = () => { Object.assign(GC, {head: "", sub: "", font: 0, color: 0, stickers: []}); go("giftcustom", {}, {replace: true, anim: "fade"}) };
    $("#sv", el).onclick = async () => {
      const b = $("#sv", el); await verifyMorph(b, "Design saved", 700);
      // render the design into an image so every later screen shows it
      const c = document.createElement("canvas"); c.width = 600; c.height = 760; const x = c.getContext("2d");
      const paint = img => {
        if (img) { const s = Math.max(600 / img.width, 520 / img.height); x.drawImage(img, (600 - img.width * s) / 2, (520 - img.height * s) / 2, img.width * s, img.height * s) }
        else { const g = x.createLinearGradient(0, 0, 600, 520); g.addColorStop(0, GCOLS[GC.color]); g.addColorStop(1, "#5B2BE0"); x.fillStyle = g; x.fillRect(0, 0, 600, 520) }
        x.fillStyle = "#2A1471"; x.fillRect(0, 500, 600, 260);
        x.textAlign = "center"; x.fillStyle = GCOLS[GC.color]; x.font = `${GFONTS[GC.font][2]} 42px ${GFONTS[GC.font][1]}`; x.fillText(GC.head, 300, 590, 560);
        x.fillStyle = "#EDE8FF"; x.font = "500 24px Inter,sans-serif"; x.fillText(GC.sub, 300, 640, 560);
        x.font = "40px serif"; GC.stickers.forEach(s => x.fillText(s.e, s.x / 100 * 600 + 20, s.y / 100 * 760 + 40));
        GF.custom = c.toDataURL("image/jpeg", .85); GF.theme = 0; GF.msg = GC.sub; save();
        go("giftadd", {}, {replace: true});
      };
      if (GC.img) { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => paint(im); im.onerror = () => paint(null); im.src = GC.img } else paint(null);
    };
    show(1); draw();
  }};
};

/* ---------- flights: choose seat ---------- */
R.seats = p => {
  const taken = new Set(["10B", "11E", "12A", "13F", "14C", "15D", "16B", "17E", "18A", "19C"]);
  const html = `${sb()}${hdr("Choose seat", {sub: "IndiGo 6E 512 · DEL → GOI"})}
  <div class="pad"><div class="row xs t-muted" style="gap:16px;margin-bottom:6px"><span class="row" style="gap:6px"><i class="seat-k"></i>Free</span><span class="row" style="gap:6px"><i class="seat-k paid"></i>₹199</span><span class="row" style="gap:6px"><i class="seat-k tk"></i>Taken</span></div></div>
  <div class="scroll"><div class="plane"><div class="nose">Front</div>
    ${Array.from({length: 10}, (_, r) => `<div class="srow">${["A", "B", "C"].map(c => seatBtn(r + 10, c, taken)).join("")}<span class="rn">${r + 10}</span>${["D", "E", "F"].map(c => seatBtn(r + 10, c, taken)).join("")}</div>`).join("")}
  </div></div>
  <div class="cta solid"><div class="row"><div style="flex:1"><div class="small t-muted" id="sl">Pick a seat</div><div style="font-size:20px;font-weight:700" id="sp">-</div></div><button class="btn btn-p dis" style="width:auto;padding:0 26px" id="sc">Confirm seat</button></div></div>`;
  return {html, mount: el => {
    let pick = null;
    $$(".seat:not(.tk)", el).forEach(b => b.onclick = () => {
      $$(".seat", el).forEach(x => x.classList.remove("on")); b.classList.add("on"); pick = b.dataset.s;
      b.animate([{transform: "scale(.8)"}, {transform: "scale(1.15)"}, {transform: "scale(1)"}], {duration: 360});
      const paid = +b.dataset.r < 12; $("#sl", el).textContent = `Seat ${pick} · ${/[AF]/.test(pick) ? "window" : /[CD]/.test(pick) ? "aisle" : "middle"}`;
      $("#sp", el).textContent = paid ? "₹199" : "Free"; $("#sc", el).classList.remove("dis");
    });
    $("#sc", el).onclick = () => { if (!pick) return; back(); setTimeout(() => p.onPick && p.onPick(pick), 380) };
  }};
};
const seatBtn = (r, c, taken) => { const id = r + c; return `<button class="seat ${taken.has(id) ? "tk" : ""} ${r < 12 ? "paid" : ""}" data-s="${id}" data-r="${r}" aria-label="Seat ${id}">${taken.has(id) ? "" : c}</button>` };
(() => {
  const fr = R.flightreview;
  R.flightreview = p => {
    const v = fr(p), m = v.mount;
    v.mount = el => {
      m(el);
      const row = $('[data-a="seat"]', el); if (!row) return;
      row.addEventListener("click", e => {
        if (row._ok) { row._ok = false; return }
        if (row.classList.contains("on")) return;
        e.stopImmediatePropagation();
        go("seats", {onPick: s => { row._ok = true; row.click(); $(".tt", row).textContent = `Seat ${s}`; toast(`Seat ${s} selected`, "Added to your booking", "seat") }});
      }, true);
    };
    return v;
  };
})();

/* ---------- hotels: review the stay before paying ---------- */
(() => {
  const ho = R.hotel;
  R.hotel = p => {
    const v = ho(p), m = v.mount;
    v.mount = (el, pp) => {
      m(el, pp);
      const hb = $("#hb", el); if (!hb) return; const run = hb.onclick;
      hb.onclick = () => go("hotelreview", {id: pp.id || p.id, run, total: $("#ht", el)?.textContent});
    };
    return v;
  };
})();
R.hotelreview = p => {
  const h = HOTELS.find(x => x.id === p.id) || HOTELS[0];
  const html = `${sb()}${hdr("Review stay")}
  <div class="scroll"><div class="pad">
    <div class="card p16 row rv" style="gap:14px"><div class="ph" style="width:84px;height:84px;border-radius:14px;background-image:url(${IMG.p(h.ph)});flex:none"></div><div><div class="b">${h.n}</div><div class="xs t-muted" style="margin-top:2px">${h.city} · ★ ${h.r}</div><div class="small b" style="margin-top:8px">Fri, 26 Dec → Sun, 28 Dec</div><div class="xs t-muted">2 nights · 2 adults · 1 room</div></div></div>
    <div class="sec-h"><span class="h3" style="font-size:15px">Guest details</span><span class="xs t-p b">Saved</span></div>
    <div class="field"><label>Full name (as on ID)</label><div class="inp">${ic("person", 19, "#6E6982")}<input value="${esc(S.user.name)}"></div></div>
    <div class="field"><label>Mobile</label><div class="inp"><span class="b">+91</span><input value="${esc(S.user.phone || "9876543210")}" inputmode="numeric"></div></div>
    <div class="field"><label>Email</label><div class="inp">${ic("mail", 19, "#6E6982")}<input value="${esc(S.user.email || "")}"></div></div>
    <div class="card p16 small" style="margin-top:6px"><div class="kv"><span>Room · 2 nights</span><b>${inr(h.p * 2)}</b></div><div class="kv"><span>Taxes &amp; fees</span><b>${inr(Math.round(h.p * 2 * .12))}</b></div><div class="kv"><span>Free cancellation</span><b>till 24 Dec</b></div></div>
    <div class="row xs t-muted" style="gap:6px;margin-top:12px">${ic("shield", 14, "#5B2BE0")} Pay now · full refund if you cancel by 24 Dec</div>
  </div></div>
  <div class="cta solid"><div class="row"><div style="flex:1"><div style="font-size:20px;font-weight:700" data-count="${Math.round(h.p * 2 * 1.12)}" data-fmt="inr">${inr(Math.round(h.p * 2 * 1.12))}</div><div class="xs t-muted">for 2 nights</div></div><button class="btn btn-p" style="width:auto;padding:0 24px" id="go">Continue to pay</button></div></div>`;
  return {html, mount: el => { $("#go", el).onclick = () => { back(); setTimeout(() => p.run && p.run(), 380) } }};
};

/* ---------- bus: pick seats ---------- */
(() => {
  const bt = bookTransport;
  bookTransport = (m, i) => m === "bus" ? go("busseats", {i, run: () => bt(m, i)}) : bt(m, i);
  const bh = bookHoliday;
  bookHoliday = id => go("holiday", {id, run: () => bh(id)});
})();
R.busseats = p => {
  const x = BUSES[p.i] || BUSES[0], booked = new Set([1, 6, 7, 11, 16, 21]);
  const html = `${sb()}${hdr("Select seats", {sub: `${x.al} · Delhi → Jaipur · 26 Dec`})}
  <div class="pad"><div class="row xs t-muted" style="gap:16px"><span class="row" style="gap:6px"><i class="seat-k"></i>Available</span><span class="row" style="gap:6px"><i class="seat-k sel"></i>Selected</span><span class="row" style="gap:6px"><i class="seat-k tk"></i>Booked</span></div></div>
  <div class="scroll"><div class="deck"><div class="between xs t-muted" style="margin-bottom:12px"><span>Lower deck · Sleeper</span>${ic("car", 18, "#9A95AD")}</div>
    <div class="bgrid">${Array.from({length: 21}, (_, k) => `<button class="berth ${booked.has(k + 1) ? "tk" : ""}" data-b="L${k + 1}" style="grid-column:${k % 3 === 0 ? 1 : k % 3 + 2}">${booked.has(k + 1) ? "" : "L" + (k + 1)}</button>`).join("")}</div>
  </div></div>
  <div class="cta solid"><div class="small t-muted" id="bl" style="margin-bottom:6px">Pick up to 6 seats</div><div class="row"><div style="flex:1;font-size:20px;font-weight:700" id="bt">₹0</div><button class="btn btn-p dis" style="width:auto;padding:0 28px" id="bc">Continue</button></div></div>`;
  return {html, mount: el => {
    const sel = new Set();
    const draw = () => { $("#bl", el).textContent = sel.size ? `Seats ${[...sel].join(", ")} · Boarding: Kashmere Gate` : "Pick up to 6 seats"; $("#bt", el).textContent = inr(sel.size * x.p); $("#bc", el).classList.toggle("dis", !sel.size) };
    $$(".berth:not(.tk)", el).forEach(b => b.onclick = () => { const k = b.dataset.b; if (sel.has(k)) sel.delete(k); else if (sel.size < 6) sel.add(k); b.classList.toggle("on", sel.has(k)); b.animate([{transform: "scale(.85)"}, {transform: "scale(1.08)"}, {transform: "scale(1)"}], {duration: 300}); draw() });
    $("#bc", el).onclick = () => { back(); setTimeout(() => p.run && p.run(), 380) };
  }};
};
R.holiday = p => {
  const h = HOLIDAYS.find(x => x.id === p.id) || HOLIDAYS[0];
  const inc = [["plane", "Return flights from Delhi"], ["hotel", "Stay with breakfast"], ["car", "Airport transfers"], ["sparkle", "Guided sightseeing"]];
  const days = h.s.match(/(\d)N/) ? +h.s.match(/(\d)N/)[1] + 1 : 5;
  const html = `<div class="hero-ph" style="background-image:url(${IMG.p(h.ph)})"><div class="shade"></div>${sb(true)}<div class="hdr"><button class="ibtn glass" onclick="back()">${ic("chevL", 20, "#fff")}</button><span class="spacer"></span></div><div class="hero-t"><div class="h2" style="color:#fff">${h.n}</div><div class="small" style="color:#EDE8FF">${h.s}</div></div></div>
  <div class="scroll"><div class="pad">
    <div class="sec-h"><span class="h3" style="font-size:15px">What's included</span></div>
    <div class="card list">${inc.map(([i, t]) => `<div class="li" style="cursor:default"><span class="ico-box">${ic(i, 19)}</span><div class="grow"><div class="tt">${t}</div></div></div>`).join("")}</div>
    <div class="sec-h"><span class="h3" style="font-size:15px">Day by day</span></div>
    <div class="timeline">${Array.from({length: days}, (_, d) => `<div class="tl"><i></i><b>Day ${d + 1}</b><span>${["Arrive and settle in", "Local sightseeing", "Free day to explore", "Experiences and dinner", "Leisure morning", "Check-out and fly back"][Math.min(d, 5) === days - 1 ? 5 : Math.min(d, 4)]}</span></div>`).join("")}</div>
  </div></div>
  <div class="cta solid"><div class="row"><div style="flex:1"><div style="font-size:20px;font-weight:700">${inr(h.p)}</div><div class="xs t-muted">per person</div></div><button class="btn btn-p" style="width:auto;padding:0 24px" id="go">Book package</button></div></div>`;
  return {html, mount: el => { $("#go", el).onclick = () => { back(); setTimeout(() => p.run && p.run(), 380) } }};
};

/* ---------- gold: SIP is coming soon ---------- */
sipSheet = () => sheet({title: "Daily SIP", sub: "Auto-invest in gold or silver", body: `<div style="text-align:center;padding:10px 0 4px"><div class="soon-orb">${ic("clock", 30, "#94600A", 1.8)}</div><div class="h3" style="margin-top:16px">Coming soon</div><div class="small t-muted" style="margin-top:6px">Daily gold and silver SIPs are on the way.<br>We'll let you know the moment they go live.</div></div><button class="btn btn-gold" style="margin-top:18px" onclick="closeSheet(()=>toast('We will notify you','When daily SIP goes live','bell'))">Notify me</button>`});

/* ---------- SiriPay AI: history + live order update ---------- */
aiHistory = () => go("aihistory");
R.aihistory = () => {
  const items = S.chat.filter(m => m.k === "me").slice(-8).reverse();
  const groups = items.length ? [["Recent", items.map(m => [m.t, "Tap to continue", null])]] : [];
  groups.push(["Earlier", [["Goa trip plan · flights + hotel", "₹21,124 planned", null], ["Recharge Jio ₹299", "Paid · reminder set", null], ["Cab to the airport", "Uber Go · ₹612", "uber"]]]);
  const html = `${sb()}${hdr("Chat history", {sub: "Kept for 90 days"})}
  <div class="pad"><div class="search">${ic("search", 18, "#9A95AD")}<input placeholder="Search your chats"></div></div>
  <div class="scroll"><div class="pad">${groups.map(([g, rows]) => `<div class="cap" style="margin:16px 0 10px">${g}</div><div class="card list">${rows.map(([t, s, app]) => `<div class="li" onclick="back()">${app ? appLogo(app, 36) : `<span class="ico-box">${ic("chat", 18)}</span>`}<div class="grow"><div class="tt">${esc(t)}</div><div class="st">${s}</div></div>${ic("chevR", 16, "#B5B0C5")}</div>`).join("")}</div>`).join("")}
    <button class="btn" style="color:#E5484D;margin-top:18px" onclick="S.chat=[];save();markDirty();back();toast('Chats cleared','','trash')">Clear all chats</button>
  </div></div>`;
  return {html};
};
(() => {
  if (typeof aiPlace !== "function") return;
  const ap = aiPlace;
  aiPlace = async i => {
    await ap(i);
    const c = S.chat[i]?.card; if (!c) return;
    const a = AIAPPS[c.app];
    setTimeout(() => {
      if (stack[stack.length - 1]?.name !== "ai") return;
      aiPush({k: "ai", src: c.app, srcT: `${a.n} · live update`, t: `Your ${a.n} order is on the way. Arriving in about 4 mins.<div class="trk"><i class="d"></i><i class="d"></i><i class="d now"></i><i></i></div><div class="trk-l"><span>Placed</span><span>Packed</span><span><b>On the way</b></span><span>Delivered</span></div>`});
    }, 4200);
  };
})();

/* ---------- profile, done properly ---------- */
R.profile = () => {
  const cards = (S.cards || []).filter(c => c.status === "Active");
  const grp = (title, rows) => `<div class="cap" style="margin:22px 0 10px">${title}</div><div class="card list">${rows.map(([i, t, s, right, onc, danger]) => `<div class="li" onclick="${onc}"><span class="ico-box ${danger ? "red" : ""}">${ic(i, 19, danger ? "#E5484D" : "#5B2BE0")}</span><div class="grow"><div class="tt" ${danger ? 'style="color:#E5484D"' : ""}>${t}</div>${s ? `<div class="st">${s}</div>` : ""}</div>${right ? `<span class="small b t-p">${right}</span>` : ""}${ic("chevR", 16, "#B5B0C5")}</div>`).join("")}</div>`;
  const html = `${sb()}<div class="hdr left"><h2 style="font-size:26px">Profile</h2><button class="ibtn" onclick="go('notifs')">${ic("bell", 19)}${S.notifs.some(n => n.unread) ? `<span class="dot"></span>` : ""}</button></div>
  <div class="scroll"><div class="pad">
    <div class="pcard tilt rv">
      <div class="row" style="gap:14px">${avatarHtml(58)}<div style="flex:1;min-width:0"><div class="h3" style="color:#fff">${esc(S.user.name)}</div><div class="small" style="color:#CBBFF2">${fmtPhone(S.user.phone || "9876543210")}</div><span class="kyc">${ic("shield", 13, "#FFD66B", 2)} ${S.kyc ? "KYC verified" : "Complete KYC"}</span></div><button class="pedit" onclick="go('details')">Edit</button></div>
      <div class="pstats"><div><b data-count="${S.coins}">${S.coins.toLocaleString("en-IN")}</b><span>SiriPay Coins</span></div><div><b data-count="1286" data-fmt="inr">₹1,286</b><span>Saved so far</span></div><div><b data-count="${cards.length || 4}">${cards.length || 4}</b><span>Gift cards</span></div></div>
    </div>
    <div class="grid4 qk">${[["gift", "My gift cards", "go('mycards')"], ["receipt", "Orders", "tab('orders')"], ["plane", "Bookings", "go('bookings')"], ["coin", "Coins history", "go('history')"]].map(([i, t, o], k) => `<button class="qtile rv" style="animation-delay:${.08 + k * .05}s" onclick="${o}"><span>${ic(i, 19, "#5B2BE0")}</span>${t}</button>`).join("")}</div>
    <button class="refer rv" onclick="go('refer')">${ic("gift", 22, "#94600A")}<div style="flex:1;text-align:left"><b>Refer friends, earn up to ₹500</b><span>They get 2% extra off on their first gift card</span></div>${ic("chevR", 16, "#94600A")}</button>
    ${grp("Account", [["person", "Profile details", "Name, email, date of birth", "", "go('details')"], ["shield", "KYC", S.kyc ? "PAN verified" : "Unlocks gold above ₹2 lakh", S.kyc ? "Verified" : "Complete", "go('kyc')"], ["card", "Saved payment methods", "UPI IDs and cards on Razorpay", "", "go('paymethods')"], ["link", "Apps &amp; connections", Object.keys(S.apps || {}).filter(k => S.apps[k]).map(k => AIAPPS[k]?.n).filter(Boolean).slice(0, 3).join(", ") || "Connect your apps", Object.values(S.apps || {}).filter(Boolean).length || "", "go('aiapps')"]])}
    ${grp("Preferences", [["bell", "Notifications", "Offers, bills and reminders", "", "go('settings')"], ["globe", "Language", S.lang || "English", (S.lang || "English").slice(0, 2).toUpperCase(), "go('language')"], ["lock", "Security", "App lock, PIN and devices", "", "go('security')"]])}
    ${grp("Help &amp; about", [["chat", "Help &amp; support", "24x7 chat · avg reply 2 mins", "", "go('help')"], ["doc", "Privacy &amp; your data", "Download or delete your data", "", "go('privacy')"], ["info", "About &amp; legal", "Terms, privacy, grievance officer", "", "go('about')"], ["star", "Rate SiriPay", "Tell us how we're doing", "", "rateSheet()"]])}
    <button class="btn btn-w logout" style="margin-top:22px" onclick="logoutSheet()">${ic("logout", 18, "#E5484D")} Log out</button>
    <div class="xs t-faint" style="text-align:center;margin:16px 0 8px">SiriPay by Budgetree · v1.0 · FACE member · ISO 27001</div>
  </div></div>`;
  return {html, nav: "profile"};
};
function logoutSheet() {
  sheet({body: `<div style="text-align:center;padding:6px 0"><div class="soon-orb red">${ic("logout", 28, "#E5484D", 1.9)}</div><div class="h3" style="margin-top:14px">Log out of SiriPay?</div><div class="small t-muted" style="margin-top:6px">Your gift cards, coins and orders stay safe.<br>Log in again with your mobile number.</div></div>
    <button class="btn" style="background:#E5484D;color:#fff;margin-top:18px" id="lo">Log out</button><button class="btn" style="margin-top:6px" onclick="closeSheet()">Cancel</button>`, mount: sh => $("#lo", sh).onclick = () => { S.auth = false; save(); closeSheet(() => go("welcome", {}, {reset: true, anim: "fade"})) }});
}
function rateSheet() {
  sheet({title: "Enjoying SiriPay?", sub: "Your rating helps us get better", body: `<div class="stars" id="st">${[1, 2, 3, 4, 5].map(i => `<button data-s="${i}">${ic("star", 34, "#E2DCF5", 1.6)}</button>`).join("")}</div><button class="btn btn-p dis" id="rs" style="margin-top:18px">Submit</button>`, mount: sh => {
    let v = 0; $$("[data-s]", sh).forEach(b => b.onclick = () => { v = +b.dataset.s; $$("[data-s]", sh).forEach((x, i) => { x.innerHTML = ic("star", 34, i < v ? "#F5B400" : "#E2DCF5", 1.6); if (i < v) x.animate([{transform: "scale(.6)"}, {transform: "scale(1.2)"}, {transform: "scale(1)"}], {duration: 320, delay: i * 50}) }); $("#rs", sh).classList.remove("dis") });
    $("#rs", sh).onclick = () => closeSheet(() => { toast("Thanks for rating us", `${v} star${v > 1 ? "s" : ""}`, "star"); v === 5 && confetti(40) });
  }});
}
R.paymethods = () => {
  S.upis = S.upis || [["anshulmalik@okhdfcbank", "GPay", true], ["9876543210@ybl", "PhonePe", false]];
  const html = `${sb()}${hdr("Saved payment methods", {sub: "Stored securely by Razorpay"})}
  <div class="scroll"><div class="pad">
    <div class="cap" style="margin:6px 0 10px">UPI IDs</div>
    <div class="card list" id="ul">${S.upis.map(([id, app, def], i) => `<div class="li" style="cursor:default"><span class="ico-box"><b style="font-size:10px;color:#5B2BE0">UPI</b></span><div class="grow"><div class="tt">${id}</div><div class="st">${app}${def ? " · default" : ""}</div></div>${def ? `<span class="pill">Default</span>` : `<button class="ibtn" style="width:34px;height:34px;box-shadow:none" onclick="S.upis.splice(${i},1);save();refresh();toast('UPI ID removed','','trash')">${ic("trash", 16, "#9A95AD")}</button>`}</div>`).join("")}</div>
    <div class="cap" style="margin:20px 0 10px">Cards</div>
    <div class="card list"><div class="li" style="cursor:default"><span class="visa">VISA</span><div class="grow"><div class="tt">HDFC Bank •••• 4417</div><div class="st">Credit card · tokenised · exp 08/29</div></div>${ic("trash", 16, "#9A95AD")}</div></div>
    <button class="addm" onclick="addUpiSheet()">${ic("plus", 18, "#5B2BE0", 2.2)} Add UPI ID or card</button>
    <div class="note">${ic("shield", 20, "#5B2BE0")}<div><b>Cards are tokenised as per RBI rules.</b><span>SiriPay never stores your card number or CVV.</span></div></div>
  </div></div>`;
  return {html};
};
function addUpiSheet() {
  sheet({title: "Add UPI ID", sub: "We'll verify it with your bank", body: `<div class="inp">${ic("send", 18, "#6E6982")}<input id="nu" placeholder="name@okhdfcbank"></div><button class="btn btn-p dis" style="margin-top:16px" id="vu">Verify</button>`, mount: sh => {
    const i = $("#nu", sh), b = $("#vu", sh); i.oninput = () => b.classList.toggle("dis", !/^[\w.-]+@[a-z]+$/i.test(i.value)); setTimeout(() => i.focus(), 300);
    b.onclick = async () => { await verifyMorph(b, `Verified · ${S.user.name.toUpperCase()}`, 1000); S.upis.push([i.value, "UPI", false]); save(); closeSheet(() => { refresh(); toast("UPI ID added", i.value, "check") }) };
  }});
}
R.language = () => {
  const L = [["English", "English"], ["Hindi", "हिन्दी"], ["Hinglish", "Hinglish"], ["Marathi", "मराठी"], ["Tamil", "தமிழ்"], ["Telugu", "తెలుగు"], ["Bengali", "বাংলা"], ["Kannada", "ಕನ್ನಡ"]];
  const cur = S.lang || "English";
  const html = `${sb()}${hdr("Language")}<div class="scroll"><div class="pad"><div class="card list">${L.map(([a, b]) => `<label class="li"><div class="grow"><div class="tt">${a}</div></div><span class="small t-muted">${b}</span><input type="radio" name="lg" value="${a}" ${a === cur ? "checked" : ""} class="radio"></label>`).join("")}</div></div></div>
  <div class="cta"><button class="btn btn-p" id="sv">Save</button></div>`;
  return {html, mount: el => $("#sv", el).onclick = async () => { const v = $("input[name=lg]:checked", el).value; await verifyMorph($("#sv", el), "Saved", 500); S.lang = v; save(); markDirty(); back(); toast("Language updated", v, "globe") }};
};
R.security = () => {
  S.devs = S.devs || [["device", "Pixel 8 · Android 15", "Noida · active now", true], ["device", "iPhone 13", "Delhi · last used 3 days ago"], ["laptop", "Chrome on Windows", "siripay.co · 12 Dec"]];
  const html = `${sb()}${hdr("Security")}<div class="scroll"><div class="pad">
    <div class="cap" style="margin:6px 0 10px">App lock</div>
    <div class="card list"><div class="li" style="cursor:default"><span class="ico-box">${ic("fingerprint", 19)}</span><div class="grow"><div class="tt">App lock</div><div class="st">Fingerprint or face to open</div></div>${toggle(S.applock !== false, "S.applock=!(S.applock!==false);save();refresh()")}</div>
      <div class="li" onclick="pinSheet()"><span class="ico-box">${ic("key", 19)}</span><div class="grow"><div class="tt">Change PIN</div><div class="st">4-digit SiriPay PIN</div></div>${ic("chevR", 16, "#B5B0C5")}</div></div>
    <div class="cap" style="margin:22px 0 10px">Logged-in devices</div>
    <div class="card list">${S.devs.map(([i, t, s, me], k) => `<div class="li" style="cursor:default"><span class="ico-box">${ic(i, 19)}</span><div class="grow"><div class="tt">${t}</div><div class="st">${s}</div></div>${me ? `<span class="pill">This device</span>` : `<button class="lnk red" onclick="S.devs.splice(${k},1);save();refresh();toast('Logged out','${t}','logout')">Log out</button>`}</div>`).join("")}</div>
    ${S.devs.length > 1 ? `<button class="btn btn-w" style="color:#E5484D;margin-top:18px" onclick="S.devs=S.devs.slice(0,1);save();refresh();toast('Logged out of other devices','','logout')">Log out of all other devices</button>` : ""}
  </div></div>`;
  return {html};
};
function pinSheet() {
  sheet({title: "Set a new PIN", sub: "You'll use it when app lock is on", body: `<div style="display:flex;justify-content:center"><div class="otp pin" id="pw">${[0, 1, 2, 3].map(() => `<div class="box"></div>`).join("")}<input id="pi" inputmode="numeric" maxlength="4"></div></div><div class="xs t-muted" style="text-align:center;margin-top:12px" id="pm">Enter 4 digits</div>`, mount: sh => {
    const i = $("#pi", sh), w = $("#pw", sh); setTimeout(() => i.focus(), 300); w.onclick = () => i.focus();
    i.oninput = async () => { i.value = i.value.replace(/\D/g, "").slice(0, 4); otpPaint(w, i, false); if (i.value.length === 4) { i.blur(); await otpMerge(w); await wait(700); await otpDone(w, true); closeSheet(() => toast("PIN updated", "Use it to unlock SiriPay", "key")) } };
  }});
}
R.privacy = () => {
  const html = `${sb()}${hdr("Privacy &amp; your data")}<div class="scroll"><div class="pad">
    <div class="note big">${ic("shield", 24, "#5B2BE0")}<div><b>Your data, your control</b><span>We follow the DPDP Act, 2023 and never sell your data to anyone.</span></div></div>
    <div class="cap" style="margin:22px 0 10px">Your consents</div>
    <div class="card list">
      <div class="li" onclick="go('aiapps')"><span class="ico-box">${ic("link", 19)}</span><div class="grow"><div class="tt">Connected apps</div><div class="st">Review what SiriPay AI can access</div></div>${ic("chevR", 16, "#B5B0C5")}</div>
      <div class="li" style="cursor:default"><span class="ico-box">${ic("bell", 19)}</span><div class="grow"><div class="tt">Marketing messages</div><div class="st">WhatsApp, SMS and email</div></div>${toggle(S.mkt !== false, "S.mkt=!(S.mkt!==false);save();refresh()")}</div>
      <div class="li" style="cursor:default"><span class="ico-box">${ic("person", 19)}</span><div class="grow"><div class="tt">Personalised offers</div><div class="st">Based on your orders</div></div>${toggle(S.pers !== false, "S.pers=!(S.pers!==false);save();refresh()")}</div>
    </div>
    <div class="cap" style="margin:22px 0 10px">Your data</div>
    <div class="card list">
      <div class="li" onclick="dlData(this)"><span class="ico-box">${ic("download", 19)}</span><div class="grow"><div class="tt">Download my data</div><div class="st">A copy by email in 48 hrs</div></div>${ic("chevR", 16, "#B5B0C5")}</div>
      <div class="li" onclick="go('delacct')"><span class="ico-box red">${ic("trash", 19, "#E5484D")}</span><div class="grow"><div class="tt" style="color:#E5484D">Delete my account</div><div class="st">Permanently remove your data</div></div>${ic("chevR", 16, "#B5B0C5")}</div>
    </div>
    <div class="xs t-faint" style="text-align:center;margin-top:18px">Grievance officer: grievance@siripay.co</div>
  </div></div>`;
  return {html};
};
function dlData() { toast("Request received", `We'll email ${S.user.email || "you"} within 48 hrs`, "download") }
R.delacct = () => {
  const cards = (S.cards || []).filter(c => c.status === "Active");
  const rows = [[`${cards.length || 4} gift cards`, "Use them or note the card numbers"], [`${S.coins.toLocaleString("en-IN")} SiriPay Coins`, "Coins are removed with the account"], [`${(S.gold || 0).toFixed(3)} g gold in locker`, "Sell it first - money goes to your bank"], ["Upcoming bookings", "Bookings stay valid with the partner"]];
  const html = `${sb()}${hdr("Delete account")}<div class="scroll"><div class="pad" style="text-align:center">
    <div class="soon-orb red" style="margin-top:10px">${ic("trash", 30, "#E5484D", 1.8)}</div>
    <div class="h3" style="margin-top:16px">Delete your SiriPay account?</div><div class="small t-muted" style="margin-top:6px">This can't be undone. Before you go:</div>
    <div class="card list" style="text-align:left;margin-top:16px">${rows.map(([a, b]) => `<div class="li" style="cursor:default">${ic("info", 18, "#E5484D")}<div class="grow"><div class="tt">${a}</div><div class="st">${b}</div></div></div>`).join("")}</div>
    <div class="field" style="text-align:left;margin-top:16px"><label>Reason (optional)</label><div class="inp"><select id="rsn" style="flex:1;border:0;background:none;font-size:15px;outline:0"><option>I don't use it anymore</option><option>I have another account</option><option>Privacy concerns</option><option>Something else</option></select></div></div>
  </div></div>
  <div class="cta"><button class="btn" style="background:#E5484D;color:#fff" id="del">Verify with OTP &amp; delete</button><button class="btn" style="margin-top:6px" onclick="back()">Keep my account</button></div>`;
  return {html, mount: el => $("#del", el).onclick = () => sheet({title: "Confirm with OTP", sub: `Sent to ${fmtPhone(S.user.phone || "9876543210")}`, body: `<div style="display:flex;justify-content:center"><div class="otp" id="dw">${[0, 1, 2].map(() => `<div class="box"></div>`).join("")}<span class="dash"></span>${[0, 1, 2].map(() => `<div class="box"></div>`).join("")}<input id="di" inputmode="numeric" maxlength="6"></div></div><div class="xs t-muted" style="text-align:center;margin-top:12px">Type any 6 digits</div>`, mount: sh => {
    const i = $("#di", sh), w = $("#dw", sh); setTimeout(() => i.focus(), 300); w.onclick = () => i.focus();
    i.oninput = async () => { i.value = i.value.replace(/\D/g, "").slice(0, 6); otpPaint(w, i, false); if (i.value.length === 6) { i.blur(); await otpMerge(w); await wait(800); await otpDone(w, true); closeSheet(() => { App.resetDemo(); setTimeout(() => toast("Account deleted", "Sorry to see you go", "check"), 600) }) } };
  }})};
};
R.kyc = () => {
  const html = `${sb()}${hdr("Complete KYC", {sub: "Takes about 2 minutes"})}<div class="scroll"><div class="pad">
    <div class="note">${ic("shield", 20, "#5B2BE0")}<div><b>Unlocks gold above ₹2 lakh</b><span>and faster refunds to your bank</span></div></div>
    <div class="field" style="margin-top:18px"><label>PAN number</label><div class="inp">${ic("card", 19, "#6E6982")}<input id="pan" placeholder="ABCDE1234F" maxlength="10" style="text-transform:uppercase"></div></div>
    <div class="field"><label>Name as on PAN</label><div class="inp">${ic("person", 19, "#6E6982")}<input value="${esc(S.user.name.toUpperCase())}"></div></div>
    <div class="field"><label>Date of birth</label><div class="inp">${ic("calendar", 19, "#6E6982")}<input placeholder="DD / MM / YYYY" inputmode="numeric"></div></div>
    <div class="xs t-faint" style="text-align:center;margin:12px 0">or</div>
    <button class="card li" style="width:100%" onclick="toast('DigiLocker','Opens DigiLocker to share your PAN','link')"><span class="ico-box" style="background:#1E6FD9;color:#fff"><b style="font-size:11px">DL</b></span><div class="grow" style="text-align:left"><div class="tt">Fetch from DigiLocker</div><div class="st">Instant · no documents to upload</div></div>${ic("chevR", 16, "#B5B0C5")}</button>
  </div></div>
  <div class="cta"><button class="btn btn-p dis" id="kv">Verify PAN</button><div class="xs t-faint" style="text-align:center;margin-top:8px">Your data is encrypted and shared only with regulators</div></div>`;
  return {html, mount: el => {
    const p = $("#pan", el), b = $("#kv", el); p.oninput = () => { p.value = p.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); b.classList.toggle("dis", !/^[A-Z]{5}\d{4}[A-Z]$/.test(p.value)) };
    b.onclick = async () => { await verifyMorph(b, "PAN verified", 1300); S.kyc = true; save(); markDirty(); confetti(40); await wait(300); back() };
  }};
};
