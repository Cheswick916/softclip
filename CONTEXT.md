# softclip — contexte du site

Ce document garde le contexte du projet pour continuer à l'adapter. À lire avant de modifier.

## Le brief (source : `assets/Moodboard softclip.pdf`)

- **Marque** : softclip® / softclip(T) — *Softclip Management*, management d'artistes. Le « T » veut dire *talent*.
- **Concept** : le *soft clipping* en mixage, une saturation progressive. On transforme le brut en quelque chose qui fonctionne : on garde l'énergie, le caractère et les imperfections, et on leur donne une forme.
- **Public** : assez technique pour la scène new wave / électronique, assez sobre pour démarcher des partenaires en musique classique.
- **Références visuelles** : texture tissu (adult crew), lettres très serrées mais lisibles, toggle switch, module clipper analogique, petit personnage (tête = fader vu de face, à faire), ligne rose pointillée de la courbe de clipping.
- **Site** : une DA « à la Polyamor », avec les pages home, artists et contacts. Autre référence : hiddengemslibrary.com.
- **Domaine** : softclipmusic.com (confirmé le 2026-12-09 ; softclip.com est un domaine parqué qui n'appartient pas au client). DNS chez OVH. **Email** (retour client) : Management → antoine@softclipmusic.com.

## Retour client n°1 (`NOTE _ SOFTCLIP MUSIC - WEBSITE.pdf`, 2026-11-06)

La structure s'appelle **Softclip Music** : c'est une **agence 360°** (management, label, publishing), pas seulement du management.

| Retour | Fait |
|---|---|
| Garder les boutons SOFT/ROUGH et DRIVE | ✅ |
| Retirer les petites indications en bas à gauche du hero (01 garder…) | ✅ |
| Objets Artistes / Booking : garder, mais sans le mot « softclip » dessus (trop de répétition) | ✅ remplacés par les photos cassette + pédale. ⚠️ La pédale porte encore « Softclip » en script dans l'asset |
| Bandeau : management / label / publishing / production / promotion | ✅ |
| « brut → forme » devient « Notre roster » (EN : « Our roster »), avec le texte 360° | ✅ en FR. Texte EN rangé dans `data.js` (`taglineEN`) et en commentaire dans `index.html` |
| Remplacer le tiroir Dates par le tiroir Contact | ✅ section `#contact` de l'accueil. Le code des dates est conservé |
| Footer : seulement les mentions légales, sans email ni réseaux | ✅ |
| Mentions légales classiques à remplir après validation INPI | ⏳ `legal.html` |
| Artistes : photo stylée et fondue dans l'encart, plus une petite description | ✅ prêt en CSS (N&B, multiply, bords fondus) : il suffit de renseigner `image` dans `data.js` |
| « ? » qui passe seul à la ligne sur le CTA démo | ✅ espace insécable |
| Contact : retirer la mention sous « Envoyer » | ✅ |

**À prévoir plus tard (retour client)** :
- À la place des Dates, un tiroir **Publishing** avec les liens vers les sorties.
- En bas, le lien vers la **playlist Spotify** de toutes les sorties de la boîte.
- Une **version anglaise**.

## Objets du hero (photos en calques, 2026-11-06)

Les sources sont dans `assets/cassette/` et `assets/sc module/` (PSD et PNG en 6000 px). Les versions web, allégées de 8 Mo à 94 Ko, sont dans `img/objects/`.
- **Cassette** (→ Artistes) : `cassette.jpg` + `reel-gauche.png` / `reel-droite.png`. Au survol, les bobines tournent par à-coups.
- **Pédale** (→ Booking, vers le tiroir contact) : `pedal.jpg` + `pedal-knob.png`, avec une LED en CSS. Au survol, le potard tourne par à-coups et la LED clignote.
- **Potard drive** (→ réglage « drive » de la courbe, 2026-11-09) : `knob-plate.jpg` (disque de graduation) + `knob-cap.png` (capuchon qui tourne), découpés dans le potard en haut à gauche de `assets/drive module/`. Le client voulait seulement un bouton plus réaliste, pas le module entier : le module avec 6 potards et 2 switchs a été retiré le 2026-11-09. Glisser haut/bas, la molette ou les flèches font un réglage fin ; un **clic ou un tap** monte d'un cran sur 6 et revient au minimum après le maximum. Le capuchon tourne par crans de 15° : min = « 0 », max = « 10 ».
  - Piège : les `<img>` dans un élément qu'on glisse déclenchent le « glisser une image » natif, qui annule le geste. D'où `draggable="false"`, `pointer-events: none` sur les images et `preventDefault()` au `pointerdown`.
- Les étiquettes (Artistes, Booking, drive, soft) sont **décorrélées** des objets : seul `.obj__art` penche, l'étiquette reste droite juste en dessous.
- Tous les objets du hero penchent à gauche et à droite **par à-coups** (`steps()`, énergie grunge).
- ⚠️ Marques visibles dans les photos : DENON (cassette) et « Softclip » en script sur la pédale.
- Les JPEG sont aplatis sur la couleur du hero (#0e0e0e). Pour changer un objet, réexporter au même cadrage, ou recalculer les positions en % dans `style.css` (`.reel--l`, `.pedal__knob`…).

## Le site de référence : polyamorberlin.com (analysé le 2026-11-06)

C'est un label et collectif électronique berlinois, fait sous **Readymag**. Voici sa structure. Les textes n'ont pas été repris, seules les fonctionnalités l'ont été.

| Page Polyamor | Ce qu'elle fait | Équivalent softclip |
|---|---|---|
| Home | Fond photo de foule, logo géant, objets détourés étiquetés et cliquables (Artists, Tickets, Merch, Music), nav en pilules en haut (Shop / Events / Records / Agency), mots éparpillés dans les coins, liens Imprint et Privacy en bas à droite, bandeau de texte défilant, animations Lottie et au survol | `index.html` → hero : logo, objets SVG (toggle, knob, cassette, module), mots des coins, bandeau |
| Events | Tableau des dates : jour, mois, salle, ville, [pays], bouton TICKETS vers la billetterie | Section **Dates** de `index.html` (`#dates`), générée depuis `data.js` |
| Records | Catalogue numéroté [218], [217]… avec les sorties, des liens SoundCloud, des liens plateformes (SoundCloud, YouTube, Bandcamp, Spotify) et un formulaire de démo (Google Form) | `artists.html` : roster numéroté [SC-001]… avec un accordéon par artiste (bio, liens, bouton *Booker*), un filtre électronique / classique et un CTA « envoyer une démo » |
| Shop (sous-domaine) | Boutique merch | Non repris pour l'instant. Possible plus tard. |
| Agency (domaine séparé) | Booking | Fusionné dans `contact.html` (type « Booking ») |
| Imprint / Privacy | Pages légales | `legal.html` (modèle à compléter) |

**Pourquoi Polyamor n'est pas fluide** : le viewer Readymag charge plus de 30 bundles JS, tout est rendu côté client et mis à l'échelle (scalewidth 3601 px), il y a 27 images et 4 Lottie sur la home, plus Google Tag Manager et Analytics.

**Ce qu'on fait à la place** : HTML/CSS/JS pur sans dépendance (environ 25 Ko de code), aucun tracker, des animations uniquement sur `transform` et `opacity`, une animation de courbe en pause hors écran, `prefers-reduced-motion` respecté et le lazy-loading des images.

## Fichiers

```
index.html      Accueil : hero interactif + intro + dates
artists.html    Roster
contact.html    Emails + formulaire (ouvre le client mail)
legal.html      Mentions légales + confidentialité
js/data.js      ← TOUT LE CONTENU (textes, artistes, dates, contacts)
js/main.js      Comportements (nav/footer communs, courbe, roster, formulaire)
css/style.css   Styles. Couleurs et polices dans :root
img/            Logos (copies propres de assets/)
assets/         Fichiers sources du client (ne pas lier directement : espaces dans les noms)
rea/            Clone de l'outil REA (reverse engineering MCP), indépendant du site
```

Pour voir le site, ouvre `index.html` dans un navigateur. Il n'y a pas de serveur ni de build.

## Interactions signature

- **Toggle switch** (en haut à gauche du hero) : bascule entre le logo *soft* et le logo *rough*.
- **Knob « drive »** (en haut à droite) : se règle en glissant verticalement, à la molette ou au clavier. Il pilote la courbe sous le logo, calculée par `tanh(drive·sin x)/tanh(drive)`, ce qui est un vrai soft clipper. Plus le drive monte, plus les crêtes s'aplatissent contre la ligne rose.
- **Cassette** → page Artistes. **Module clipper** → Contact, pré-rempli en Booking.
- Sur la page Artistes, le bouton *Booker* pré-remplit le formulaire de contact avec le nom de l'artiste.

## À faire (contenu)

- [x] Roster : 3 artistes réels, anonymisés pour la preview ([Artiste 1] à [Artiste 3]) + 1 exemple classique
- [ ] Compléter les artistes dans `data.js` : nom du 3e, rôles, villes, scène (électronique ou classique), bios, liens, photos dans `img/artists/`
- [ ] Remplacer les 3 dates d'exemple par les vraies

## Comportements alignés sur Polyamor (2026-11-06)

- Le bandeau défilant est **fixé en bas de l'écran** pendant tout le scroll (Polyamor : `fixed-position-container`).
- Pas de **fond blanc visible** quand on tire la page vers le haut : `overscroll-behavior-y: none` et fond noir sur l'accueil (Polyamor : `page-fixed-bg-container`).
- [ ] Texte de présentation définitif (section intro de `index.html`)
- [ ] Liens réseaux sociaux (`data.js` → `contact.socials`)
- [ ] Mentions légales : forme juridique, SIRET, adresse, hébergeur
- [ ] og:image 1200×630 et favicon PNG
- [ ] Optionnel : photo ou vidéo de fond du hero (`img/hero.jpg`, ligne commentée dans `index.html`)

## Pistes suivantes

- Le **personnage** (tête = fader vu de face) comme objet ou mascotte du hero.
- Objets du hero en **photos détourées** (vrai toggle, vrai knob), comme les objets photo de Polyamor.
- ~~Formulaire avec backend~~ : fait le 2026-11-09, voir « Formulaire de contact » ci-dessous.
- **Version anglaise** : dupliquer `data.js` en `data.en.js`.
- **Shop / merch** si besoin.
- **Hébergement** : Netlify, Vercel ou GitHub Pages fonctionnent tels quels (site statique), avec le domaine softclipmusic.com (en ligne sur Vercel).
- **SEO** : le contenu est injecté en JS. Si le référencement devient important, générer le HTML statique.

## Formulaire de contact (envoi depuis le site, 2026-11-09)

Retour client : le message doit partir **du site**, sans ouvrir l'app mail.

- Le formulaire (accueil `#contact` et `contact.html`) envoie en `POST /api/contact`.
- `api/contact.js` est une **fonction serveur Vercel** sans dépendance. Elle valide les champs, filtre les robots avec un pot de miel (champ caché `website`) et envoie l'email via l'**API Resend** avec un simple `fetch`. « Répondre » dans la boîte mail répond directement à l'expéditeur (`reply_to`).
- En cas d'échec, le site affiche l'erreur avec l'adresse email en secours. Il n'y a jamais de redirection.
- ⚠️ **Ne marche que sur Vercel.** En ouvrant `index.html` en local, l'envoi échoue, ce qui est normal.

**Configuration à faire une fois :**
1. Créer un compte sur resend.com **avec l'adresse qui doit recevoir les messages** (antoine@softclipmusic.com). Tant que le domaine n'est pas vérifié, l'expéditeur de test `onboarding@resend.dev` n'envoie qu'à l'email du compte.
2. Resend → API Keys → créer une clé (`re_…`).
3. Vercel → projet softclip → Settings → Environment Variables : ajouter `RESEND_API_KEY` = la clé. Optionnel : `CONTACT_TO` pour un autre destinataire.
4. Redéployer (Deployments → ⋯ → Redeploy).
5. Plus tard : vérifier le domaine softclipmusic.com dans Resend (enregistrements DNS), puis ajouter `CONTACT_FROM` = `softclip <contact@softclipmusic.com>`.
- La liste des types de demande existe en double, dans `js/data.js` (`requestTypes`) et dans `api/contact.js` (`TYPES`). Un type absent côté serveur arrive simplement en « Contact ».
- Pas de limite de débit pour l'instant. Si du spam passe malgré le pot de miel, ajouter Cloudflare Turnstile ou un rate limit.

## Label Maison Dieu (refonte du 2026-12-09)

Page du label de Candyboy et Nappau, dans le dossier `maisondieu/`, à servir sur **maisondieu.softclipmusic.com**. Sources : `assets/maison dieu/` (note d'intention PDF ; **`Maison dieu - emblem.svg` = le bon logo**, une ronde de danseurs médiévaux dans un anneau grunge, avec une silhouette à cornes à part). `Maison dieu.svg` (cartes de tarot) n'est plus utilisé : le thème tarot est abandonné.

**Le parti pris.** Réplique de l'expérience de fojcikdominik.com, avec notre propre code : écran cathodique, défilement « virtuel », mur-grille en fisheye où le logo apparaît en mosaïque de cases, puis salle blanche avec des écrans CRT, liste « OUR WORK » à gauche, fiche ouverte INFO / ROLE / LINKS avec vignettes.

**Le parcours** (repère `MD.state.p`, piloté par la molette, le doigt ou le clavier, avec aimant) :
| p | Ce qu'on voit |
|---|---|
| 0 | Écran noir et parasites, « MAISON DIEU » à gauche, présentation à droite |
| 0 → 1 | Le mur-grille s'allume ; l'emblème se construit case par case, le clip Gulliver Mode en filigrane |
| 1 → 1,8 | Plongée dans le mur, puis « changement de chaîne » (bande blanche) |
| 2 … 1+n | Salle blanche : un moniteur CRT par catégorie (clip, emblème ou neige). Clic sur l'écran ou sur la liste pour ouvrir |
| 2+n | Fin : vue d'ensemble des écrans, « Let's talk » → formulaire softclip |

**Fichiers**
```
maisondieu/index.html          Page du label (une seule page)
maisondieu/js/data.js          ← TOUT LE CONTENU (textes, catégories, items, texte Vision, vidéo)
maisondieu/js/emblem.js        Tracés de l'emblème (générés depuis le SVG, ne pas éditer)
maisondieu/js/md.js            Interface : chargement, menu, défilement, liste, fiche ouverte
maisondieu/js/scene.js         3D (three.js 0.170.0 depuis jsDelivr) : mur, salle, manège, passe VHS
maisondieu/css/md.css          Styles
maisondieu/video/gulliver-mode.mp4   Boucle de 40 s (5 extraits de 8 s), 640×480, 4,8 Mo, « faststart »
maisondieu/img/                Favicon (emblème), photos des artistes (720 px)
```
Le dossier est **autonome**. Les liens vers softclip passent par `data-main` : absolus sur `maisondieu.*`, relatifs (`../`) ailleurs.

**La vidéo.** L'original (21 Mo, 3 min) a été sorti du dépôt : `Documents/MAISON DIEU/GULLIVER MODE - NAPPAU.mp4`. La boucle web a été montée avec Blender (séquenceur, en ligne de commande) puis passée en « faststart » (index `moov` placé avant les données, sinon certains navigateurs ne la lisent pas sans requêtes partielles). Pour changer de vidéo : mp4 H.264, muet, < 6 Mo, puis `video` dans `data.js`.

**Ajouter du contenu** (`maisondieu/js/data.js`) : un item dans `release.items` (`title`, `subtitle`, `image`, `text`, `role`, `links`) et l'écran Release s'ouvre sur sa fiche au lieu de « Coming soon ». Idem pour `merchandising`. `screen` choisit ce que montre le moniteur : `video`, `emblem` ou `static`.

**La télé.** Clic sur un écran (ou sur la liste, ou le menu) : la caméra se met face à la vitre et le contenu de la catégorie défile **dans** la télé (molette, doigt, flèches). La 3D cale le bloc HTML `.tv__screen` sur la vitre à chaque image (`MD.placeScreen`). Échap, « ◄ Back » ou un clic hors de l'écran pour ressortir.

**Textes vivants.** Les petits textes (`data-scr`) se brouillent puis se posent de gauche à droite : à l'apparition, au survol, et de temps en temps au hasard (flicker). Les grands titres restent fixes.

**Version sans 3D.** Sans WebGL 2, ou si jsDelivr ne répond pas en 15 s : même interface, sur fond d'emblème. `prefers-reduced-motion` coupe les effets.

**Mise en ligne (depuis le 2026-12-09)**
Le dépôt GitHub et le Vercel sont à Antoine, en plan Hobby, et on reste ainsi. Le plan Hobby ne déploie que les commits dont l'auteur est le propriétaire de l'équipe. Un commit d'un collaborateur (ex. Suprkco) arrive en « Deployment was blocked » et le site ne bouge pas. Donc :
1. **On ne pousse plus sur `main`.** On travaille sur la branche `dev`, on pousse, puis pull request `dev` → `main` (`gh pr create --base main --head dev`).
2. **Antoine fusionne** avec « Merge pull request » : le commit de fusion est à son nom, Vercel déploie softclipmusic.com. Dans GitHub → Settings → General → Pull Requests, seules les « merge commits » sont autorisées (« squash » et « rebase » gardent l'auteur d'origine et seraient bloqués).
3. Si un déploiement est quand même bloqué : Antoine → Vercel → Deployments → Redeploy.
4. Vérifier : `gh api repos/Cheswick916/softclip/commits/<sha>/status` et la page en ligne.

Écarté : passer en Pro (pas pour l'instant) ; GitHub Actions + CLI Vercel (bloqué aussi d'après la communauté Vercel, et réécrire l'auteur des commits contourne la règle de Vercel).

**Sous-domaine maisondieu.softclipmusic.com** (Antoine)
1. Vercel : Add New → Project → **même dépôt** → *Root Directory* `maisondieu`, Framework « Other », sans build.
2. Dans ce projet → Settings → Domains → `maisondieu.softclipmusic.com`.
3. OVH → zone DNS de softclipmusic.com → entrée CNAME, sous-domaine `maisondieu`, cible = la valeur exacte affichée par Vercel. Ne pas toucher aux autres entrées.
4. Domaine actif → `labelUrl: "https://maisondieu.softclipmusic.com"` dans `js/data.js` (site principal), dans une PR.

**Tester en local.** Il faut un serveur http (en `file://`, la vidéo ne peut pas passer dans WebGL : écrans en neige). Captures faites avec Edge headless piloté en DevTools Protocol et un serveur PowerShell (HttpListener) ; la 3D y tourne en rendu logiciel, lentement.

**À faire**
- [ ] Texte Vision et phrase de présentation (`intro`) : trames [TODO] dans `data.js`
- [ ] Logo 3D / boîte à musique : mis de côté le 2026-12-09 (« trop mal fait »), à reprendre plus tard
- [ ] og:image 1200×630
- [ ] Sous-domaine sur Vercel (voir ci-dessus)
