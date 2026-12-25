await CONTENT;
const DRAFT = "alk-draft";
let cfg = PLAN.clean((() => { try { return JSON.parse(localStorage.getItem(DRAFT) || "null"); } catch (e) { return null; } })());
let step = 1, signedUp = "", file = null, viewer = null, client = null, session = null, loginMode = false;

/* ---------- 3D sketch ---------- */
try { const m = await import("./alk3d.js?v=13"); viewer = m.createViewer($("stage3d")); }
catch (e) { $("noGl").hidden = false; $("views").hidden = true; }
document.querySelectorAll("#views button").forEach(b => b.onclick = () => { document.querySelectorAll("#views button").forEach(x => x.setAttribute("aria-pressed", x === b)); viewer && viewer.view(b.dataset.v); });

const total = () => PLAN.price(cfg, SETTINGS.PRICES);
function refresh(){
  cfg = PLAN.clean(cfg);
  try { localStorage.setItem(DRAFT, JSON.stringify(cfg)); } catch (e) {}
  const d = t(), p = PLAN.layout(cfg);
  $("kitchenGrp").hidden = cfg.type === "cloud"; /* no room to open onto */
  if (viewer) viewer.update(p);
  const fig = (k, v, u) => `<div><dt>${d[k]}</dt><dd>${v}${u ? ` <small>${u}</small>` : ""}</dd></div>`;
  $("figs").innerHTML = fig("stArea", p.area + p.terraceArea, "m²") + fig("stKitchen", p.kitchenArea, "m²") + fig("stDining", p.diningArea, "m²") + (p.seat === "none" ? fig("stTerrace", p.terraceArea, "m²") : fig("stCap", p.capacity, ""));
  $("shortNote").textContent = p.short && p.seat !== "none" ? d.short(p.capacity) : "";
  $("total3").textContent = money(total());
}

/* ---------- step 1: project type ---------- */
function renderTypes(){
  const d = t();
  $("types").innerHTML = PLAN.TYPE_KEYS.map(k => `<label class="opt"><input type="radio" name="type" value="${k}"${cfg.type === k ? " checked" : ""}><b>${esc(d.typeNames[k])}</b><span>${esc(d.typeDesc[k])}</span></label>`).join("");
  $("types").querySelectorAll("input").forEach(i => i.onchange = () => {
    const was = PLAN.PRESETS[cfg.type], same = Object.keys(was).every(k => +cfg[k] === was[k] || (k === "covers" && cfg.type === "cloud"));
    cfg.type = i.value; if (same) Object.assign(cfg, PLAN.PRESETS[cfg.type]);
    renderRanges(); refresh();
  });
}
/* ---------- step 2: the space ---------- */
const RANGES = [["length", "fLength", .5], ["width", "fWidth", .5], ["height", "fHeight", .1], ["covers", "fCovers", 1]];
function renderRanges(){
  const d = t();
  $("ranges").innerHTML = RANGES.filter(r => r[0] !== "covers" || cfg.type !== "cloud").map(([k, lab, st]) => {
    const [a, b] = PLAN.LIMITS[k], max = k === "covers" ? 400 : b;
    return `<label class="rng"><span>${esc(d[lab])}</span><span class="in"><input type="range" min="${a}" max="${max}" step="${st}" value="${cfg[k]}" data-k="${k}" aria-label="${esc(d[lab])}"><input type="number" min="${a}" max="${b}" step="${st}" value="${cfg[k]}" data-k="${k}" inputmode="decimal" aria-label="${esc(d[lab])}"></span></label>`;
  }).join("");
  $("ranges").querySelectorAll("input").forEach(i => i.oninput = () => {
    if (i.value === "") return;
    cfg[i.dataset.k] = i.value;
    $("ranges").querySelectorAll(`[data-k="${i.dataset.k}"]`).forEach(o => { if (o !== i) o.value = i.value; });
    refresh();
  });
  $("ranges").querySelectorAll("input[type=number]").forEach(i => i.onchange = () => { refresh(); i.value = cfg[i.dataset.k]; });
}
function chips(id, name, keys, labels, cur){
  $(id).innerHTML = keys.map(k => `<label><input type="radio" name="${name}" value="${k}"${cur === k ? " checked" : ""}><span>${esc(labels[k])}</span></label>`).join("");
  $(id).querySelectorAll("input").forEach(i => i.onchange = () => { cfg[name] = i.value; refresh(); });
}
$("terrace").onchange = e => { cfg.terrace = e.target.checked; refresh(); };
/* ---------- step 3: services ---------- */
function renderServices(){
  const d = t();
  $("services").innerHTML = PLAN.SERVICE_KEYS.map(k => {
    const p = SETTINGS.PRICES.services[k] || 0;
    return `<label class="opt"><input type="checkbox" value="${k}"${cfg.services.includes(k) ? " checked" : ""}><b>${esc(d.services[k][0])}</b><span>${esc(d.services[k][1])}</span>${p ? `<em>${esc(d.plus(money(p)))}</em>` : ""}</label>`;
  }).join("");
  $("services").querySelectorAll("input").forEach(i => i.onchange = () => { cfg.services = [...$("services").querySelectorAll("input:checked")].map(x => x.value); refresh(); });
}

/* ---------- steps ---------- */
function go(n){
  step = n;
  for (let k = 1; k <= 7; k++) $("s" + k).hidden = k !== n;
  document.querySelectorAll("#stepper li").forEach(li => { const k = +li.dataset.n; li.className = k < n && n < 5 ? "ok" : k < n ? "done" : ""; li.toggleAttribute("aria-current", false); if (k === Math.min(n, 6)) li.setAttribute("aria-current", "step"); });
  /* keeps the current step in sight when the bar is wider than the phone */
  const bar = $("stepper"), cur = bar.querySelector("[aria-current]");
  if (cur) bar.scrollBy({left:cur.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - cur.offsetWidth) / 2});
  if (n === 5) renderRecap();
  /* on a phone, the form steps start at the form and not at the sketch */
  const top = document.querySelector(n > 3 && innerWidth < 981 ? "#stepper" : ".cfg").getBoundingClientRect().top + scrollY - 90;
  if (scrollY > top || n > 3) scrollTo({top, behavior:"smooth"});
}
document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(+b.dataset.go));
$("stepper").onclick = e => { const li = e.target.closest("li.ok"); if (li) go(+li.dataset.n); };

/* ---------- step 4: details and account ---------- */
const isEgypt = () => $("j-country").value === "EG";
function cityMode(){ $("cityPick").hidden = !isEgypt(); $("cityFree").hidden = isEgypt(); }
$("j-country").addEventListener("change", cityMode);
function renderForm(){
  const d = t(), country = $("j-country").value || "EG", city = $("j-city").value || "cairo";
  const names = COUNTRIES.map(c => [c, countryName(c, LANG)]).sort((a, b) => a[1].localeCompare(b[1], LANG));
  $("j-country").innerHTML = [names.find(n => n[0] === "EG")].concat(names.filter(n => n[0] !== "EG")).map(([c, n]) => `<option value="${c}"${c === country ? " selected" : ""}>${esc(n)}</option>`).join("");
  $("j-city").innerHTML = Object.keys(CITIES).map(k => `<option value="${k}"${k === city ? " selected" : ""}>${d.cities[k]}</option>`).join("");
  cityMode(); renderAcct();
}
function renderAcct(){
  const d = t();
  $("acct").hidden = false;
  if (session) { $("acctLine").textContent = d.loggedAs(session.user.email); $("acctFields").hidden = true; $("logout").hidden = false; return; }
  $("logout").hidden = true; $("acctFields").hidden = false;
  /* without accounts we only need an email to reach the client */
  const accounts = !!client;
  $("acctLine").textContent = accounts ? (loginMode ? "" : d.accountNew) : "";
  $("passWrap").hidden = !accounts; $("acctSwitch").hidden = !accounts;
  $("acctSwitch").textContent = loginMode ? d.noAccount : d.haveAccount;
  $("j-pass").autocomplete = loginMode ? "current-password" : "new-password";
}
$("acctSwitch").onclick = () => { loginMode = !loginMode; $("e-email").textContent = $("e-pass").textContent = ""; renderAcct(); };
$("logout").onclick = async () => { await client.auth.signOut(); session = null; renderAcct(); };
const validEmail = v => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v);
/* Arabic and Persian digits become 0-9 */
const latin = v => v.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, c => c.charCodeAt(0) & 15);
const validPhone = v => /^\+?\d{8,15}$/.test(latin(v).replace(/[\s\-().\/]/g, ""));
function check(fields){
  let first = null;
  fields.forEach(([k, ok, msg]) => { const f = $("j-" + k); f.setAttribute("aria-invalid", !ok); $("e-" + k).textContent = ok ? "" : msg; if (!ok && !first) first = f; });
  if (first) first.focus(); return !first;
}
const newRef = () => "ELK-" + Math.random().toString(36).slice(2, 7).toUpperCase();
const svcNames = c => c.services.map(k => T.en.services[k][0]).join(", ");

/* sends the file to Formspree (the owner's email). In demo mode nothing is sent. */
async function send(stage, btn, errId){
  if (!LIVE) return true;
  const d = t(), lab = btn.textContent, p = PLAN.layout(file.cfg);
  btn.disabled = true; btn.textContent = d.sending; $(errId).textContent = "";
  try {
    const r = await fetch(SETTINGS.FORM_ENDPOINT, {method:"POST", headers:{"Content-Type":"application/json", "Accept":"application/json"}, body:JSON.stringify({
      stage, reference:file.ref, _subject:`Elkhaldy ${file.ref} · ${file.venue} (${stage})`, email:file.email,
      venue:file.venue, country:countryName(file.country, "en"), city:file.cityName, person:file.person, phone:file.phone,
      project:T.en.typeNames[file.cfg.type], length_m:file.cfg.length, width_m:file.cfg.width, height_m:file.cfg.height, surface_m2:p.area,
      terrace:file.cfg.terrace ? `yes (${p.terraceArea} m²)` : "no", covers_wanted:file.cfg.covers, capacity_estimate:p.capacity,
      atmosphere:T.en.styles[file.cfg.style], kitchen:file.cfg.type === "cloud" ? "delivery only" : file.cfg.kitchen, services:svcNames(file.cfg) || "none chosen", total_usd:file.total,
      visit_date:file.date || "", visit_time:file.slot || "", account:session ? "yes" : "no", language:LANG, _gotcha:$("j-web").value})});
    if (!r.ok) throw new Error(r.status);
    return true;
  } catch (e) { $(errId).textContent = d.eSend; return false; }
  finally { btn.disabled = false; btn.textContent = lab; }
}
/* saves the project in Supabase. Returns false when it could not (it then waits in this browser). */
async function saveRemote(){
  if (!client) return false;
  /* saved even before the email is confirmed: the client sees it once signed in with this email */
  const {error} = await client.from("projects").insert({ref:file.ref, venue:file.venue, country:file.country, city:file.cityName, person:file.person, phone:file.phone, email:file.email.toLowerCase(), config:file.cfg, total:file.total, ...(session ? {} : {user_id:null})});
  return !error;
}
$("s4").addEventListener("submit", async e => {
  e.preventDefault(); const d = t(), v = k => $("j-" + k).value.trim();
  const needPass = !!client && !session;
  if (!check([["venue", v("venue").length > 1, d.eReq], ...(isEgypt() ? [] : [["cityText", v("cityText").length > 1, d.eCity]]), ["person", v("person").length > 1, d.eReq], ["phone", validPhone(v("phone")), d.eContact],
    ...(session ? [] : [["email", validEmail(v("email")), d.eEmail]]), ...(needPass ? [["pass", $("j-pass").value.length >= 8, d.ePassword]] : [])])) return;
  const btn = $("next4"), lab = btn.textContent; $("e-send4").textContent = "";
  let confirmLater = false;
  /* back from the recap to change something: the account was already created a moment ago */
  if (needPass && !loginMode && signedUp === v("email").toLowerCase()) confirmLater = true;
  else if (needPass) {
    btn.disabled = true; btn.textContent = d.sending;
    try {
      const email = v("email"), password = $("j-pass").value;
      const r = loginMode ? await client.auth.signInWithPassword({email, password})
        : await client.auth.signUp({email, password, options:{data:{name:v("person")}, emailRedirectTo:new URL("espace.html", location.href).href}});
      if (r.error) {
        if (/registered|exists/i.test(r.error.message)) { loginMode = true; renderAcct(); $("e-email").textContent = d.eExists; $("j-pass").focus(); }
        else $("e-pass").textContent = loginMode ? d.eAuth : d.eSend;
        return;
      }
      session = r.data.session;
      /* email confirmation switched on: the project waits in this browser until the first sign-in */
      if (!session) { confirmLater = true; signedUp = email.toLowerCase(); }
    } catch (err) { $("e-send4").textContent = d.eSend; return; }
    finally { btn.disabled = false; btn.textContent = lab; }
  }
  const before = file;
  file = {ref:before ? before.ref : newRef(), venue:v("venue"), country:$("j-country").value, city:isEgypt() ? $("j-city").value : "", cityName:isEgypt() ? T.en.cities[$("j-city").value] : v("cityText"),
    person:v("person"), phone:latin(v("phone")), email:session ? session.user.email : v("email"), cfg:PLAN.clean(cfg), total:total(), status:"pending", created:new Date().toISOString()};
  if (before) {
    /* nothing changed: straight to the recap. Changed: version 2, 3… of the same file */
    const same = x => JSON.stringify({...x, ref:"", created:"", date:"", slot:""});
    if (same(before) === same(file)) { file = before; $("confirmNote").hidden = !confirmLater; renderAcct(); return go(5); }
    const [base, n] = before.ref.split("_"); file.ref = base + "_" + (+(n || 1) + 1);
  }
  if (!await send("file", btn, "e-send4")) { file = before; return; }
  const saved = await saveRemote();
  saveLocal(localProjects().filter(x => x.ref !== file.ref).concat(saved ? [] : [file]));
  $("confirmNote").hidden = !confirmLater;
  renderAcct(); go(5);
});

/* ---------- step 5: recap and payment ---------- */
function renderRecap(){
  if (!file) return;
  const d = t(), c = file.cfg, p = PLAN.layout(c);
  const rows = [[d.c1, d.typeNames[c.type]], [d.qSpace, d.recapSpace(c.length, c.width, p.area) + (c.terrace ? ` + ${d.fTerrace.toLowerCase()} ${p.terraceArea} m²` : "")],
    ...(c.type === "cloud" ? [] : [[d.fCovers, d.covers(c.covers)]]), [d.fStyle, d.styles[c.style]], ...(c.type === "cloud" ? [] : [[d.fKitchen, c.kitchen === "open" ? d.kitchenOpen : d.kitchenClosed]]),
    [d.c3, c.services.map(k => d.services[k][0]).join(", ") || d.svcNone], [d.fVenue, file.venue]];
  $("recap").innerHTML = rows.map(([a, b]) => `<li><span>${esc(a)}</span><span>${esc(b)}</span></li>`).join("");
  $("total5").textContent = money(file.total);
  $("payRef").textContent = LIVE ? d.payRef(file.ref) : "";
  const pay = $("payBtn"), link = payLink(file.total);
  if (link) { pay.href = link; pay.removeAttribute("aria-disabled"); pay.style.opacity = ""; pay.style.cursor = ""; }
  else { pay.removeAttribute("href"); pay.setAttribute("aria-disabled", "true"); pay.style.opacity = ".45"; pay.style.cursor = "not-allowed"; }
  $("demoPay").hidden = LIVE; $("payNext").hidden = !LIVE;
}

/* ---------- step 6: the visit ---------- */
const calMode = () => !!SETTINGS.CALENDAR_LINK;
const localDay = n => { const x = new Date(); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
function toBooking(){
  const tomorrow = localDay(1);
  $("j-date").min = tomorrow; if (!$("j-date").value || $("j-date").value < tomorrow) $("j-date").value = tomorrow;
  $("calWrap").hidden = !calMode(); $("slotWrap").hidden = calMode();
  if (calMode()) $("calBtn").href = SETTINGS.CALENDAR_LINK;
  go(6); (calMode() ? $("calBtn") : $("j-date")).focus();
}
$("demoPay").onclick = toBooking; $("payNext").onclick = toBooking;
const longDate = s => new Intl.DateTimeFormat(LANG === "ar" ? "ar-EG" : LANG, {dateStyle:"long"}).format(new Date(s + "T12:00"));
const when = () => file && file.date ? t().at(longDate(file.date), file.slot) : "";
$("s6").addEventListener("submit", async e => {
  e.preventDefault(); const d = t();
  if (calMode()) { file.date = ""; file.slot = ""; }
  else { if (!check([["date", !!$("j-date").value && $("j-date").value >= $("j-date").min, d.eReq]])) return; file.date = $("j-date").value; file.slot = $("j-slot").value; }
  if (!await send("visit", $("bookBtn"), "e-send6")) return;
  if (client && session && file.date) await client.from("projects").update({visit_date:file.date, visit_slot:file.slot}).eq("ref", file.ref);
  const list = localProjects(), i = list.findIndex(x => x.ref === file.ref); if (i > -1) { list[i] = file; saveLocal(list); }
  if (!LIVE) {
    /* demo: the project appears on the map in this browser only */
    const c = CITIES[file.city];
    try { localStorage.setItem("alk-mine", JSON.stringify(Object.assign({name:file.venue, status:"open", type:"restaurant", mine:true, date:file.date, slot:file.slot, city:file.city, country:file.country, cityName:file.cityName}, c ? {lat:c[0] + .004, lng:c[1] - .006} : {noPin:true, lat:0}))); } catch (err) {}
  }
  renderDone(); go(7);
});
function renderDone(){
  const d = t(); if (!file) return;
  $("doneBody").textContent = LIVE ? d.doneLive(file.venue, when()) : d.doneBody(file.venue, when());
  $("demoNote").hidden = LIVE; $("showMine").hidden = LIVE;
}
function renderText(){
  const d = t();
  $("paidLine").textContent = LIVE ? d.paidLineLive : d.paidLine;
  $("bookLead").textContent = calMode() ? d.bookLeadCal : d.bookLead;
  $("bookBtn").textContent = calMode() ? d.calDone : d.book;
  const slot = $("j-slot").selectedIndex; $("j-slot").innerHTML = d.slots.map(s => `<option>${s}</option>`).join(""); if (slot > 0) $("j-slot").selectedIndex = slot;
}

function render(){
  const d = t();
  renderTypes(); renderRanges();
  chips("styles", "style", PLAN.STYLE_KEYS, d.styles, cfg.style);
  chips("kitchens", "kitchen", ["open", "closed"], {open:d.kitchenOpen, closed:d.kitchenClosed}, cfg.kitchen);
  $("terrace").checked = cfg.terrace;
  renderServices(); renderForm(); renderText(); renderRecap(); renderDone(); refresh();
}
go(1);
initLang(render);
/* accounts: load the session in the background, the configurator works without it */
sb().then(async c => {
  client = c; if (!c) return;
  session = (await c.auth.getSession()).data.session;
  c.auth.onAuthStateChange((_, s) => { session = s; renderAcct(); });
  if (session) { $("j-email").value = session.user.email; if (session.user.user_metadata && session.user.user_metadata.name && !$("j-person").value) $("j-person").value = session.user.user_metadata.name; }
  renderAcct();
}).catch(() => {});
