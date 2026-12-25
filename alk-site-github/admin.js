/* Admin page. The rights live in the database (supabase-admin.sql): without them every request below comes back empty or refused. */
LANG = "fr";
await CONTENT;
const d = T.fr, FLOW = ["pending", "paid", "visit", "progress", "done", "cancelled"], P_ST = ["open", "progress", "done", "own", "tbc"];
let client = null, projects = [], notes = {}, places = [], cur = null, place = null, viewer = null;
applyText(); initMenu(); document.title = "Elkhaldy Hospitality · Administration";
const FAIL = "Impossible d’enregistrer. Vérifiez votre connexion et réessayez.";
const fmtDate = s => new Intl.DateTimeFormat("fr", {dateStyle:"long"}).format(new Date(s));
const options = (list, names) => list.map(k => `<option value="${k}">${esc(names[k])}</option>`).join("");
const gate = html => { $("gate").innerHTML = html; $("gate").hidden = false; $("app").hidden = true; };
$("p-status").innerHTML = options(FLOW, d.status);
$("fStatus").innerHTML = `<option value="">Tous</option>` + options(FLOW, d.status);
$("r-status").innerHTML = options(P_ST, d.st);
$("r-type").innerHTML = options(Object.keys(d.types), d.types);

/* text typed but not saved is never lost without asking */
let dirty = false;
["pform", "rform"].forEach(f => $(f).addEventListener("input", () => { dirty = true; }));
const leave = () => !dirty || confirm("Des changements ne sont pas enregistrés. Continuer sans les garder ?");
addEventListener("beforeunload", e => { if (dirty) e.preventDefault(); });

/* ---------- files ---------- */
async function loadFiles(){
  const [p, n] = await Promise.all([client.from("projects").select("*").order("created_at", {ascending:false}), client.from("project_notes").select("project_id,note")]);
  if (p.error || n.error) throw p.error || n.error;
  /* a file changed before payment has versions (ELK-XXXXX_2): only the last one is shown */
  const ver = r => { const [b, k] = r.ref.split("_"); return [b, +(k || 1)]; };
  projects = p.data.filter(r => r.status !== "pending" || !p.data.some(x => ver(x)[0] === ver(r)[0] && ver(x)[1] > ver(r)[1]));
  notes = Object.fromEntries(n.data.map(x => [x.project_id, x.note]));
}
function renderFiles(){
  const q = $("q").value.trim().toLowerCase(), s = $("fStatus").value;
  const list = projects.filter(p => (!s || p.status === s) && (!q || [p.venue, p.person, p.email, p.phone, p.ref, p.city].join(" ").toLowerCase().includes(q)));
  $("plist").innerHTML = list.map(p => `<li><button type="button" data-id="${esc(p.id)}" aria-current="${p === cur}"><b>${esc(p.venue || p.ref)}</b><small><span class="badge ${esc(p.status)}">${esc(d.status[p.status])}</span></small><small>${esc(p.person || "")} · ${esc(fmtDate(p.created_at))}</small></button></li>`).join("");
  $("plist").querySelectorAll("button").forEach(b => b.onclick = () => { if (leave()) { openFile(projects.find(p => p.id === b.dataset.id)); reach($("detail")); } });
  $("none").hidden = list.length > 0;
}
async function openFile(p){
  cur = p; dirty = false; renderFiles(); $("detail").hidden = !p; if (!p) return;
  const c = PLAN.clean(p.config), L = PLAN.layout(c), tel = String(p.phone || "").replace(/[^\d+]/g, "");
  const rows = [["Client", esc(p.person || "")], ["Téléphone", `<a href="tel:${esc(tel)}">${esc(p.phone || "")}</a>`], ["E-mail", `<a href="mailto:${esc(p.email || "")}">${esc(p.email || "")}</a>`],
    ["Ville", esc([p.city, p.country && countryName(p.country, "fr")].filter(Boolean).join(", "))], [d.c1, esc(d.typeNames[c.type])], [d.qSpace, esc(d.recapSpace(c.length, c.width, L.area) + (c.terrace ? ` + terrasse ${L.terraceArea} m²` : ""))],
    ...(c.type === "cloud" ? [] : [[d.fCovers, esc(d.covers(c.covers))], [d.fKitchen, esc(c.kitchen === "open" ? d.kitchenOpen : d.kitchenClosed)]]), [d.fStyle, esc(d.styles[c.style])],
    [d.c3, esc(c.services.map(s => d.services[s][0]).join(", ") || d.svcNone)], ["Total", esc(money(+p.total))]];
  $("dbody").innerHTML = `<h2>${esc(p.venue || p.ref)}</h2><p class="note" style="margin:6px 0 0">${esc(p.ref)} · créé le ${esc(fmtDate(p.created_at))}</p><ul class="recap">${rows.map(([a, b]) => `<li><span>${esc(a)}</span><span>${b}</span></li>`).join("")}</ul>`;
  $("p-status").value = p.status; $("p-date").value = p.visit_date || ""; $("p-slot").value = p.visit_slot || "";
  $("p-note").value = p.chef_note || ""; $("p-private").value = notes[p.id] || ""; $("p-msg").textContent = "";
  if (viewer === null) try { viewer = (await import("./alk3d.js?v=14")).createViewer($("stage3d")); } catch (e) { viewer = false; $("noGl").hidden = false; }
  if (viewer && cur === p) viewer.update(L);
}
const busy = async (form, msg, job) => {
  const b = form.querySelector("[type=submit]"); b.disabled = true; $(msg).textContent = "Enregistrement…";
  try { await job(); $(msg).textContent = "Enregistré."; } catch (e) { $(msg).textContent = FAIL; }
  b.disabled = false;
};
$("pform").addEventListener("submit", e => {
  e.preventDefault(); const p = cur, v = {status:$("p-status").value, chef_note:$("p-note").value.trim(), visit_date:$("p-date").value || null, visit_slot:$("p-slot").value}, priv = $("p-private").value.trim();
  busy(e.target, "p-msg", async () => {
    const {error} = await client.rpc("admin_update_project", {p_id:p.id, p_status:v.status, p_chef_note:v.chef_note, p_private_note:priv, p_date:v.visit_date, p_slot:v.visit_slot});
    if (error) throw error;
    Object.assign(p, v); notes[p.id] = priv; if (cur === p) dirty = false; renderFiles();
  });
});
$("q").oninput = $("fStatus").onchange = renderFiles;
$("toMap").onclick = () => {
  if (!leave()) return;
  const p = cur, k = Object.keys(CITIES).find(c => T.en.cities[c] === p.city), type = {cafe:"cafe", hotel:"hotel"}[p.config.type] || "restaurant";
  tab("places");
  openPlace({name:p.venue || "", type, status:{progress:"progress", done:"done"}[p.status] || "open", location:k ? d.cities[k] : p.city || "", visible:true, ...(k ? {lat:CITIES[k][0], lng:CITIES[k][1]} : {})});
  $("r-msg").textContent = k ? "La position est le centre de la ville : mettez l’adresse exacte, puis enregistrez." : "Ajoutez la position, puis enregistrez."; reach($("rform"));
};

/* ---------- restaurants on the map ---------- */
async function loadPlaces(){ const {data, error} = await client.from("places").select("*").order("id"); if (error) throw error; places = data; }
function renderPlaces(){
  $("rlist").innerHTML = places.map(p => `<li><button type="button" data-id="${p.id}" aria-current="${!!place && p.id === place.id}"><b>${esc(p.name)}</b><small><span class="badge ${esc(p.status)}">${esc(d.st[p.status])}</span></small><small>${esc(p.location || d.areas[p.area] || "Sans adresse")}${p.visible ? "" : " · masqué"}</small></button></li>`).join("");
  $("rlist").querySelectorAll("button").forEach(b => b.onclick = () => { if (leave()) { openPlace(places.find(p => p.id === +b.dataset.id)); reach($("rform")); } });
}
function openPlace(p){
  place = p; dirty = false; renderPlaces();
  $("r-title").textContent = p.id ? p.name : "Nouveau restaurant";
  $("r-name").value = p.name || ""; $("r-status").value = p.status || "open"; $("r-type").value = p.type || "restaurant";
  $("r-location").value = p.location || ""; $("r-location").placeholder = d.areas[p.area] || "Zamalek, Le Caire";
  $("r-pos").value = p.lat == null || p.lng == null ? "" : `${p.lat}, ${p.lng}`;
  $("r-map").value = p.map || ""; $("r-ig").value = p.ig || ""; $("r-fr").value = p.description_fr || ""; $("r-en").value = p.description_en || ""; $("r-ar").value = p.description_ar || "";
  $("r-visible").checked = p.visible !== false; $("e-pos").textContent = $("r-msg").textContent = "";
}
/* on a phone the form is under the list: go to it */
const reach = el => { if (innerWidth <= 900) scrollTo({top:el.getBoundingClientRect().top + scrollY - 90, behavior:"smooth"}); };
const blank = () => ({visible:true});
$("newPlace").onclick = () => { if (leave()) { openPlace(blank()); reach($("rform")); $("r-name").focus({preventScroll:true}); } };
$("rform").addEventListener("submit", e => {
  e.preventDefault(); const p = place, pos = $("r-pos").value.trim(), m = pos.match(/^\(?\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*\)?$/);
  const ok = !pos || (m && Math.abs(m[1]) <= 90 && Math.abs(m[2]) <= 180);
  $("e-pos").textContent = ok ? "" : "Mettez deux nombres séparés par une virgule, comme 30.0568, 31.2261."; if (!ok) return $("r-pos").focus();
  const v = {name:$("r-name").value.trim(), status:$("r-status").value, type:$("r-type").value, location:$("r-location").value.trim(), lat:pos ? +m[1] : null, lng:pos ? +m[2] : null, map:$("r-map").value.trim(), ig:$("r-ig").value.trim(),
    description_fr:$("r-fr").value.trim(), description_en:$("r-en").value.trim(), description_ar:$("r-ar").value.trim(), visible:$("r-visible").checked};
  busy(e.target, "r-msg", async () => {
    const t = client.from("places"), {data, error} = await (p.id ? t.update(v).eq("id", p.id) : t.insert(v)).select().single();
    if (error) throw error;
    if (p.id) Object.assign(p, data); else places.push(data);
    if (place === p) openPlace(p.id ? p : data); else renderPlaces();
  });
});

function tab(k){ document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === k)); $("files").hidden = k !== "files"; $("places").hidden = k !== "places"; }
document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => { if (b.getAttribute("aria-pressed") !== "true" && leave()) { dirty = false; tab(b.dataset.tab); b.dataset.tab === "files" ? openFile(cur) : openPlace(place && place.id ? place : places[0] || blank()); } });
$("logout").onclick = async () => { if (!leave()) return; dirty = false; await client.auth.signOut(); location.href = "espace.html"; };

/* ---------- entrance ---------- */
try {
  client = await sb();
  const session = client && (await client.auth.getSession()).data.session;
  if (!session) gate(`Connectez-vous d’abord dans <a href="espace.html?lang=fr">l’espace client</a>, puis cliquez sur « Administration ».`);
  else {
    $("topActs").hidden = false;
    const r = await client.rpc("is_admin"); if (r.error) throw r.error;
    if (r.data !== true) gate(`Le compte ${esc(session.user.email)} n’a pas accès à cette page.`);
    else {
      await Promise.all([loadFiles(), loadPlaces()]);
      $("lead").textContent = `Connecté : ${session.user.email}`; $("gate").hidden = true; $("app").hidden = false;
      renderPlaces(); openFile(projects[0] || null);
    }
  }
} catch (e) { gate("Impossible de charger la page. Vérifiez votre connexion et rechargez."); }
