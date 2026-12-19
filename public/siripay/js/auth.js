/* Splash, welcome, sign up, log in, OTP, permissions */
R.splash = () => {
  const orb = [["plane", -112, -150, 64, "#fff"], ["hotel", 118, -120, 58], ["phone", -138, 20, 54], ["bolt", 128, 40, 54], ["gift", -96, 168, 60], ["palm", 92, 176, 58], ["coin", 0, -228, 46]];
  const html = `<div style="position:absolute;inset:0;background:radial-gradient(120% 70% at 50% 30%,#5B2BE0 0,#2A1471 50%,#120A2E 100%)"></div>
  ${sb(true)}
  <div style="position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center">
    ${[220, 300, 380].map((s, i) => `<div style="position:absolute;width:${s}px;height:${s}px;border-radius:50%;border:1px solid rgba(255,255,255,${.14 - i * .03});animation:fadeIn 1s ${i * .15}s both"></div>`).join("")}
    ${orb.map(([n, x, y, s], i) => `<div class="float" style="position:absolute;left:calc(50% + ${x}px - ${s / 2}px);top:calc(50% + ${y}px - ${s / 2}px);animation-delay:${i * .4}s"><div style="width:${s}px;height:${s}px;border-radius:50%;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(8px);display:grid;place-items:center;animation:tickIn .6s ${.3 + i * .08}s var(--spring) both">${ic(n, s * .44, "#fff", 1.6)}</div></div>`).join("")}
    <div style="width:104px;height:104px;border-radius:30px;background:#fff;display:grid;place-items:center;box-shadow:0 20px 50px rgba(0,0,0,.35);animation:tickIn .7s .1s var(--spring) both"><img src="assets/fav.svg" width="64" height="64" alt=""></div>
    <img src="assets/wordmark-white.png" alt="SiriPay" style="position:absolute;bottom:120px;height:34px;animation:rv .7s .6s both">
    <div style="position:absolute;bottom:92px;color:#CBBFF2;font-size:13px;animation:rv .7s .8s both">Recharge · Bills · Gift cards · Travel · Gold</div>
  </div>`;
  return {html, dark: true, mount: () => setTimeout(() => { if (stack[stack.length - 1]?.name === "splash") go("welcome", {}, {replace: true}) }, 2600)};
};

R.welcome = () => {
  const html = `<div style="position:relative;flex:none;background:radial-gradient(120% 90% at 50% 0%,#5B2BE0,#2A1471 70%);border-radius:0 0 50% 50%/0 0 60px 60px">${sb(true)}
  <div style="position:relative;height:350px">
    ${[["amazon", 26, 52, -10, 0], ["myntra", 196, 36, 8, .15], ["swiggy", 46, 200, 6, .3], ["makemytrip", 206, 190, -6, .45]].map(([c, x, y, r, d]) => `<div class="float" style="position:absolute;left:${x}px;top:${y}px;animation-delay:${d * 3}s"><img src="${IMG.c(c)}" style="width:150px;border-radius:14px;transform:rotate(${r}deg);box-shadow:0 18px 36px rgba(0,0,0,.4);animation:tickIn .7s ${d}s var(--spring) both"></div>`).join("")}
    <div style="position:absolute;left:50%;top:160px;transform:translateX(-50%);background:#fff;border-radius:20px;padding:8px 16px;font-size:12px;font-weight:600;box-shadow:0 10px 24px rgba(0,0,0,.25);animation:tickIn .6s .7s var(--spring) both;white-space:nowrap">Up to <span class="t-p" style="font-size:15px">16% off</span></div>
  </div></div>
  <div class="pad" style="position:relative;margin-top:28px">
    <img src="assets/wordmark.png" style="height:24px;margin-bottom:18px" class="rv">
    <div class="h1 rv" style="animation-delay:.1s">Save on every gift card, trip and bill you pay</div>
    <div class="small t-muted rv" style="margin-top:10px;animation-delay:.2s">500+ brands · Flights &amp; hotels · Recharge · Digital gold</div>
  </div>
  <div style="flex:1"></div>
  <div class="cta"><button class="btn btn-p" onclick="go('signup')">Create account</button><button class="btn btn-w" style="margin-top:10px" onclick="go('login')">I already have an account</button></div>`;
  return {html};
};

/* ---- sign up ---- */
let SU = {name: "", phone: "", ref: "", terms: true, email: ""};
const validPhone = p => /^[6-9]\d{9}$/.test(p);
const validEmail = e => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e);
const stepsBar = (n, label) => `<div class="pad"><div class="steps">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div><div class="between xs" style="margin-bottom:18px"><span class="t-p b">Step ${n} of 4</span><span class="t-faint">${label}</span></div></div>`;

R.signup = () => {
  const html = `${sb()}${hdr("", {right: ""})}${stepsBar(1, "Your details")}
  <div class="scroll"><div class="pad">
    <div class="h1">Create your account</div><div class="small t-muted" style="margin:6px 0 22px">All fields are required</div>
    <div class="field"><label>Full name</label><div class="inp" id="fN">${ic("person", 20, "#6E6982")}<input id="iName" placeholder="As on your PAN" value="${esc(SU.name)}" autocomplete="name"></div></div>
    <div class="field"><label>Mobile number</label><div class="inp" id="fP"><span class="pre">+91</span><input id="iPhone" inputmode="numeric" maxlength="10" placeholder="10-digit number" value="${esc(SU.phone)}" autocomplete="tel-national"></div><div class="hint" id="hP">We'll verify this number with an OTP</div></div>
    <div class="field"><label>Referral code (optional)</label><div class="inp">${ic("users", 20, "#6E6982")}<input id="iRef" placeholder="Enter a friend's code" value="${esc(SU.ref)}" style="text-transform:uppercase"></div></div>
    <div class="row small" style="margin-top:4px;cursor:pointer" id="terms"><span class="check ${SU.terms ? "on" : ""}">${ic("check", 14, "#fff", 2.6)}</span><span class="t-muted">I agree to the <span class="t-p b">Terms</span> and <span class="t-p b">Privacy Policy</span></span></div>
  </div></div>
  <div class="cta"><button class="btn btn-p" id="go">Verify mobile number</button></div>`;
  return {html, mount: el => {
    const n = $("#iName", el), p = $("#iPhone", el), b = $("#go", el);
    const check = () => {
      SU.name = n.value.trim(); SU.phone = p.value.replace(/\D/g, "").slice(0, 10); p.value = SU.phone;
      const okP = validPhone(SU.phone);
      $("#fP", el).classList.toggle("err", SU.phone.length === 10 && !okP);
      $("#hP", el).className = "hint" + (SU.phone.length === 10 && !okP ? " err" : "");
      $("#hP", el).textContent = SU.phone.length === 10 && !okP ? "Enter a valid Indian mobile number" : "We'll verify this number with an OTP";
      b.classList.toggle("dis", !(SU.name.length >= 2 && okP && SU.terms));
    };
    n.oninput = p.oninput = check; $("#iRef", el).oninput = e => SU.ref = e.target.value.toUpperCase();
    $("#terms", el).onclick = () => { SU.terms = !SU.terms; $(".check", el).classList.toggle("on", SU.terms); check() };
    check(); setTimeout(() => !SU.name && n.focus(), 450);
    b.onclick = () => go("otp", {mode: "signup", ch: "phone", dest: SU.phone});
  }};
};

R.email = () => {
  const html = `${sb()}${hdr("", {right: ""})}${stepsBar(3, "Email")}
  <div class="scroll"><div class="pad">
    <div class="h1">Add your email</div><div class="small t-muted" style="margin:6px 0 22px">For receipts, gift cards and booking updates</div>
    <div class="inp ok" style="margin-bottom:18px">${ic("phone", 18, "#5B2BE0")}<span style="flex:1;font-weight:500">${fmtPhone(SU.phone)}</span><span style="width:22px;height:22px;border-radius:50%;background:#5B2BE0;display:grid;place-items:center">${ic("check", 13, "#fff", 2.8)}</span></div>
    <div class="field"><label>Email address</label><div class="inp" id="fE">${ic("mail", 20, "#6E6982")}<input id="iEmail" type="email" inputmode="email" placeholder="name@example.com" value="${esc(SU.email)}" autocomplete="email"></div><div class="hint" id="hE">We'll send a 6-digit OTP to this email</div></div>
  </div></div>
  <div class="cta"><button class="btn btn-p dis" id="go">Verify email</button></div>`;
  return {html, mount: el => {
    const e = $("#iEmail", el), b = $("#go", el);
    const check = () => { SU.email = e.value.trim(); const ok = validEmail(SU.email); b.classList.toggle("dis", !ok); $("#fE", el).classList.toggle("err", SU.email.includes("@") && SU.email.length > 6 && !ok) };
    e.oninput = check; check(); setTimeout(() => e.focus(), 450);
    b.onclick = () => go("otp", {mode: "signup", ch: "email", dest: SU.email});
  }};
};

/* ---- log in ---- */
let LG = {ch: "phone", v: ""};
R.login = () => {
  const html = `${sb()}${hdr("", {right: ""})}
  <div class="scroll"><div class="pad">
    <div class="h1" style="margin-top:6px">Welcome back</div><div class="small t-muted" style="margin:6px 0 22px">Log in with your mobile number or email</div>
    <div id="lseg">${seg(["Mobile number", "Email"], LG.ch === "email" ? 1 : 0)}</div>
    <div class="field" style="margin-top:20px"><label id="lLab"></label><div class="inp" id="lInp"></div><div class="hint" id="lHint"></div></div>
    <button class="btn btn-p dis" id="go" style="margin-top:6px">Get OTP</button>
    <div class="small t-muted" style="text-align:center;margin-top:18px">New to SiriPay? <span class="t-p b" style="cursor:pointer" onclick="go('signup',{}, {replace:true})">Create account</span></div>
  </div></div>
  <div class="row xs t-faint" style="justify-content:center;gap:18px;padding:0 0 30px">${ic("lock", 13)} 256-bit secure <span class="row" style="gap:4px">${ic("shield", 13)} ISO 27001</span><span class="row" style="gap:4px">${ic("info", 13)} FACE member</span></div>`;
  return {html, mount: el => {
    const b = $("#go", el);
    const draw = () => {
      const ph = LG.ch === "phone";
      $("#lLab", el).textContent = ph ? "Mobile number" : "Email address";
      $("#lInp", el).innerHTML = ph ? `<span class="pre">+91</span><input id="lv" inputmode="numeric" maxlength="10" placeholder="10-digit number" value="${esc(LG.v)}">` : `${ic("mail", 20, "#6E6982")}<input id="lv" type="email" placeholder="name@example.com" value="${esc(LG.v)}">`;
      $("#lHint", el).textContent = ph ? "We'll send a 6-digit OTP to verify it's you" : "We'll email you a 6-digit OTP";
      const i = $("#lv", el);
      const check = () => { if (ph) { i.value = i.value.replace(/\D/g, "").slice(0, 10) } LG.v = i.value.trim(); b.classList.toggle("dis", !(ph ? validPhone(LG.v) : validEmail(LG.v))) };
      i.oninput = check; check(); setTimeout(() => i.focus(), 300);
    };
    segBind($("#lseg .seg", el), i => { LG.ch = i ? "email" : "phone"; LG.v = i ? S.user.email : S.user.phone; draw() });
    if (!LG.v) LG.v = S.user.phone;
    draw();
    b.onclick = () => go("otp", {mode: "login", ch: LG.ch, dest: LG.v});
  }};
};

/* ---- OTP (shared) ---- */
R.otp = p => {
  const email = p.ch === "email", signup = p.mode === "signup";
  const shown = email ? p.dest : fmtPhone(p.dest);
  const html = `${sb()}${hdr("", {right: ""})}${signup ? stepsBar(email ? 4 : 2, email ? "Verify email" : "Verify mobile") : ""}
  <div class="scroll"><div class="pad">
    <div class="h1" style="${signup ? "" : "margin-top:6px"}">${signup ? (email ? "Verify email" : "Verify mobile") : "Enter OTP"}</div>
    <div class="small t-muted" style="margin-top:6px">${email ? "Enter the OTP sent to" : "Sent to your mobile number"}</div>
    <div style="margin:4px 0 22px;font-weight:600">${esc(shown)} <span class="t-p" style="cursor:pointer;margin-left:6px" onclick="back()">Edit</span></div>
    <div class="otp" id="otp">${[0, 1, 2].map(i => `<div class="box" data-i="${i}"></div>`).join("")}<span class="dash"></span>${[3, 4, 5].map(i => `<div class="box" data-i="${i}"></div>`).join("")}<input id="oi" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="OTP"></div>
    <div class="otp-msg" id="omsg"></div>
    <div id="resend" style="margin-top:6px"></div>
  </div></div>
  ${!email ? `<div class="pad" style="padding-bottom:8px"><div class="row xs t-muted" style="background:#EFEBFB;border-radius:14px;padding:12px 14px">${ic("info", 16, "#5B2BE0")} OTP will be auto-filled from SMS</div></div>` : ""}
  <div class="cta"><button class="btn btn-p dis" id="go">${signup && email ? "Verify &amp; create account" : "Verify"}</button></div>`;

  return {html, mount: el => {
    const inp = $("#oi", el), boxes = $$(".box", el), wrap = $("#otp", el), msg = $("#omsg", el), b = $("#go", el), rs = $("#resend", el);
    let left = 30, resends = 3, timer, attempts = 3, locked = false;
    const paint = () => {
      const v = inp.value;
      boxes.forEach((bx, i) => { const had = bx.textContent; bx.textContent = v[i] || ""; bx.classList.toggle("f", !!v[i]); bx.classList.toggle("cur", i === v.length && document.activeElement === inp && !locked); if (v[i] && !had) { bx.classList.remove("pop"); void bx.offsetWidth; bx.classList.add("pop") } });
      b.classList.toggle("dis", v.length < 6 || locked);
    };
    const tick = () => {
      clearInterval(timer);
      const draw = () => {
        if (left > 0) rs.innerHTML = `<div class="small t-muted">Didn't receive it? <span class="t-faint">Resend in</span> <b class="t-p" style="font-variant-numeric:tabular-nums">00:${String(left).padStart(2, "0")}</b></div>`;
        else if (resends > 0) rs.innerHTML = `<div class="small b" style="color:var(--ink2);margin-bottom:10px">Didn't receive the code?</div><button class="btn btn-l" id="rsb" style="height:52px;box-shadow:inset 0 0 0 1px rgba(91,43,224,.3)">${ic(email ? "mail" : "phone", 19, "#5B2BE0")} ${email ? "Resend OTP to email" : "Resend OTP"}</button><div class="xs t-faint" style="text-align:center;margin-top:10px">${resends} resends left</div>`;
        else rs.innerHTML = `<div class="small t-red">Too many attempts. Try again in 10 minutes.</div>`;
        const r = $("#rsb", el); if (r) r.onclick = () => { resends--; left = 30; toast("New OTP sent", `${email ? "Check your inbox" : "Check SMS on " + fmtPhone(p.dest)} · ${resends} resend${resends === 1 ? "" : "s"} left`, email ? "mail" : "check"); inp.value = ""; paint(); inp.focus(); tick() };
      };
      draw(); timer = setInterval(() => { if (!el.isConnected) return clearInterval(timer); left--; draw(); if (left <= 0) clearInterval(timer) }, 1000);
    };
    const verify = async () => {
      if (locked || inp.value.length < 6) return;
      locked = true; inp.blur(); paint();
      wrap.classList.add("ver"); msg.innerHTML = `<span class="t-muted">Checking your code…</span>`;
      b.innerHTML = `<span class="spin"></span> Verifying`; b.classList.remove("dis"); b.style.pointerEvents = "none";
      await wait(1100);
      wrap.classList.remove("ver");
      if (inp.value === "000000") {
        attempts--; wrap.classList.add("bad");
        msg.innerHTML = `<span class="t-red row" style="gap:6px">${ic("info", 16, "#E5484D")} That code didn't match · ${attempts} attempt${attempts === 1 ? "" : "s"} left</span>`;
        b.innerHTML = "Try again"; b.style.pointerEvents = "";
        await wait(900); wrap.classList.remove("bad"); inp.value = ""; locked = false; paint(); inp.focus(); return;
      }
      wrap.classList.add("okk"); clearInterval(timer); rs.innerHTML = "";
      msg.innerHTML = `<span class="t-p b row" style="gap:6px"><span style="width:20px;height:20px;border-radius:50%;background:#5B2BE0;display:grid;place-items:center">${ic("check", 12, "#fff", 3)}</span> Verified${p.mode === "login" ? " · logging you in" : ""}</span>`;
      b.innerHTML = `${ic("check", 18, "#fff", 2.6)} Verified`;
      await wait(700);
      done();
    };
    const done = () => {
      if (p.mode === "signup" && !email) return go("email", {}, {replace: true});
      if (p.mode === "signup" && email) {
        S.user.name = SU.name; S.user.phone = SU.phone; S.user.email = SU.email; S.auth = true; S.welcome = true; save();
        return go("permintro", {}, {reset: true, anim: "fade"});
      }
      S.auth = true; if (!S.onboarded) S.welcome = true; save();
      go("home", {}, {reset: true, anim: "fade"});
    };
    inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, "").slice(0, 6); paint(); if (inp.value.length === 6) verify() });
    inp.addEventListener("focus", paint); inp.addEventListener("blur", paint);
    wrap.addEventListener("click", () => inp.focus());
    b.onclick = verify;
    tick(); paint();
    const autofill = async () => { const code = "482916"; for (const c of code) { await wait(110); inp.value += c; paint() } verify() };
    setTimeout(() => {
      if (!email && S.perms.sms == null) permDialog("sms", ok => { if (ok) { msg.innerHTML = `<span class="t-muted">Reading OTP from SMS…</span>`; setTimeout(autofill, 700) } else inp.focus() });
      else if (!email && S.perms.sms === "allowed") { msg.innerHTML = `<span class="t-muted">Reading OTP from SMS…</span>`; setTimeout(autofill, 900) }
      else inp.focus();
    }, 500);
  }};
};

/* ---- permissions intro ---- */
R.permintro = () => {
  const rows = [["compass", "Location", "Offers, hotels and experiences near you, and the right biller for your city"], ["contacts", "Contacts", "Recharge or send a gift to a friend in one tap. We never message them"], ["mail", "SMS", "Auto-read OTPs and get bill reminders. We never read personal SMS"]];
  const html = `<div style="flex:none;background:radial-gradient(120% 100% at 50% 0%,#5B2BE0,#2A1471);border-radius:0 0 50% 50%/0 0 46px 46px;padding-bottom:34px">${sb(true)}
  <div style="position:relative;height:230px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff">
    <div class="row" style="gap:14px;margin-bottom:18px">${[["compass", 64], ["contacts", 84], ["mail", 64]].map(([n, s], i) => `<div class="float" style="animation-delay:${i * .5}s"><div style="width:${s}px;height:${s}px;border-radius:50%;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);display:grid;place-items:center;animation:tickIn .6s ${i * .12}s var(--spring) both">${ic(n, s * .42, "#fff", 1.6)}</div></div>`).join("")}</div>
    <div class="h2">One quick step</div><div class="small" style="color:#CBBFF2;margin-top:4px">Allow these so SiriPay works smoothly</div>
  </div></div>
  <div class="scroll"><div class="pad" style="padding-top:18px">
    <div class="card list">${rows.map(([i, t, s], k) => `<div class="li rv" style="cursor:default;animation-delay:${k * .08}s"><span class="ico-box">${ic(i, 21)}</span><div class="grow"><div class="tt">${t}</div><div class="st">${s}</div></div></div>`).join("")}</div>
    <div class="row small" style="background:var(--pl);border-radius:14px;padding:13px 14px;margin-top:14px;color:var(--pd)">${ic("shield", 18, "#5B2BE0")} Change anytime in Settings › App permissions</div>
  </div></div>
  <div class="cta"><button class="btn btn-p" id="allow">Allow &amp; continue</button><button class="btn" style="height:44px;color:var(--p);margin-top:4px" onclick="finishOnboard()">Not now</button></div>`;
  return {html, mount: el => { $("#allow", el).onclick = () => permDialog("location", ok => { if (ok) toast("Location on", "Showing offers near Greater Noida", "pin"); finishOnboard() }) }};
};
function finishOnboard() { S.onboarded = true; save(); go("home", {}, {reset: true, anim: "fade"}) }
