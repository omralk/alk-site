await CONTENT;
const FLOW = ["pending", "paid", "visit", "progress", "done"];
let client = null, session = null, projects = [], cur = 0, viewer = null, mode = "in", recovering = false;

async function getViewer(){
  if (viewer !== null) return viewer;
  try { const m = await import("./alk3d.js?v=13"); viewer = m.createViewer($("stage3d")); } catch (e) { viewer = false; $("noGl").hidden = false; $("views").hidden = true; }
  return viewer;
}
document.querySelectorAll("#views button").forEach(b => b.onclick = () => { document.querySelectorAll("#views button").forEach(x => x.setAttribute("aria-pressed", x === b)); viewer && viewer.view(b.dataset.v); });

/* ---------- sign in ---------- */
function setMode(m){
  mode = m; const d = t();
  document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === m));
  $("tabs").hidden = m === "reset" || m === "new";
  $("nameWrap").hidden = m !== "up"; $("emailWrap").hidden = m === "new"; $("passWrap").hidden = m === "reset";
  $("forgot").hidden = m !== "in";
  $("passLabel").textContent = m === "new" ? d.newPass : d.fPassword;
  $("a-pass").autocomplete = m === "in" ? "current-password" : "new-password";
  $("authBtn").textContent = {in:d.login, up:d.signup, reset:d.forgot.replace(/\s*\?$/, ""), new:d.savePass}[m];
  ["name", "email", "pass"].forEach(k => $("e-" + k).textContent = "");
}
document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => { $("authMsg").textContent = ""; setMode(b.dataset.m); });
$("forgot").onclick = () => { $("authMsg").textContent = ""; setMode("reset"); $("a-email").focus(); };
$("auth").addEventListener("submit", async e => {
  e.preventDefault(); const d = t(), email = $("a-email").value.trim(), password = $("a-pass").value, name = $("a-name").value.trim();
  let bad = false; const err = (k, m) => { $("e-" + k).textContent = m; if (!bad) $("a-" + k).focus(); bad = true; };
  ["name", "email", "pass"].forEach(k => $("e-" + k).textContent = "");
  if (mode === "up" && name.length < 2) err("name", d.eReq);
  if (mode !== "new" && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) err("email", d.eEmail);
  if (mode !== "reset" && password.length < (mode === "in" ? 1 : 8)) err("pass", mode === "in" ? d.eReq : d.ePassword);
  if (bad) return;
  const btn = $("authBtn"), lab = btn.textContent; btn.disabled = true; btn.textContent = d.sending; $("authMsg").textContent = "";
  try {
    if (mode === "in") { const r = await client.auth.signInWithPassword({email, password}); if (r.error) return err("pass", d.eAuth); }
    else if (mode === "up") {
      const r = await client.auth.signUp({email, password, options:{data:{name}, emailRedirectTo:location.href.split("#")[0]}});
      if (r.error) return /registered|exists/i.test(r.error.message) ? (setMode("in"), err("email", d.eExists)) : err("pass", d.eSend);
      if (!r.data.session) $("authMsg").textContent = d.eConfirm;
    } else if (mode === "reset") { await client.auth.resetPasswordForEmail(email, {redirectTo:location.href.split("#")[0]}); $("authMsg").textContent = d.resetSent; }
    else { const r = await client.auth.updateUser({password}); if (r.error) return err("pass", d.eSend); recovering = false; $("authMsg").textContent = d.passSaved; show(); }
  } catch (x) { $("authMsg").textContent = d.eSend; }
  finally { btn.disabled = false; btn.textContent = lab; }
});
$("logout").onclick = async () => { if (client) await client.auth.signOut(); session = null; projects = []; show(); };

/* ---------- projects ---------- */
async function load(){
  if (!client || !session) { projects = localProjects().map(p => ({...p, local:true})).reverse(); return; }
  /* projects composed before signing in are added to the account now */
  const mine = localProjects(), email = session.user.email.toLowerCase(), keep = [];
  for (const p of mine) {
    if (String(p.email || "").toLowerCase() !== email) { keep.push(p); continue; }
    const {error} = await client.from("projects").insert({ref:p.ref, venue:p.venue, country:p.country, city:p.cityName, person:p.person, phone:p.phone, email, config:PLAN.clean(p.cfg), total:p.total, visit_date:p.date || null, visit_slot:p.slot || null});
    if (error && !/duplicate/i.test(error.message)) keep.push(p);
  }
  saveLocal(keep);
  const {data, error} = await client.from("projects").select("*").or(`user_id.eq.${session.user.id},email.eq."${email}"`).order("created_at", {ascending:false});
  /* a file changed before payment has versions (ELK-XXXXX_2): only the last one is shown */
  const ver = r => { const [b, n] = r.ref.split("_"); return [b, +(n || 1)]; };
  const last = r => r.status !== "pending" || !data.some(x => ver(x)[0] === ver(r)[0] && ver(x)[1] > ver(r)[1]);
  projects = error ? [] : data.filter(last).map(r => ({ref:r.ref, venue:r.venue, country:r.country, cityName:r.city, person:r.person, phone:r.phone, email:r.email, cfg:PLAN.clean(r.config), total:+r.total, status:r.status, note:r.chef_note, date:r.visit_date, slot:r.visit_slot, created:r.created_at}));
}
const fmtDate = s => { try { return new Intl.DateTimeFormat(LANG === "ar" ? "ar-EG" : LANG, {dateStyle:"long"}).format(new Date(s)); } catch (e) { return s; } };
function renderList(){
  const d = t();
  $("plist").innerHTML = projects.map((p, i) => `<li><button type="button" data-i="${i}" aria-current="${i === cur}"><b>${esc(p.venue)}</b><small><span class="badge ${esc(p.status || "pending")}">${esc(d.status[p.status] || d.status.pending)}</span></small><small>${esc(d.typeNames[p.cfg.type])} · ${esc(p.ref)}</small></button></li>`).join("");
  $("plist").querySelectorAll("button").forEach(b => b.onclick = () => { cur = +b.dataset.i; renderList(); renderDetail(); });
  $("none").hidden = projects.length > 0; $("detail").hidden = !projects.length;
}
async function renderDetail(){
  const p = projects[cur]; if (!p) return;
  const d = t(), c = p.cfg, L = PLAN.layout(c), st = p.status || "pending", k = FLOW.indexOf(st);
  const v = await getViewer(); if (v) v.update(L);
  const rows = [[d.c1, d.typeNames[c.type]], [d.qSpace, d.recapSpace(c.length, c.width, L.area) + (c.terrace ? ` + ${d.fTerrace.toLowerCase()} ${L.terraceArea} m²` : "")],
    ...(c.type === "cloud" ? [] : [[d.fCovers, d.covers(c.covers)]]), [d.fStyle, d.styles[c.style]], ...(c.type === "cloud" ? [] : [[d.fKitchen, c.kitchen === "open" ? d.kitchenOpen : d.kitchenClosed]]),
    [d.c3, c.services.map(s => d.services[s][0]).join(", ") || d.svcNone], [d.total, money(p.total)], ...(p.date ? [[d.c6, d.at(fmtDate(p.date + "T12:00"), p.slot)]] : [])];
  const link = st === "pending" ? payLink(p.total) : "";
  $("dbody").innerHTML = `<span class="badge ${esc(st)}">${esc(d.status[st] || "")}</span>
    <h2 style="margin-top:10px">${esc(p.venue)}</h2>
    <p class="note" style="margin:6px 0 0">${esc(p.ref)}${p.created ? " · " + esc(d.createdOn(fmtDate(p.created))) : ""}${p.local ? " · " + esc(d.acLocal) : ""}</p>
    ${st === "cancelled" ? "" : `<ol class="timeline">${FLOW.map((s, i) => `<li class="${i === k ? "on" : i < k ? "past" : ""}">${esc(d.status[s])}</li>`).join("")}</ol>`}
    ${p.note ? `<div class="chef"><p>${esc(d.chefNote)}</p><p>${esc(p.note)}</p></div>` : ""}
    <ul class="recap">${rows.map(([a, b]) => `<li><span>${esc(a)}</span><span>${esc(b)}</span></li>`).join("")}</ul>
    ${link ? `<div class="row"><a class="btn" href="${esc(link)}" target="_blank" rel="noopener">${esc(d.payNow)}</a><span class="note">${esc(d.payMethods)}</span></div>` : ""}`;
}

async function show(){
  const d = t();
  $("loading").hidden = true;
  const accounts = !!client, inside = !accounts || (session && !recovering);
  $("demo").hidden = accounts;
  $("auth").hidden = inside;
  $("dash").hidden = !inside; $("topActs").hidden = !inside; $("logout").hidden = !session;
  if (!inside) { setMode(recovering ? "new" : mode === "new" ? "in" : mode); $("title").textContent = d.acH1; return; }
  const name = session && session.user.user_metadata && session.user.user_metadata.name;
  $("title").textContent = name ? d.hello(name) : d.acH1;
  /* the database says who is an admin, this only shows the link */
  $("adminLink").hidden = true;
  if (session) client.rpc("is_admin").then(r => { $("adminLink").hidden = r.data !== true; });
  await load(); if (cur >= projects.length) cur = 0;
  renderList(); renderDetail();
}
function render(){ setMode(mode); if (!$("dash").hidden) { const p = session && session.user.user_metadata && session.user.user_metadata.name; $("title").textContent = p ? t().hello(p) : t().acH1; renderList(); renderDetail(); } }
initLang(render);
try { client = await sb(); } catch (e) { client = null; }
if (client) {
  session = (await client.auth.getSession()).data.session;
  client.auth.onAuthStateChange((ev, s) => {
    const was = session && session.user.id; session = s;
    if (ev === "PASSWORD_RECOVERY") { recovering = true; show(); }
    else if ((s && s.user.id) !== was) show();
  });
}
show();
