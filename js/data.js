/* ==========================================================================
   SOFTCLIP : CONTENU DU SITE
   --------------------------------------------------------------------------
   C'est le SEUL fichier à modifier pour changer les textes, artistes, dates
   et contacts. Les pages HTML lisent ces données au chargement.

   Le site est bilingue (FR / EN) :
   - les textes fixes des pages sont dans `ui` (tout en bas), en deux langues ;
   - pour un artiste, ajouter `bioEN` (bio en anglais) à côté de `bio`.

   Tout ce qui est marqué [TODO] ou "placeholder" est du contenu provisoire
   à remplacer par le vrai (voir CONTEXT.md pour la liste complète).
   ========================================================================== */

window.SOFTCLIP = {
  brand: {
    name: "softclip",
    // Agence 360° : management / label / publishing (retour client 2026-11-06).
    fullName: "Softclip Music",
    domain: "softclipmusic.com",
    // Phrase courte (balise description / partages réseaux).
    tagline: "Agence 360° et maison d'édition indépendante. Un accompagnement artistique sur mesure, de la création à la sortie, de la promotion à la scène.",
    taglineEN: "Independent 360° music agency & publisher. Full artistic support, from concept to release, promotion, and touring.",
    // Bandeau défilant (fixé en bas de l'écran).
    marquee: ["management", "label", "publishing", "production", "promotion"],
    // Bouton « Label » du menu : la page du label Maison Dieu (dossier maisondieu/).
    // Quand le sous-domaine sera branché sur Vercel, mettre "https://maisondieu.softclipmusic.com".
    labelUrl: "/maisondieu/",
  },

  contact: {
    emails: [
      { label: "Management", address: "antoine@softclipmusic.com" },
    ],
    city: "[TODO] Ville",
    // Pas de réseaux sociaux pour l'instant (retour client). Format si besoin :
    // { label: "Instagram", url: "https://instagram.com/..." }
    socials: [],
    // Types de demande proposés dans le formulaire de contact.
    // ATTENTION : ces valeurs (en français) sont celles qui t'arrivent par email,
    // elles ne changent pas avec la langue. Seul le libellé affiché est traduit (voir `ui`).
    requestTypes: ["Booking", "Management", "Label", "Publishing", "Presse", "Démo / candidature"],
  },

  /* ------------------------------------------------------------------------
     ARTISTES (roster)
     Équivalent du catalogue numéroté "Records" de Polyamor.
     - id      : numéro de catalogue affiché [SC-001]
     - scene   : "rap", "beatmaker" ou "electronic" → sert au filtre
                 (doit correspondre aux boutons data-filter de artists.html)
     - cta     : "inquiry" → bouton « Inquiry », formulaire sans message pré-rempli
                 (absent → bouton « Booker » avec message de booking pré-rempli)
     - image   : chemin vers une photo (img/...) ou null
     - bio     : bio en français ; bioEN : bio en anglais
     - links   : liens plateformes (soundcloud, spotify, instagram, etc.)
     ------------------------------------------------------------------------ */
  artists: [
    { id: "SC-001", name: "Nappau", role: "Management / Label / Publishing / Booking", scene: "rap", cta: "inquiry", city: "Marseille", image: "/img/artists/nappau.jpg",
      bio: "Originaire de Marseille et membre fondateur du collectif 24R, Nappau s'est fait remarquer avec son premier projet « Voix Cassette France », symbole de l'avant-garde de la nouvelle vague du rap français. Avec le 24R, il annonce « Vive La Commune » pour le 24 décembre et s'est récemment associé au beatmaker Cheswick, avec qui il prépare un EP commun.",
      bioEN: "Originally from Marseille and a founding member of the 24R collective, Nappau made his mark with his debut project \"Voix Cassette France\", a symbol of the avant-garde spirit of the new wave of French rap. With 24R, he is announcing \"Vive La Commune\" for December 24 and has recently teamed up with beatmaker Cheswick, with whom he is preparing a joint EP.",
      links: { soundcloud: "https://soundcloud.com/nappau", instagram: "https://www.instagram.com/nappau24/" } },
    { id: "SC-002", name: "Candyboy", role: "Management / Label / Publishing / Booking", scene: "rap", cta: "inquiry", city: "Marseille", image: "/img/artists/candyboy.jpg",
      bio: "Originaire de Marseille et membre fondateur du collectif 24R, Candyboy s'est illustré sur le projet « Voix Cassette France ». Il est également annoncé sur « Vive La Commune » et prépare, pour 2027, un EP en collaboration avec le beatmaker Cheswick.",
      bioEN: "Originally from Marseille and a founding member of the 24R collective, Candyboy stood out on \"Voix Cassette France\". He is also announced on \"Vive La Commune\" and is preparing an EP in collaboration with beatmaker Cheswick, due in 2027.",
      links: { soundcloud: "https://soundcloud.com/user-951846866", instagram: "https://www.instagram.com/candyboy24r/" } },
    { id: "SC-003", name: "Cheswick", role: "Management / Label / Publishing / Booking", scene: "beatmaker", cta: "inquiry", city: "Paris", image: null,
      bio: "[TODO] Nom et bio à venir.",
      bioEN: "[TODO] Name and bio coming soon.",
      links: {} },
    { id: "SC-004", name: "JACQUES20TRA", role: "Management / Label / Publishing / Booking", scene: "beatmaker", cta: "inquiry", city: "Paris", image: "/img/artists/jacques20tra.jpg",
      bio: "Après plusieurs années à produire et à se produire sur la scène électronique, JACQUES20TRA applique ce qu'il a appris sur l'espace et la dynamique des morceaux à un travail fondé sur le digging et le sampling. Il alterne entre boom-bap et drumless, en gardant la boucle au cœur de ses productions.",
      bioEN: "After several years of producing and performing on the electronic scene, JACQUES20TRA applies what he has learned about the space and dynamics of tracks to work built on digging and sampling. He alternates between boom-bap and drumless, keeping the loop at the heart of his productions.",
      links: {} },
  ],

  /* ------------------------------------------------------------------------
     DATES
     Équivalent de la page "Events" de Polyamor (tableau date / lieu /
     ville / pays + bouton billets). Ici : les dates des artistes du roster.
     - date    : format AAAA-MM-JJ (les dates passées sont masquées auto)
     - artist  : id d'un artiste ci-dessus
     - tickets : lien billetterie ou null
     ------------------------------------------------------------------------ */
  // [TODO] Dates d'EXEMPLE pour montrer le rendu, à remplacer par les vraies.
  dates: [
    { date: "2026-11-21", artist: "SC-001", venue: "[Exemple] Club", city: "Paris", country: "FR", tickets: "#" },
    { date: "2026-12-05", artist: "SC-002", venue: "[Exemple] Festival", city: "Lyon", country: "FR", tickets: null },
    { date: "2026-12-12", artist: "SC-003", venue: "[Exemple] Club", city: "Berlin", country: "DE", tickets: "#" },
  ],

  /* ------------------------------------------------------------------------
     TEXTES FIXES DU SITE, EN FRANÇAIS (fr) ET EN ANGLAIS (en)
     La clé (à gauche) est la même dans les deux langues : ne pas la changer.
     Seul le texte (à droite) se modifie. Les <br> sont des retours à la ligne.
     La langue est choisie d'après le navigateur du visiteur (français → fr,
     sinon → en) ; le bouton FR / EN en haut à droite permet de la changer.
     ------------------------------------------------------------------------ */
  ui: {
    fr: {
      "nav.label": "Navigation principale",
      "nav.home": "Accueil",
      "nav.artists": "Artistes",
      "nav.maisondieu": "Label",
      "nav.contact": "Contact",
      "footer.legal": "Mentions légales",

      // Titres et descriptions des pages (onglet + résultats Google).
      // ⚠️ Garder les mêmes textes dans les balises <title> / description des fichiers HTML.
      "title.home": "Softclip Music | Agence 360° : management, label, édition",
      "desc.home": "Softclip Music, agence 360° et maison d'édition indépendante : management d'artistes, label, publishing, booking et promotion. Rap, beatmaking, électronique.",
      "title.artists": "Artistes : Nappau, Candyboy, Cheswick, JACQUES20TRA | Softclip",
      "desc.artists": "Le roster Softclip Music : Nappau et Candyboy (collectif 24R, Marseille), les beatmakers Cheswick et JACQUES20TRA. Management, label, publishing et booking.",
      "title.contact": "Contact : booking, management, démo | Softclip Music",
      "desc.contact": "Booking d'artistes, management, label, publishing, presse ou envoi de démo : écrivez à Softclip Music.",
      "title.legal": "Mentions légales | Softclip Music",
      "title.404": "Page introuvable | Softclip Music",
      "404.title": "Page<br>introuvable",
      "404.text": "Cette page n'existe pas, ou plus.",
      "404.btn": "Retour à l'accueil →",

      "home.switch": "Basculer le logo soft / rough",
      "home.tag.artists": "Artistes",
      "home.tag.booking": "Booking",
      "home.legal": "Mentions légales",
      "home.privacy": "Confidentialité",
      "home.roster.title": "Notre<br>roster.",
      "home.roster.lead": "Agence 360° et maison d'édition indépendante. Un accompagnement artistique sur mesure, de la création à la sortie, de la promotion à la scène.",
      "home.roster.btn": "Voir le roster →",

      "artists.title": "Artistes",
      "artists.filters": "Filtrer par catégorie",
      "artists.cta.text": "Vous êtes artiste et notre approche vous parle&nbsp;?",
      "artists.cta.btn": "Envoyer une démo →",
      "scene.all": "Tous",
      "scene.rap": "Rap",
      "scene.beatmaker": "Beatmaker",
      "scene.electronic": "Électronique",
      "artist.book": "Booker",
      "artist.inquiry": "Inquiry",

      "contact.title": "Contact",
      "contact.lead": "Booking, management, label, publishing ou démo : écrivez-nous.",
      "form.type": "Type de demande",
      "form.name": "Nom",
      "form.email": "Email",
      "form.message": "Message",
      "form.send": "Envoyer →",
      "form.sending": "Envoi…",
      "form.ok": "Message envoyé. On revient vers vous très vite.",
      "form.fail": "L'envoi a échoué.",
      "form.offline": "Connexion impossible.",
      "form.orwrite": "Vous pouvez aussi écrire à",
      "form.draft": "Bonjour,\n\nDemande de booking pour {artist}.\n\nDate : \nLieu : \nBudget : \n",
      "type.Booking": "Booking",
      "type.Management": "Management",
      "type.Label": "Label",
      "type.Publishing": "Publishing",
      "type.Presse": "Presse",
      "type.Démo / candidature": "Démo / candidature",

      "legal.title": "Mentions<br>légales",
      "legal.h.editor": "Éditeur",
      "legal.p.editor": "Softclip Music, 67 Avenue du Maréchal de Lattre de Tassigny 91600 Savigny-sur-Orge.<br>SIRET : 132 405 010. Directeur de la publication : Antoine Moins.<br>Contact : <a href=\"mailto:antoine@softclipmusic.com\">antoine@softclipmusic.com</a>",
      "legal.h.host": "Hébergement",
      "legal.h.ip": "Propriété intellectuelle",
      "legal.p.ip": "Les logos, textes et visuels de softclip sont la propriété de Softclip Music. Les photos et musiques des artistes restent la propriété de leurs auteurs.",
      "legal.h.privacy": "Confidentialité",
      "legal.p.privacy": "Ce site n'utilise ni cookie publicitaire ni outil de suivi. Les informations saisies dans le formulaire de contact (nom, email, message) servent uniquement à vous répondre : elles nous sont transmises par email via le service d'envoi Resend et ne sont pas stockées sur le site. Les polices sont chargées depuis Google Fonts.",
    },

    en: {
      "nav.label": "Main navigation",
      "nav.home": "Home",
      "nav.artists": "Artists",
      "nav.maisondieu": "Label",
      "nav.contact": "Contact",
      "footer.legal": "Legal notice",

      "title.home": "Softclip Music | 360° agency: management, label, publishing",
      "desc.home": "Softclip Music, independent 360° music agency & publisher: artist management, label, publishing, booking and promotion. Rap, beatmaking, electronic.",
      "title.artists": "Artists: Nappau, Candyboy, Cheswick, JACQUES20TRA | Softclip",
      "desc.artists": "The Softclip Music roster: Nappau and Candyboy (24R collective, Marseille), beatmakers Cheswick and JACQUES20TRA. Management, label, publishing and booking.",
      "title.contact": "Contact: booking, management, demo | Softclip Music",
      "desc.contact": "Artist booking, management, label, publishing, press or demo submission: write to Softclip Music.",
      "title.legal": "Legal notice | Softclip Music",
      "title.404": "Page not found | Softclip Music",
      "404.title": "Page<br>not found",
      "404.text": "This page doesn't exist, or no longer does.",
      "404.btn": "Back to home →",

      "home.switch": "Switch the logo soft / rough",
      "home.tag.artists": "Artists",
      "home.tag.booking": "Booking",
      "home.legal": "Legal notice",
      "home.privacy": "Privacy",
      "home.roster.title": "Our<br>roster.",
      "home.roster.lead": "Independent 360° music agency & publisher. Full artistic support, from concept to release, promotion, and touring.",
      "home.roster.btn": "See the roster →",

      "artists.title": "Artists",
      "artists.filters": "Filter by category",
      "artists.cta.text": "Are you an artist and does our approach resonate with you?",
      "artists.cta.btn": "Send a demo →",
      "scene.all": "All",
      "scene.rap": "Rap",
      "scene.beatmaker": "Beatmaker",
      "scene.electronic": "Electronic",
      "artist.book": "Book",
      "artist.inquiry": "Inquiry",

      "contact.title": "Contact",
      "contact.lead": "Booking, management, label, publishing or demo: write to us.",
      "form.type": "Request type",
      "form.name": "Name",
      "form.email": "Email",
      "form.message": "Message",
      "form.send": "Send →",
      "form.sending": "Sending…",
      "form.ok": "Message sent. We'll get back to you very soon.",
      "form.fail": "Sending failed.",
      "form.offline": "Connection failed.",
      "form.orwrite": "You can also write to",
      "form.draft": "Hello,\n\nBooking request for {artist}.\n\nDate: \nVenue: \nBudget: \n",
      "type.Booking": "Booking",
      "type.Management": "Management",
      "type.Label": "Label",
      "type.Publishing": "Publishing",
      "type.Presse": "Press",
      "type.Démo / candidature": "Demo / application",

      "legal.title": "Legal<br>notice",
      "legal.h.editor": "Publisher",
      "legal.p.editor": "Softclip Music, 67 Avenue du Maréchal de Lattre de Tassigny 91600 Savigny-sur-Orge.<br>SIRET: 132 405 010. Publication director: Antoine Moins.<br>Contact: <a href=\"mailto:antoine@softclipmusic.com\">antoine@softclipmusic.com</a>",
      "legal.h.host": "Hosting",
      "legal.h.ip": "Intellectual property",
      "legal.p.ip": "The logos, texts and visuals of softclip are the property of Softclip Music. The artists' photos and music remain the property of their authors.",
      "legal.h.privacy": "Privacy",
      "legal.p.privacy": "This site uses no advertising cookies or tracking tools. The information entered in the contact form (name, email, message) is used only to reply to you: it is sent to us by email through the Resend sending service and is not stored on the site. Fonts are loaded from Google Fonts.",
    },
  },
};
