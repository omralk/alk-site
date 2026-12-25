CONTENT.then(() => {
const ORDER = ["done", "progress", "open", "own", "tbc"];
const show = {done:true, progress:true, open:true, own:true, tbc:true};
let places = PLACES.slice(), cur = 0;
/* places with confirm:true are shown as "Status to confirm" until confirmed */
const st = p => p.confirm ? "tbc" : p.status;
const inCairo = p => p.lat >= CAIRO.lat0 && p.lat <= CAIRO.lat1 && p.lng >= CAIRO.lng0 && p.lng <= CAIRO.lng1;
/* the demo point is only kept in this browser, and only in demo mode */
if (!LIVE) try { const m = JSON.parse(localStorage.getItem("alk-mine") || "null"); if (m && m.mine) places.push(m); } catch (e) {}

/* ---------- world map: d3 + world-atlas (Natural Earth), zooms from the planet onto Egypt ---------- */
const RIVERS = [{"cls":"eg main","lines":[[[32.8989,24.09],[32.9506,24.47],[32.8697,24.98],[32.6404,25.69],[32.7303,26.16],[32.2494,26.05],[31.7011,26.56],[31.1798,27.18],[30.7506,28.1],[31.1011,29.07],[31.2292,30.05]]]},{"cls":"eg branch","lines":[[[31.2292,30.05],[30.8494,30.6],[30.5506,31.1],[30.4,31.45]],[[31.2292,30.05],[31.3011,30.8],[31.6,31.2],[31.8,31.52]]]},{"cls":"eg lake","lines":[[[32.8989,24.09],[32.7506,23.6],[32.2989,23.0],[31.8,22.4],[31.4562,22.07]]]},{"cls":"ca main","lines":[[[31.25498,29.94002],[31.235,29.97998],[31.22496,30.00999],[31.22204,30.02997],[31.22697,30.04497],[31.22998,30.05997],[31.23299,30.07498],[31.24503,30.10001],[31.25498,30.13002],[31.262,30.177]]]},{"cls":"ca branch","lines":[[[31.22396,30.03999],[31.21401,30.055],[31.21602,30.07],[31.23098,30.08003]]]}];
const LABELS = [["med",28.6,32.55,"eg"],["red",35.6,25.2,"eg"],["sinai",33.8,29.5,"eg"],["nile",31.6,26.6,"eg"],["pyr",31.11056,29.95747,"ca"],["zam",31.13246,30.08856,"ca"],["dt",31.2474,30.0017,"ca"],["hel",31.3514,30.12962,"ca"],["nc",31.42439,29.96537,"ca"],["zay",30.98649,29.9938,"ca"],["nile",31.25105,29.95195,"ca"]];
const WORLD_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json";
/* countries that hold at least one place are highlighted on the map */
const W = 960, H = 560;
const BOUNDS = {egypt:[[24.7, 22], [36.9, 31.7]], cairo:[[CAIRO.lng0, CAIRO.lat0], [CAIRO.lng1, CAIRO.lat1]]};
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let ready = false, proj, svgSel, zoom, tr = {k:1, x:0, y:0}, kEg = 20, kCa = 300;
const mid = () => Math.sqrt(kEg * kCa);
const viewOf = k => k < kEg * .5 ? "world" : k < mid() ? "egypt" : "cairo";

function boxTransform(b, maxK){
  const [x0, y0] = proj([b[0][0], b[1][1]]), [x1, y1] = proj([b[1][0], b[0][1]]);
  const k = Math.min(maxK || Infinity, .9 / Math.max((x1 - x0) / W, (y1 - y0) / H));
  return d3.zoomIdentity.translate(W / 2 - k * (x0 + x1) / 2, H / 2 - k * (y0 + y1) / 2).scale(k);
}
function goTo(transform, dur){ if (ready) svgSel.transition().duration(reduce ? 0 : dur).call(zoom.transform, transform); }
function zoomView(v, dur = 1400){ if (ready) goTo(v === "world" ? d3.zoomIdentity : boxTransform(BOUNDS[v]), dur); }
function zoomPoint(p, k, dur = 1200){ if (!ready || p.noPin) return; const [x, y] = proj([p.lng, p.lat]); k = Math.max(tr.k, k); goTo(d3.zoomIdentity.translate(W / 2 - k * x, H / 2 - k * y).scale(k), dur); }

async function initMap(){
  try {
    if (!window.d3 || !window.topojson) throw new Error("map libraries missing");
    const topo = await (await fetch(WORLD_URL)).json();
    const world = topojson.feature(topo, topo.objects.countries);
    proj = d3.geoNaturalEarth1().fitExtent([[8, 8], [W - 8, H - 8]], {type:"Sphere"});
    const path = d3.geoPath(proj), zl = d3.select("#zl");
    zl.select("#sphere").attr("d", path({type:"Sphere"}));
    zl.select("#countries").selectAll("path").data(world.features).join("path").attr("class", f => "country" + (places.some(p => !p.noPin && d3.geoContains(f, [p.lng, p.lat])) ? " has" : "")).attr("d", path);
    zl.select("#rivers").selectAll("path").data(RIVERS).join("path").attr("class", r => "river " + r.cls).attr("d", r => path({type:"MultiLineString", coordinates:r.lines}));
    kEg = boxTransform(BOUNDS.egypt).k; kCa = boxTransform(BOUNDS.cairo).k;
    zoom = d3.zoom().scaleExtent([1, kCa * 3]).translateExtent([[-W * .1, -H * .1], [W * 1.1, H * 1.1]])
      /* page scroll stays page scroll: wheel zooms only with Ctrl/⌘ (or a trackpad pinch), touch needs two fingers */
      .filter(e => e.type === "wheel" ? (e.ctrlKey || e.metaKey) : e.type.startsWith("touch") ? e.touches.length > 1 : !e.button)
      .on("zoom", e => { tr = e.transform; zl.attr("transform", tr); place(); })
      .on("end", () => {
        /* highlight World / Egypt / Greater Cairo only when the map is really showing that place */
        const [lng, lat] = proj.invert([(W / 2 - tr.x) / tr.k, (H / 2 - tr.y) / tr.k]), v = viewOf(tr.k);
        const inside = b => lng >= b[0][0] && lng <= b[1][0] && lat >= b[0][1] && lat <= b[1][1];
        const on = v === "world" || inside(BOUNDS[v]) ? v : "";
        document.querySelectorAll(".view").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === on));
      });
    svgSel = d3.select("#map").call(zoom);
    $("map").style.touchAction = "pan-y";
    ready = true; renderLabels(); place();
    /* start on the whole planet, then fly to Egypt, where most points are today */
    if (reduce) zoomView("egypt", 0); else setTimeout(() => zoomView("egypt", 2800), 700);
  } catch (e) { $("mapFail").hidden = false; }
}
function renderLabels(){
  if (!ready) return; const d = t();
  $("labels").innerHTML = LABELS.map(([key, lng, lat, g], n) => `<span class="geo-l" data-n="${n}" data-g="${g}">${esc(d.geo[key])}</span>`).join("");
  place();
}
function screen(p){ const s = $("stage").clientWidth / W, [x, y] = proj([p.lng, p.lat]); return [(x * tr.k + tr.x) * s, (y * tr.k + tr.y) * s]; }
function place(){
  if (!ready) return;
  const d = t(), k = tr.k, sw = $("stage").clientWidth, sh = $("stage").clientHeight, m = mid();
  const showG = g => g === "eg" ? (k >= kEg * .5 && k < m) : k >= m;
  d3.selectAll(".river.eg").attr("display", k < m ? null : "none");
  d3.selectAll(".river.ca").attr("display", k >= m ? null : "none");
  document.querySelectorAll(".geo-l").forEach(el => { const L = LABELS[+el.dataset.n], [x, y] = screen({lng:L[1], lat:L[2]}); el.hidden = !showG(L[3]); el.style.left = x + "px"; el.style.top = y + "px"; });
  /* below the Cairo zoom, pins closer than 26px are grouped; a group zooms in when clicked */
  const vis = places.map((p, i) => ({p, i})).filter(o => show[st(o.p)] && !o.p.noPin).map(o => ({...o, xy:screen(o.p)}));
  const groups = [];
  /* from the Greater Cairo zoom on, every point is shown on its own */
  const radius = k >= m ? 0 : 26;
  vis.forEach(o => { const g = radius && groups.find(g => Math.hypot(g.xy[0] - o.xy[0], g.xy[1] - o.xy[1]) < radius); g ? g.m.push(o) : groups.push({xy:o.xy, m:[o]}); });
  const labels = k >= m && sw > 600;
  $("pins").innerHTML = groups.filter(g => g.xy[0] > -30 && g.xy[0] < sw + 30 && g.xy[1] > -30 && g.xy[1] < sh + 30).map((g, n) => {
    if (g.m.length === 1) return pinHtml(g.m[0].p, g.m[0].i, g.xy[0], g.xy[1], labels);
    const sts = ORDER.filter(s => g.m.some(o => st(o.p) === s)), allCairo = g.m.every(o => inCairo(o.p));
    /* grouped points: just a dot, no label box; clicking it zooms in */
    return `<button class="cluster mini" type="button" data-g="${n}" style="left:${g.xy[0]}px;top:${g.xy[1]}px" aria-label="${allCairo ? d.cluster(g.m.length) : g.m.length}"><span class="m ${sts[0]}" aria-hidden="true"></span></button>`;
  }).join("");
  const shown = groups.filter(g => g.xy[0] > -30 && g.xy[0] < sw + 30 && g.xy[1] > -30 && g.xy[1] < sh + 30);
  document.querySelectorAll("#pins .pin").forEach(b => { const i = +b.dataset.i; b.onclick = () => card(i, true); b.onmouseenter = () => card(i, false); b.onfocus = () => card(i, true); });
  document.querySelectorAll("#pins .cluster").forEach(b => b.onclick = () => {
    if (viewOf(tr.k) === "world" && shown[+b.dataset.g].m.every(o => inCairo(o.p))) return zoomView("egypt", 2000);
    const ps = shown[+b.dataset.g].m.map(o => o.p), lng = ps.map(p => p.lng), lat = ps.map(p => p.lat);
    const pad = .02, box = [[Math.min(...lng) - pad, Math.min(...lat) - pad], [Math.max(...lng) + pad, Math.max(...lat) + pad]];
    goTo(boxTransform(box, kCa * 2), 1400);
  });
  $("noPins").hidden = vis.length > 0;
}
function pinHtml(p, i, x, y, label){
  const d = t(), s = st(p);
  return `<button class="pin ${s}${p.mine ? " mine" : ""} ${p.lab || "r"}" data-i="${i}" type="button" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" aria-label="${esc(p.name)}, ${esc(where(p))}, ${d.st[s]}" aria-pressed="${i === cur}"><span class="m ${s}"></span>${label ? `<b>${esc(p.name)}</b>` : ""}</button>`;
}

function where(p){ const d = t(); return p.location ? p.location : p.area && d.areas[p.area] ? d.areas[p.area] : p.area ? d.areas[p.area] : p.city ? d.cities[p.city] : p.cityName ? `${p.cityName}, ${countryName(p.country, LANG)}` : d.noAddr; }
function card(i, announce){
  cur = i; const d = t(), p = places[i], s = st(p);
  const c = $("card");
  c.setAttribute("aria-live", announce ? "polite" : "off");
  const desc = p["description_" + LANG] || p.description_en || p.description_fr || "";
  const work = desc ? esc(desc) : p.status === "own" ? d.ownLine : p.mine ? (p.date ? `${d.fDate}: ${esc(p.date)} · ${esc(p.slot)}` : "") : d.workTbc;
  c.innerHTML = `${p.photo ? `<div class="card-ph"><img src="${esc(p.photo)}" alt=""></div>` : ""}<div class="top"><span class="m ${s}" aria-hidden="true"></span><span>${d.st[s]}</span></div>
    <h2>${esc(p.name)}</h2><p class="city">${esc(where(p))} · ${d.types[p.type]}</p>
    <p class="work">${work}</p>
    ${p.noPin && !p.mine ? `<span class="flag">${d.noAddr}</span>` : ""}
    <p style="margin:12px 0 0;display:flex;gap:18px;flex-wrap:wrap">${p.map ? `<a href="${esc(p.map)}">${d.gmaps}</a>` : ""}${p.ig ? `<a href="${esc(p.ig)}">${d.visitIg}</a>` : ""}</p>`;
  document.querySelectorAll(".pin").forEach(b => b.setAttribute("aria-pressed", +b.dataset.i === i));
  document.querySelectorAll("#list button").forEach(b => b.setAttribute("aria-current", +b.dataset.i === i));
}
function renderMap(){
  const d = t();
  $("legend").innerHTML = ORDER.filter(s => s !== "tbc" || places.some(p => st(p) === "tbc")).map(s => `<button type="button" data-s="${s}" aria-pressed="${show[s]}"><span class="m ${s}" aria-hidden="true"></span>${d.st[s]} <b>${places.filter(p => st(p) === s).length}</b></button>`).join("");
  $("list").innerHTML = places.map((p, i) => show[st(p)] ? `<li><button type="button" data-i="${i}" aria-current="false"><span class="m ${st(p)}" aria-hidden="true"></span>${esc(p.name)}<small${p.noPin && !p.mine ? ' class="tbc"' : ""}>${esc(p.noPin && !p.mine ? d.noAddr : where(p).split(/[,،]/)[0])}</small></button></li>` : "").join("");
  document.querySelectorAll("#list button").forEach(b => b.onclick = () => { const i = +b.dataset.i, p = places[i]; zoomPoint(p, inCairo(p) ? kCa : kEg * 2); card(i, true); });
  document.querySelectorAll("#legend button").forEach(b => b.onclick = () => { show[b.dataset.s] = !show[b.dataset.s]; if (!ORDER.some(s => show[s])) show[b.dataset.s] = true; renderMap(); });
  if (!show[st(places[cur])]) { const k = places.findIndex(p => show[st(p)]); if (k > -1) cur = k; }
  $("zin").setAttribute("aria-label", d.zoomIn); $("zin").title = d.zoomIn;
  $("zout").setAttribute("aria-label", d.zoomOut); $("zout").title = d.zoomOut;
  renderLabels(); place();
  card(cur, false);
}
document.querySelectorAll(".view").forEach(b => b.addEventListener("click", () => zoomView(b.dataset.v)));
$("zin").onclick = () => { if (ready) svgSel.transition().duration(reduce ? 0 : 400).call(zoom.scaleBy, 2); };
$("zout").onclick = () => { if (ready) svgSel.transition().duration(reduce ? 0 : 400).call(zoom.scaleBy, .5); };
new ResizeObserver(() => place()).observe($("stage"));
initMap();

initLang(renderMap);

});
