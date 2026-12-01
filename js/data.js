/* ==========================================================================
   SOFTCLIP : CONTENU DU SITE
   --------------------------------------------------------------------------
   C'est le SEUL fichier à modifier pour changer les textes, artistes, dates
   et contacts. Les pages HTML lisent ces données au chargement.

   Tout ce qui est marqué [TODO] ou "placeholder" est du contenu provisoire
   à remplacer par le vrai (voir CONTEXT.md pour la liste complète).
   ========================================================================== */

window.SOFTCLIP = {
  brand: {
    name: "softclip",
    // Agence 360° : management / label / publishing (retour client 2026-11-06).
    fullName: "Softclip Music",
    domain: "softclip.com", // [TODO] à confirmer : l'email est en @softclipmusic.com
    // Phrase courte (balise description / partages réseaux).
    tagline: "Agence 360° et maison d'édition indépendante. Un accompagnement artistique sur mesure, de la création à la sortie, de la promotion à la scène.",
    taglineEN: "Independent 360° music agency & publisher. Full artistic support, from concept to release, promotion, and touring.",
    // Bandeau défilant (fixé en bas de l'écran).
    marquee: ["management", "label", "publishing", "production", "promotion"],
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
     - image   : chemin vers une photo (img/artists/...) ou null
     - links   : liens plateformes (soundcloud, spotify, instagram, etc.)
     Noms anonymisés pour la preview ([Artiste 1], [Artiste 2], [Artiste 3]).
     Rôle, ville, scène, bio, liens et photo restent à confirmer [TODO].
     ------------------------------------------------------------------------ */
  artists: [
    { id: "SC-001", name: "Nappau", role: "Management / Label / Publishing / Booking", scene: "rap", cta: "inquiry", city: "Marseille", image: null,
      bio: "[TODO] Deux phrases sur l'univers de l'artiste.", links: { soundcloud: "#", instagram: "#" } },
    { id: "SC-002", name: "Candyboy", role: "Management / Label / Publishing / Booking", scene: "rap", cta: "inquiry", city: "Marseille", image: null,
      bio: "[TODO] Deux phrases sur l'univers de l'artiste.", links: { soundcloud: "#", instagram: "#" } },
    { id: "SC-003", name: "Charlie Cheswick", role: "Management / Label / Publishing / Booking", scene: "beatmaker", cta: "inquiry", city: "Paris", image: null,
      bio: "[TODO] Nom et bio à venir.", links: {} },
    { id: "SC-004", name: "JACQUES20TRA", role: "Management / Label / Publishing / Booking", scene: "beatmaker", cta: "inquiry", city: "Paris", image: "img/IMG_0368.jpg",
      bio: "Après plusieurs années à produire et jouer sur la scène électronique, JACQUES20TRA applique ce qu'il a appris sur l'espace et la dynamique des morceaux à des œuvres basées sur le digging et le sampling. Son travail alterne entre boom-bap et drumless, en gardant la boucle au centre de ses productions.", links: {} },
    // EXEMPLE fictif (scène électronique, pour montrer le filtre), à remplacer ou supprimer.
    { id: "SC-005", name: "Tuomas Norvio", role: "Booking (Europe Centrale)", scene: "electronic", city: "Helsinki", image: null,
      bio: "Artiste d'exemple : remplacer par un vrai profil du roster.", links: { youtube: "#", spotify: "#" } },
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
};
