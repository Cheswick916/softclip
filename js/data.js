/* ==========================================================================
   SOFTCLIP — CONTENU DU SITE
   --------------------------------------------------------------------------
   C'est le SEUL fichier à modifier pour changer les textes, artistes, dates
   et contacts. Les pages HTML lisent ces données au chargement.

   Tout ce qui est marqué [TODO] ou "placeholder" est du contenu provisoire
   à remplacer par le vrai (voir CONTEXT.md pour la liste complète).
   ========================================================================== */

window.SOFTCLIP = {
  brand: {
    name: "softclip",
    fullName: "Softclip Management",
    domain: "softclip.net",
    // Phrase courte (balise description / partages réseaux).
    tagline: "Management d'artistes. Garder l'énergie, le caractère et les imperfections — et leur donner une forme.",
    // Mots affichés dans les coins du hero (équivalent des mots éparpillés
    // de la home Polyamor). Gardez 6 à 8 mots courts.
    heroWords: ["garder", "l'énergie", "le", "caractère", "donner", "une forme"],
    // Bandeau défilant en bas du hero.
    marquee: ["brut → forme", "soft clipping", "talent management", "new wave ✕ classique", "keep the character"],
  },

  contact: {
    // Adresses issues du moodboard.
    emails: [
      { label: "Management", address: "management@softclip.net" },
      { label: "Antoine", address: "antoine@softclip.net" },
    ],
    city: "[TODO] Ville",
    socials: [
      { label: "Instagram", url: "https://instagram.com/" }, // [TODO] vrai lien
      { label: "SoundCloud", url: "https://soundcloud.com/" }, // [TODO]
      { label: "YouTube", url: "https://youtube.com/" }, // [TODO]
    ],
    // Types de demande proposés dans le formulaire de contact.
    requestTypes: ["Booking", "Management", "Presse", "Partenariat", "Démo / candidature"],
  },

  /* ------------------------------------------------------------------------
     ARTISTES (roster)
     Équivalent du catalogue numéroté "Records" de Polyamor.
     - id      : numéro de catalogue affiché [SC-001]
     - scene   : "electronic" ou "classical" → sert au filtre
     - image   : chemin vers une photo (img/artists/...) ou null
     - links   : liens plateformes (soundcloud, spotify, instagram, etc.)
     Les noms ci-dessous sont des PLACEHOLDERS inventés.
     ------------------------------------------------------------------------ */
  artists: [
    { id: "SC-001", name: "Artiste Un", role: "DJ / Producer", scene: "electronic", city: "Paris", image: null,
      bio: "[TODO] Deux phrases sur l'univers de l'artiste.", links: { soundcloud: "#", instagram: "#" } },
    { id: "SC-002", name: "Artiste Deux", role: "Live act", scene: "electronic", city: "Lyon", image: null,
      bio: "[TODO] Bio courte.", links: { soundcloud: "#", spotify: "#" } },
    { id: "SC-003", name: "Ensemble Trois", role: "Quatuor à cordes", scene: "classical", city: "Bruxelles", image: null,
      bio: "[TODO] Bio courte.", links: { youtube: "#", instagram: "#" } },
    { id: "SC-004", name: "Artiste Quatre", role: "DJ", scene: "electronic", city: "Marseille", image: null,
      bio: "[TODO] Bio courte.", links: { soundcloud: "#" } },
    { id: "SC-005", name: "Soliste Cinq", role: "Piano", scene: "classical", city: "Genève", image: null,
      bio: "[TODO] Bio courte.", links: { spotify: "#", youtube: "#" } },
    { id: "SC-006", name: "Artiste Six", role: "Producer / Live", scene: "electronic", city: "Berlin", image: null,
      bio: "[TODO] Bio courte.", links: { soundcloud: "#", instagram: "#" } },
  ],

  /* ------------------------------------------------------------------------
     DATES
     Équivalent de la page "Events" de Polyamor (tableau date / lieu /
     ville / pays + bouton billets). Ici : les dates des artistes du roster.
     - date    : format AAAA-MM-JJ (les dates passées sont masquées auto)
     - artist  : id d'un artiste ci-dessus
     - tickets : lien billetterie ou null
     ------------------------------------------------------------------------ */
  dates: [
    { date: "2026-11-21", artist: "SC-001", venue: "[TODO] Club", city: "Paris", country: "FR", tickets: "#" },
    { date: "2026-11-28", artist: "SC-003", venue: "[TODO] Salle", city: "Bruxelles", country: "BE", tickets: "#" },
    { date: "2026-12-05", artist: "SC-002", venue: "[TODO] Festival", city: "Lyon", country: "FR", tickets: null },
    { date: "2026-12-12", artist: "SC-006", venue: "[TODO] Club", city: "Berlin", country: "DE", tickets: "#" },
    { date: "2027-01-16", artist: "SC-005", venue: "[TODO] Auditorium", city: "Genève", country: "CH", tickets: "#" },
  ],
};
