# ALK Hospitality & Development: alk-hospitality.com

Site en anglais, français et arabe : accueil, carte, configurateur de projet (`projet.html`) et espace client (`espace.html`).

## Ce que l'on modifie depuis l'admin (Pages CMS)

Connecte-toi sur https://app.pagescms.org avec ton compte GitHub, puis ouvre le dépôt du site.

| Menu de l'admin | Fichier | Contenu |
|---|---|---|
| Réglages (paiement, formulaire, calendrier) | `content/settings.json` | lien de paiement Revolut, adresse Formspree, lien Calendly |
| Lieux sur la carte | `content/places.json` | nom, statut, type, photo, description (FR / EN / AR), position, liens |
| Photos de « Notre histoire » | `content/gallery.json` | photos et leur courte description |

Chaque enregistrement dans l'admin met le site à jour en une à deux minutes.

- **Paiement** : le parcours « Ouvrir votre dossier » reste en mode démo tant que le lien Revolut ET l'adresse Formspree ne sont pas remplis tous les deux.
- **Prix** : total = prix de base du type de projet + suppléments des services cochés (Réglages). Le total est affiché au client et pré-rempli dans Revolut. Le client peut encore le modifier sur Revolut : vérifie chaque paiement avec la référence du dossier.

## Espace client (Supabase)

- Les clients créent leur compte (e-mail + mot de passe) dans le configurateur ou sur `espace.html`.
- Leurs projets sont dans Supabase > Table Editor > `projects`. Pour faire avancer un dossier, change `status` : `pending` (en attente de paiement), `paid` (dossier ouvert), `visit` (visite programmée), `progress` (projet en cours), `done` (terminé), `cancelled` (annulé).
- Le champ `chef_note` s'affiche au client comme « Le mot du chef ».
- Sans adresse et clé Supabase dans les Réglages, les projets restent dans le navigateur du client.
- **Photos** : formats jpg, png ou webp, idéalement au moins 1200 px de large. Elles sont enregistrées dans `img/`.
- **Position d'un lieu** : dans Google Maps, fais un clic droit sur le lieu. Le premier nombre est la latitude, le second la longitude.
- **Statut à confirmer** : tant que la case est cochée, le point reste gris. Décoche-la une fois le statut confirmé.

Les textes du site (titres, histoire, services) sont dans `site.js` (objet `T`, une partie par langue).

## Couleurs de la carte

| Statut | Couleur | Sens |
|---|---|---|
| Réalisé | champagne, point plein | projet terminé |
| Projet en cours | bronze, anneau | visite faite, projet en cours |
| Dossier ouvert | sable, pointillés | dossier payé, visite à venir |
| Nos maisons | ivoire | Jouri, Les Secrets, 80% |

## Fichiers

- `index.html` : accueil. `map.html` : carte. `projet.html` : configurateur et paiement. `espace.html` : espace client.
- `plan.js` : calcul du plan (surfaces, capacité, prix). `alk3d.js` : esquisse 3D. `cfg-text.js` : textes du configurateur et de l'espace client.
- `site.js` : textes en 3 langues et chargement du contenu. `site.css` : style commun.
- `content/` : contenu modifiable depuis l'admin. `img/` : photos.
- `.pages.yml` : configuration de l'admin. `CNAME` : nom de domaine (alk-hospitality.com).
- `.nojekyll` : indique à GitHub Pages de publier les fichiers tels quels.

## Référencement, cookies et sécurité

- `sitemap.xml` et `robots.txt` : à déclarer dans Google Search Console. Ajoute chaque nouvelle page au sitemap et à l'objet `SEO` de `site.js` (titre et description par langue).
- Chaque langue a son adresse : `?lang=fr`, `?lang=ar`, rien pour l'anglais.
- `cookies.js` : bandeau et liens du pied de page. Sans Google Analytics, il informe seulement. Avec un identifiant Google Analytics (Réglages), il demande l'accord avant de charger quoi que ce soit.
- `privacy.html` et `privacy.js` : page de confidentialité en 3 langues.
- Chaque page contient une politique de sécurité (`Content-Security-Policy`) : pas de script écrit dans la page, et tout nouveau service externe doit y être ajouté, sinon le navigateur le bloque.
- `home.js`, `map.js`, `projet.js`, `espace.js` : le code de chaque page.
