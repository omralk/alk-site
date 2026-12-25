{
// seeded scatter for zaatar specks, chickpeas and koshari
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const NS = "http://www.w3.org/2000/svg";
const add = (g, tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); g.appendChild(e); return e; };
const scatter = (id, cx, cy, r, n, fn) => { const g = document.getElementById(id); for (let i = 0; i < n; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r; fn(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, i); } };
scatter("zaatar", 132, 132, 52, 46, (g, x, y, i) => { const a = rnd() * 6.283; add(g, "path", {d:`M${x.toFixed(1)},${y.toFixed(1)} l${(Math.cos(a)*4).toFixed(1)},${(Math.sin(a)*4).toFixed(1)}`, style:`--t:${(1.8 + i * .03).toFixed(2)}s;--dur:.4s`}); });
scatter("chick", 300, 312, 90, 9, (g, x, y, i) => { if (Math.hypot(x - 300, y - 312) < 46) return; add(g, "circle", {cx:x.toFixed(1), cy:y.toFixed(1), r:7, style:`--t:${(3 + i * .1).toFixed(2)}s;--dur:.6s`}); add(g, "path", {class:"thin", d:`M${(x-3).toFixed(1)},${(y-2).toFixed(1)} c2,3 5,3 6,0`, style:`--t:${(3.2 + i * .1).toFixed(2)}s;--dur:.4s`}); });
scatter("kosh", 470, 478, 50, 26, (g, x, y, i) => { const a = rnd() * 6.283; if (i % 3 === 0) add(g, "circle", {cx:x.toFixed(1), cy:y.toFixed(1), r:2.6, style:`--t:${(3 + i * .04).toFixed(2)}s;--dur:.3s`}); else add(g, "path", {d:`M${x.toFixed(1)},${y.toFixed(1)} q${(Math.cos(a)*6).toFixed(1)},${(Math.sin(a)*6-4).toFixed(1)} ${(Math.cos(a)*12).toFixed(1)},${(Math.sin(a)*12).toFixed(1)}`, style:`--t:${(2.8 + i * .04).toFixed(2)}s;--dur:.5s`}); });
document.querySelectorAll("#lines path, #lines circle").forEach(e => e.setAttribute("pathLength", "1"));
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.getElementById("draw").classList.add("anim");

const PLATES = ["dish0", "dish1", "dish2", "dish3", "sweet0", "sweet1", "sweet2", "sweet3"];
const PRESS = ["https://www.leparisien.fr/culture-loisirs/sortir-region-parisienne/taste-of-paris-trois-grands-chefs-nous-racontent-leur-plat-signature-08-05-2019-8067891.php", "https://www.academiedugout.fr/chefs/mohammad-elkhaldy_117486"];
function render(){
  const d = t();
  $("diffs").innerHTML = d.diffs.map(x => `<div><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></div>`).join("");
  /* story photographs come from content/gallery.json; they are laid out in rows of three */
  $("frames").hidden = !GALLERY.length;
  if (!$("frames").dataset.built) {
    $("frames").innerHTML = GALLERY.map((g, i) => `<figure class="f${i % 3 + 1}" style="--r:${Math.floor(i / 3)}"><div class="ph"><img src="${esc(g.image)}" alt="" loading="lazy" decoding="async"></div></figure>`).join("");
    $("frames").dataset.built = "1";
  }
  document.querySelectorAll("#frames img").forEach((im, n) => im.alt = GALLERY[n]["alt_" + LANG] || GALLERY[n].alt_en || "");
  $("storyList").innerHTML = d.story.map(x => `<li><b>${esc(x[0])}</b><p>${esc(x[1])}</p></li>`).join("");
  $("svc").innerHTML = d.svc.map(x => `<li><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></li>`).join("");
  $("method").innerHTML = d.method.map(x => `<li><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></li>`).join("");
  $("concepts").innerHTML = d.concepts.map(x => `<li><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></li>`).join("");
  $("cases").innerHTML = d.work.map(x => `<li><h3>${esc(x[0])}</h3><b>${esc(x[1])}</b><p>${esc(x[2])}</p></li>`).join("");
  $("arch").innerHTML = d.archive.map(x => `<figure><div class="im"><img src="img/work/${x[0]}.jpg" width="1000" height="836" alt="" loading="lazy" decoding="async"></div><figcaption>${esc(x[1])}<small>${esc(x[2])}</small></figcaption></figure>`).join("");
  $("plates").innerHTML = PLATES.map(p => `<div class="im"><img src="img/work/${p}.jpg" width="640" height="1113" alt="${esc(d.dishAlt)}" loading="lazy" decoding="async"></div>`).join("");
  $("press").innerHTML = d.press.map((x, i) => `<li><a href="${PRESS[i]}" target="_blank" rel="noopener"><h3>${esc(x[0])}</h3><small>${esc(x[1])} · ${esc(x[2])}</small><span>${esc(d.readPress)}</span></a></li>`).join("");
  const cls = ["open", "progress", "done"];
  const words = d.ticker.map(w => `<span>${esc(w)}<i></i></span>`).join("");
  $("ticker").innerHTML = words;
  $("steps").innerHTML = d.joinSteps.map((x, i) => `<li><h3><span class="mk ${cls[i]}" aria-hidden="true"></span>${esc(x[0])}</h3><p>${esc(x[1])}</p></li>`).join("");
}
CONTENT.then(() => initLang(render));
}
