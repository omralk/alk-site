/* Texts of the project configurator (projet.html) and the client area (espace.html), in EN / FR / AR. */
Object.assign(T.en, {
  cfgKicker:"Your project, drawn live",
  cfgH1:"Compose your project",
  cfgLead:"Choose your project, give us the real size of your space, and see a first sketch of it come to life. You then open your file for the services you choose.",
  c1:"Project",c2:"Space",c3:"Services",c4:"Details",c5:"Payment",c6:"Visit",
  qType:"What are you creating?",
  signName:"YOUR NAME",typeNames:{restaurant:"Restaurant",cafe:"Café",hotel:"Hotel restaurant",lounge:"Bar and lounge",cloud:"Delivery kitchen",catering:"Catering and events"},
  typeDesc:{restaurant:"Dining room and kitchen, from bistro to fine dining.",cafe:"Coffee, pastry and light dishes, with a counter.",hotel:"Restaurant, bar and breakfast for a hotel.",lounge:"Cocktails, small plates and low seating.",cloud:"A kitchen made for delivery and take-away.",catering:"A production kitchen and space for events."},
  qSpace:"Your space",fLength:"Length (m)",fWidth:"Width (m)",fHeight:"Ceiling height (m)",fCovers:"Covers wanted",
  fStyle:"Atmosphere",styles:{levant:"Levantine warmth",contemporary:"Contemporary",mediterranean:"Mediterranean",deco:"Art deco"},
  fKitchen:"Kitchen",kitchenOpen:"Open onto the room",kitchenClosed:"Closed",fTerrace:"Terrace",terraceYes:"With a terrace in front",
  stArea:"Surface",stKitchen:"Kitchen",stDining:"Room",stTerrace:"Terrace",stCap:"Capacity",stSeats:"Seats placed",
  covers:n=>`${n} covers`,
  short:n=>`At the size given, your space comfortably seats about ${n} covers.`,
  proto:"Prototype",svcNone:"None chosen yet",sketchNote:"This 3D is a prototype: we start from it for the rest of your file. The final plan is drawn after our visit. Furniture, people and decor illustrate the idea and are not included in the price.",
  view3d:"3D",viewPlan:"Plan",noGl:"The 3D sketch cannot be shown on this device. Your figures below are still calculated.",
  dragHint:"Drag to turn around the room",
  qServices:"Your services",
  services:{concept:["Concept and positioning","Who the house is for and what it promises."],menu:["Menu and costing","A clear menu, costed dish by dish."],kitchen:["Kitchen design","The flow, the stations and the equipment of the kitchen."],experience:["Guest experience","From the welcome to the bill."],team:["Team and training","Roles, routines and training before opening."],opening:["Opening support","On site with you through opening week."]},
  plus:p=>`+ ${p}`,included:"Included",
  total:"Total to open your file",
  qYou:"Your details",fVenue:"Name of the venue or project",fPhone:"Phone or WhatsApp",fEmail:"Email",fPassword:"Password (at least 8 characters)",
  accountNew:"We create your client area with this email: you follow your file there.",haveAccount:"I already have an account",noAccount:"Create an account instead",
  loggedAs:e=>`Signed in as ${e}`,logout:"Sign out",
  eEmail:"Please add a valid email address.",ePassword:"At least 8 characters.",eAuth:"Wrong email or password.",eExists:"An account already exists with this email. Sign in instead.",eConfirm:"Check your inbox to confirm your email, then sign in from the client area.",
  recap:"Your file",recapSpace:(L,W,a)=>`${L} × ${W} m · ${a} m²`,
  payStep:"Open my file",
  doneClient:"Go to my client area",
  /* client area */
  navClient:"Client area",
  acH1:"Your client area",
  acLead:"Follow your files, see the sketch of your project and the chef's notes.",
  login:"Sign in",signup:"Create my account",forgot:"Forgot your password?",resetSent:"If an account exists for this email, we have just sent you a link.",
  newPass:"New password",savePass:"Save",passSaved:"Your password is saved.",
  hello:n=>`Welcome, ${n}`,myProjects:"Your projects",noProjects:"No project yet.",newProject:"Compose a new project",
  status:{pending:"Awaiting payment",paid:"File opened",visit:"Visit booked",progress:"Project in progress",done:"Completed",cancelled:"Cancelled"},
  chefNote:"A word from the chef",payNow:"Open my file",createdOn:d=>`Created on ${d}`,
  acDemo:"Client accounts are not switched on yet: your projects are kept in this browser only.",
  acLocal:"Kept in this browser",
  loading:"Loading…"
});
Object.assign(T.fr, {
  cfgKicker:"Votre projet, dessiné en direct",
  cfgH1:"Composez votre projet",
  cfgLead:"Choisissez votre projet, donnez-nous les vraies dimensions de votre espace et voyez une première esquisse prendre forme. Vous ouvrez ensuite votre dossier pour les services choisis.",
  c1:"Projet",c2:"Espace",c3:"Services",c4:"Coordonnées",c5:"Paiement",c6:"Visite",
  qType:"Que créez-vous ?",
  signName:"VOTRE NOM",typeNames:{restaurant:"Restaurant",cafe:"Café",hotel:"Restaurant d’hôtel",lounge:"Bar et lounge",cloud:"Cuisine de livraison",catering:"Traiteur et événements"},
  typeDesc:{restaurant:"Une salle et une cuisine, du bistrot à la grande table.",cafe:"Café, pâtisserie et assiettes légères, avec un comptoir.",hotel:"Restaurant, bar et petit-déjeuner pour un hôtel.",lounge:"Cocktails, petites assiettes et assises basses.",cloud:"Une cuisine pensée pour la livraison et la vente à emporter.",catering:"Une cuisine de production et un espace pour vos événements."},
  qSpace:"Votre espace",fLength:"Longueur (m)",fWidth:"Largeur (m)",fHeight:"Hauteur sous plafond (m)",fCovers:"Couverts souhaités",
  fStyle:"Ambiance",styles:{levant:"Chaleur levantine",contemporary:"Contemporaine",mediterranean:"Méditerranéenne",deco:"Art déco"},
  fKitchen:"Cuisine",kitchenOpen:"Ouverte sur la salle",kitchenClosed:"Fermée",fTerrace:"Terrasse",terraceYes:"Avec une terrasse devant",
  stArea:"Surface",stKitchen:"Cuisine",stDining:"Salle",stTerrace:"Terrasse",stCap:"Capacité",stSeats:"Places installées",
  covers:n=>`${n} couverts`,
  short:n=>`Aux dimensions indiquées, votre espace accueille confortablement environ ${n} couverts.`,
  proto:"Prototype",svcNone:"Aucun choisi pour le moment",sketchNote:"Cette 3D est un prototype : nous partons de lui pour la suite de votre dossier. Le plan définitif est dessiné après notre visite. Le mobilier, les personnages et le décor illustrent l’idée et ne sont pas compris dans le prix.",
  view3d:"3D",viewPlan:"Plan",noGl:"L’esquisse 3D ne peut pas s’afficher sur cet appareil. Vos chiffres ci-dessous restent calculés.",
  dragHint:"Faites glisser pour tourner autour de la salle",
  qServices:"Votre accompagnement",
  services:{concept:["Concept et positionnement","À qui s’adresse la maison et ce qu’elle promet."],menu:["Carte et coûts","Une carte claire, chiffrée plat par plat."],kitchen:["Conception de la cuisine","Les flux, les postes et l’équipement de la cuisine."],experience:["Expérience client","De l’accueil à l’addition."],team:["Équipe et formation","Rôles, routines et formation avant l’ouverture."],opening:["Aide à l’ouverture","Sur place avec vous pendant la semaine d’ouverture."]},
  plus:p=>`+ ${p}`,included:"Inclus",
  total:"Total pour ouvrir votre dossier",
  qYou:"Vos coordonnées",fVenue:"Nom de l’établissement ou du projet",fPhone:"Téléphone ou WhatsApp",fEmail:"E-mail",fPassword:"Mot de passe (8 caractères minimum)",
  accountNew:"Nous créons votre espace client avec cet e-mail : vous y suivez votre dossier.",haveAccount:"J’ai déjà un compte",noAccount:"Créer plutôt un compte",
  loggedAs:e=>`Connecté : ${e}`,logout:"Se déconnecter",
  eEmail:"Merci d’indiquer un e-mail valide.",ePassword:"8 caractères minimum.",eAuth:"E-mail ou mot de passe incorrect.",eExists:"Un compte existe déjà avec cet e-mail. Connectez-vous.",eConfirm:"Confirmez votre e-mail depuis votre boîte de réception, puis connectez-vous dans l’espace client.",
  recap:"Votre dossier",recapSpace:(L,W,a)=>`${L} × ${W} m · ${a} m²`,
  payStep:"Ouvrir mon dossier",
  doneClient:"Aller à mon espace client",
  navClient:"Espace client",
  acH1:"Votre espace client",
  acLead:"Suivez vos dossiers, retrouvez l’esquisse de votre projet et les notes du chef.",
  login:"Se connecter",signup:"Créer mon compte",forgot:"Mot de passe oublié ?",resetSent:"Si un compte existe pour cet e-mail, nous venons de vous envoyer un lien.",
  newPass:"Nouveau mot de passe",savePass:"Enregistrer",passSaved:"Votre mot de passe est enregistré.",
  hello:n=>`Bienvenue, ${n}`,myProjects:"Vos projets",noProjects:"Aucun projet pour l’instant.",newProject:"Composer un nouveau projet",
  status:{pending:"En attente de paiement",paid:"Dossier ouvert",visit:"Visite programmée",progress:"Projet en cours",done:"Terminé",cancelled:"Annulé"},
  chefNote:"Le mot du chef",payNow:"Ouvrir mon dossier",createdOn:d=>`Créé le ${d}`,
  acDemo:"Les comptes clients ne sont pas encore activés : vos projets sont gardés dans ce navigateur uniquement.",
  acLocal:"Gardé dans ce navigateur",
  loading:"Chargement…"
});
Object.assign(T.ar, {
  cfgKicker:"مشروعك، مرسومًا أمامك",
  cfgH1:"صمّم مشروعك",
  cfgLead:"اختر مشروعك، وأعطنا المقاسات الحقيقية لمساحتك، وشاهد أول تصوّر له يتشكّل أمامك. ثم تفتح ملفك للخدمات التي اخترتها.",
  c1:"المشروع",c2:"المساحة",c3:"الخدمات",c4:"بياناتك",c5:"الدفع",c6:"الزيارة",
  qType:"ماذا تُنشئ؟",
  signName:"اسم مكانك",typeNames:{restaurant:"مطعم",cafe:"مقهى",hotel:"مطعم فندق",lounge:"بار ولاونج",cloud:"مطبخ توصيل",catering:"ضيافة وفعاليات"},
  typeDesc:{restaurant:"صالة ومطبخ، من البيسترو إلى المطعم الراقي.",cafe:"قهوة وحلويات وأطباق خفيفة، مع كاونتر.",hotel:"مطعم وبار وإفطار لفندق.",lounge:"كوكتيلات وأطباق صغيرة وجلسات منخفضة.",cloud:"مطبخ مصمَّم للتوصيل والطلبات الخارجية.",catering:"مطبخ إنتاج ومساحة لفعالياتك."},
  qSpace:"مساحتك",fLength:"الطول (م)",fWidth:"العرض (م)",fHeight:"ارتفاع السقف (م)",fCovers:"عدد المقاعد المطلوب",
  fStyle:"الأجواء",styles:{levant:"دفء شامي",contemporary:"معاصر",mediterranean:"متوسطي",deco:"آرت ديكو"},
  fKitchen:"المطبخ",kitchenOpen:"مفتوح على الصالة",kitchenClosed:"مغلق",fTerrace:"التراس",terraceYes:"مع تراس في الواجهة",
  stArea:"المساحة",stKitchen:"المطبخ",stDining:"الصالة",stTerrace:"التراس",stCap:"السعة",stSeats:"المقاعد الموضوعة",
  covers:n=>`${n} مقعدًا`,
  short:n=>`بالمقاسات المحددة، تتسع مساحتك براحة لنحو ${n} مقعدًا.`,
  proto:"نموذج أولي",svcNone:"لم يتم الاختيار بعد",sketchNote:"هذا التصوّر ثلاثي الأبعاد نموذج أولي ننطلق منه في بقية ملفك. يُرسم المخطط النهائي بعد زيارتنا. الأثاث والأشخاص والديكور لتوضيح الفكرة وليست ضمن السعر.",
  view3d:"ثلاثي الأبعاد",viewPlan:"مخطط",noGl:"لا يمكن عرض التصوّر ثلاثي الأبعاد على هذا الجهاز. أرقامك أدناه ما زالت محسوبة.",
  dragHint:"اسحب للدوران حول الصالة",
  qServices:"الخدمات التي تحتاجها",
  services:{concept:["المفهوم والتموضع","لمن هذا البيت وبماذا يَعِد."],menu:["القائمة والتكاليف","قائمة واضحة محسوبة التكلفة طبقًا بطبق."],kitchen:["تصميم المطبخ","مسارات العمل والمحطات وتجهيزات المطبخ."],experience:["تجربة الضيف","من الاستقبال حتى الفاتورة."],team:["الفريق والتدريب","الأدوار والإجراءات والتدريب قبل الافتتاح."],opening:["مرافقة الافتتاح","معك في المكان طوال أسبوع الافتتاح."]},
  plus:p=>`+ ${p}`,included:"مشمول",
  total:"المجموع لفتح ملفك",
  qYou:"بياناتك",fVenue:"اسم المكان أو المشروع",fPhone:"الهاتف أو واتساب",fEmail:"البريد الإلكتروني",fPassword:"كلمة المرور (8 أحرف على الأقل)",
  accountNew:"ننشئ مساحتك الخاصة بهذا البريد: تتابع ملفك من خلالها.",haveAccount:"لديّ حساب",noAccount:"إنشاء حساب بدلًا من ذلك",
  loggedAs:e=>`تم تسجيل الدخول: ${e}`,logout:"تسجيل الخروج",
  eEmail:"يرجى إضافة بريد إلكتروني صحيح.",ePassword:"8 أحرف على الأقل.",eAuth:"البريد الإلكتروني أو كلمة المرور غير صحيحة.",eExists:"يوجد حساب بهذا البريد. سجّل الدخول.",eConfirm:"أكّد بريدك الإلكتروني من صندوق الوارد، ثم سجّل الدخول من مساحة العميل.",
  recap:"ملفك",recapSpace:(L,W,a)=>`${L} × ${W} م · ${a} م²`,
  payStep:"افتح ملفي",
  doneClient:"اذهب إلى مساحتي",
  navClient:"مساحة العميل",
  acH1:"مساحتك الخاصة",
  acLead:"تابع ملفاتك، وشاهد تصوّر مشروعك وملاحظات الشيف.",
  login:"تسجيل الدخول",signup:"إنشاء حسابي",forgot:"نسيت كلمة المرور؟",resetSent:"إن كان هناك حساب بهذا البريد، فقد أرسلنا إليك رابطًا الآن.",
  newPass:"كلمة مرور جديدة",savePass:"حفظ",passSaved:"تم حفظ كلمة المرور.",
  hello:n=>`أهلًا بك، ${n}`,myProjects:"مشاريعك",noProjects:"لا يوجد مشروع بعد.",newProject:"صمّم مشروعًا جديدًا",
  status:{pending:"بانتظار الدفع",paid:"ملف مفتوح",visit:"الزيارة محددة",progress:"مشروع قيد التنفيذ",done:"مكتمل",cancelled:"ملغى"},
  chefNote:"كلمة الشيف",payNow:"افتح ملفي",createdOn:d=>`أُنشئ في ${d}`,
  acDemo:"حسابات العملاء غير مفعّلة بعد: مشاريعك محفوظة في هذا المتصفح فقط.",
  acLocal:"محفوظ في هذا المتصفح",
  loading:"جارٍ التحميل…"
});
/* where the e-mail links come back; the e-mail templates in Supabase read the language from this address */
const mailBack = () => new URL("espace.html?lang=" + LANG, location.href).href;
const money = v => new Intl.NumberFormat(LANG === "ar" ? "ar-EG" : LANG, {style:"currency", currency:"USD", maximumFractionDigits:0}).format(v);
/* the Revolut link opens with the total already filled in (amount in cents) */
function payLink(total){
  const base = SETTINGS.REVOLUT_PAYMENT_LINK; if (!base) return "";
  try { const u = new URL(base); if (/(^|\.)revolut\.me$/i.test(u.hostname)) { u.searchParams.set("amount", String(Math.round(total * 100))); u.searchParams.set("currency", "USD"); } return u.href; } catch (e) { return base; }
}
/* Supabase client (accounts), loaded only when the owner has set it in the admin */
let _sb = null;
async function sb(){
  if (!SETTINGS.SUPABASE_URL || !SETTINGS.SUPABASE_KEY) return null;
  if (!_sb) { const m = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm"); _sb = m.createClient(SETTINGS.SUPABASE_URL, SETTINGS.SUPABASE_KEY, {auth:{persistSession:true, detectSessionInUrl:true}}); }
  return _sb;
}
/* projects saved in this browser (before an account exists, or when accounts are off) */
const LOCAL_KEY = "alk-projects";
const localProjects = () => { try { const a = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
const saveLocal = list => { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(-20))); } catch (e) {} };
