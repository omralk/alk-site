/* Text of the privacy page. Each section: [title, paragraph or list of points]. */
const LEGAL = {
en:[
  ["Who we are", "This site is run by ALK Hospitality & Development. To ask a question about your data, write to us on Instagram: @elkhaldy_hospitality."],
  ["What you send us", ["When you open a file: the name of your venue, country, city, your name, phone, email, the details of your project and the visit date you choose.", "When you create an account: your email, your name and a password. We cannot read your password.", "We use this information to study your file, contact you, organise the visit and let you follow your project."]],
  ["Payment", "Payment takes place on Revolut's own page. This site never sees or stores your card number."],
  ["What stays in your browser", ["Your language and your answer to the cookie notice.", "The draft of your project and, without an account, the projects you have composed.", "Your sign-in, if you have an account.", "These items are needed for the site to work, so they do not require your agreement. You can erase them in your browser settings."]],
  ["Services that receive data", ["Formspree sends us your file by email.", "Supabase stores accounts and projects.", "Revolut handles payments.", "GitHub (hosting), Google Fonts (typefaces) and jsDelivr (map and 3D code) receive your IP address when a page loads.", "Some of these services may process data outside your country."]],
  ["Audience measurement", ""],
  ["Your rights", "You can ask to see, correct or delete your data, or object to its use. In the European Union, you can also complain to your data protection authority (in France, the CNIL)."]
],
fr:[
  ["Qui sommes-nous", "Ce site est édité par ALK Hospitality & Development. Pour toute question sur vos données, écrivez-nous sur Instagram : @elkhaldy_hospitality."],
  ["Ce que vous nous envoyez", ["Quand vous ouvrez un dossier : le nom de votre établissement, le pays, la ville, votre nom, votre téléphone, votre e-mail, les détails du projet et la date de visite choisie.", "Quand vous créez un compte : votre e-mail, votre nom et un mot de passe. Nous ne pouvons pas lire votre mot de passe.", "Ces informations servent à étudier votre dossier, vous contacter, organiser la visite et vous permettre de suivre votre projet."]],
  ["Paiement", "Le paiement se fait sur la page de Revolut. Ce site ne voit et n’enregistre jamais votre numéro de carte."],
  ["Ce qui reste dans votre navigateur", ["Votre langue et votre réponse au bandeau cookies.", "Le brouillon de votre projet et, sans compte, les projets que vous avez composés.", "Votre connexion, si vous avez un compte.", "Ces éléments sont nécessaires au fonctionnement du site et ne demandent donc pas votre accord. Vous pouvez les effacer dans les réglages de votre navigateur."]],
  ["Services qui reçoivent des données", ["Formspree nous transmet votre dossier par e-mail.", "Supabase conserve les comptes et les projets.", "Revolut gère les paiements.", "GitHub (hébergement), Google Fonts (polices) et jsDelivr (code de la carte et de la 3D) reçoivent votre adresse IP au chargement d’une page.", "Certains de ces services peuvent traiter des données hors de votre pays."]],
  ["Mesure d’audience", ""],
  ["Vos droits", "Vous pouvez demander à voir, corriger ou supprimer vos données, ou vous opposer à leur utilisation. Dans l’Union européenne, vous pouvez aussi saisir votre autorité de protection des données (en France, la CNIL)."]
],
ar:[
  ["من نحن", "تدير هذا الموقع ALK للضيافة والتطوير. لأي سؤال عن بياناتك، راسلنا على إنستغرام: ‎@elkhaldy_hospitality"],
  ["ما ترسله إلينا", ["عند فتح ملف: اسم المكان والدولة والمدينة واسمك وهاتفك وبريدك الإلكتروني وتفاصيل المشروع وموعد الزيارة الذي تختاره.", "عند إنشاء حساب: بريدك الإلكتروني واسمك وكلمة مرور. لا يمكننا قراءة كلمة مرورك.", "نستخدم هذه المعلومات لدراسة ملفك والتواصل معك وتنظيم الزيارة وتمكينك من متابعة مشروعك."]],
  ["الدفع", "يتم الدفع على صفحة Revolut نفسها. لا يرى هذا الموقع رقم بطاقتك ولا يحفظه أبدًا."],
  ["ما يبقى في متصفحك", ["لغتك وإجابتك عن إشعار ملفات تعريف الارتباط.", "مسودة مشروعك، والمشاريع التي صمّمتها إن لم يكن لديك حساب.", "تسجيل دخولك إن كان لديك حساب.", "هذه العناصر ضرورية لعمل الموقع، لذلك لا تتطلب موافقتك. يمكنك مسحها من إعدادات متصفحك."]],
  ["خدمات تستلم بيانات", ["Formspree: ترسل إلينا ملفك بالبريد الإلكتروني.", "Supabase: تحفظ الحسابات والمشاريع.", "Revolut: تدير المدفوعات.", "GitHub (الاستضافة) وGoogle Fonts (الخطوط) وjsDelivr (كود الخريطة والتصوّر ثلاثي الأبعاد): تستلم عنوان IP الخاص بك عند تحميل الصفحة.", "قد تعالج بعض هذه الخدمات البيانات خارج بلدك."]],
  ["قياس الزيارات", ""],
  ["حقوقك", "يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها، أو الاعتراض على استخدامها. وفي الاتحاد الأوروبي، يمكنك أيضًا تقديم شكوى إلى هيئة حماية البيانات في بلدك (في فرنسا: CNIL)."]
]};
/* the audience paragraph follows the real setting */
const AUDIENCE = {
  en:["This site does not measure its audience and sets no advertising or tracking cookie.", "If you accept, Google Analytics sets cookies (_ga) to count visits. If you refuse, nothing is loaded. You can change your choice with the button below."],
  fr:["Ce site ne mesure pas son audience et ne dépose aucun cookie publicitaire ou de suivi.", "Si vous acceptez, Google Analytics dépose des cookies (_ga) pour compter les visites. Si vous refusez, rien n’est chargé. Vous pouvez changer d’avis avec le bouton ci-dessous."],
  ar:["لا يقيس هذا الموقع زياراته ولا يضع أي ملفات تعريف ارتباط للإعلانات أو التتبّع.", "إذا وافقت، يضع Google Analytics ملفات تعريف ارتباط (_ga) لعدّ الزيارات. وإذا رفضت، لا يُحمَّل شيء. يمكنك تغيير اختيارك بالزر أدناه."]
};
CONTENT.then(() => initLang(() => {
  $("legal").innerHTML = LEGAL[LANG].map(([h, b]) => { b = b || AUDIENCE[LANG][SETTINGS.GA_ID ? 1 : 0]; return `<h2>${esc(h)}</h2>` + (Array.isArray(b) ? `<ul>${b.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p>${esc(b)}</p>`); }).join("");
}));
