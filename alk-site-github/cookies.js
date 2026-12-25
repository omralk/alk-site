/* Cookie notice and footer links, on every page.
   Without Google Analytics (Réglages > Google Analytics empty) the site only uses storage it needs to work: the notice informs.
   With it, the notice asks, and nothing is loaded before "Accept". */
Object.assign(T.en, {
  ckTitle:"Cookies",ckManage:"Cookies",pvLink:"Privacy",pvTitle:"Privacy and cookies",
  ckInfo:"This site only keeps what it needs to work in your browser: your language, your project and your sign-in. No advertising, no tracking.",
  ckAsk:"With your agreement, we use Google Analytics cookies to count visits and improve this site. You can change your mind at any time from the bottom of the page.",
  ckOk:"Understood",ckYes:"Accept",ckNo:"Refuse",
  pvForm:"Your details are used to study your file and contact you."
});
Object.assign(T.fr, {
  ckTitle:"Cookies",ckManage:"Cookies",pvLink:"Confidentialité",pvTitle:"Confidentialité et cookies",
  ckInfo:"Ce site garde dans votre navigateur uniquement ce qui lui est nécessaire : votre langue, votre projet et votre connexion. Aucune publicité, aucun suivi.",
  ckAsk:"Avec votre accord, nous utilisons les cookies de Google Analytics pour compter les visites et améliorer ce site. Vous pouvez changer d’avis à tout moment en bas de page.",
  ckOk:"J’ai compris",ckYes:"Accepter",ckNo:"Refuser",
  pvForm:"Vos informations servent à étudier votre dossier et à vous contacter."
});
Object.assign(T.ar, {
  ckTitle:"ملفات تعريف الارتباط",ckManage:"ملفات تعريف الارتباط",pvLink:"الخصوصية",pvTitle:"الخصوصية وملفات تعريف الارتباط",
  ckInfo:"يحفظ هذا الموقع في متصفحك ما يحتاجه ليعمل فقط: لغتك ومشروعك وتسجيل دخولك. لا إعلانات ولا تتبّع.",
  ckAsk:"بموافقتك، نستخدم ملفات تعريف الارتباط من Google Analytics لعدّ الزيارات وتحسين الموقع. يمكنك تغيير رأيك في أي وقت من أسفل الصفحة.",
  ckOk:"فهمت",ckYes:"أوافق",ckNo:"أرفض",
  pvForm:"نستخدم بياناتك لدراسة ملفك والتواصل معك."
});
{
const KEY = "alk-consent", SIX_MONTHS = 183 * 864e5;
const read = () => { try { const c = JSON.parse(localStorage.getItem(KEY)); return c && Date.now() - c.at < SIX_MONTHS ? c : null; } catch (e) { return null; } };
const save = analytics => { try { localStorage.setItem(KEY, JSON.stringify({at:Date.now(), analytics})); } catch (e) {} };
let box = null, loaded = false;

function analytics(){
  if (loaded) return; loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ dataLayer.push(arguments); };
  gtag("js", new Date()); gtag("config", SETTINGS.GA_ID);
  const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + SETTINGS.GA_ID; document.head.append(s);
}
/* after a refusal, the measurement cookies already set are removed */
function forget(){
  const host = location.hostname.replace(/^www\./, "");
  document.cookie.split(";").map(c => c.split("=")[0].trim()).filter(n => /^_ga/.test(n)).forEach(n => ["", "; domain=." + host].forEach(d => document.cookie = `${n}=; max-age=0; path=/${d}`));
}
function choose(yes){
  save(SETTINGS.GA_ID ? yes : null);
  box.remove(); box = null;
  if (!SETTINGS.GA_ID) return;
  if (yes) return analytics();
  forget(); if (loaded) location.reload();
}
function open(focus){
  if (box) box.remove();
  const ask = !!SETTINGS.GA_ID, d = t(), txt = k => `data-t="${k}">${esc(d[k])}`;
  box = document.createElement("section");
  box.className = "ck"; box.setAttribute("aria-label", d.ckTitle);
  box.innerHTML = `<p><span ${txt(ask ? "ckAsk" : "ckInfo")}</span> <a href="privacy.html" ${txt("pvLink")}</a></p><div>${ask
    ? `<button class="btn ghost" type="button" data-c="0" ${txt("ckNo")}</button><button class="btn ghost" type="button" data-c="1" ${txt("ckYes")}</button>`
    : `<button class="btn ghost" type="button" data-c="0" ${txt("ckOk")}</button>`}</div>`;
  box.querySelectorAll("button").forEach(b => b.onclick = () => choose(b.dataset.c === "1"));
  document.body.append(box);
  if (focus) box.querySelector("button").focus();
}
/* footer: privacy page and cookie choice, reachable from everywhere */
const foot = document.createElement("span");
foot.innerHTML = `<a href="privacy.html" data-t="pvLink">${esc(t().pvLink)}</a> · <button class="flink" type="button" data-cookies data-t="ckManage">${esc(t().ckManage)}</button>`;
(document.querySelector("footer .legal") || document.querySelector("footer .wrap")).append(foot);
document.addEventListener("click", e => { if (e.target.closest("[data-cookies]")) open(true); });
CONTENT.then(() => {
  const c = read();
  if (SETTINGS.GA_ID) c && typeof c.analytics === "boolean" ? c.analytics && analytics() : open(false);
  else if (!c) open(false);
});
}
