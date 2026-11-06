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
    domain: "softclip.com",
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
      { label: "Management", address: "management@softclip.com" },
      { label: "Antoine", address: "antoine@softclip.com" },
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
     Noms anonymisés pour la preview ([Artiste 1], [Artiste 2], [Artiste 3]).
     Rôle, ville, scène, bio, liens et photo restent à confirmer [TODO].
     ------------------------------------------------------------------------ */
  artists: [
    { id: "SC-001", name: "[Artiste 1]", role: "[TODO] rôle", scene: "electronic", city: "[TODO] ville", image: null,
      bio: "[TODO] Deux phrases sur l'univers de l'artiste.", links: { soundcloud: "#", instagram: "#" } },
    { id: "SC-002", name: "[Artiste 2]", role: "[TODO] rôle", scene: "electronic", city: "[TODO] ville", image: null,
      bio: "[TODO] Deux phrases sur l'univers de l'artiste.", links: { soundcloud: "#", instagram: "#" } },
    { id: "SC-003", name: "[Artiste 3]", role: "[TODO] rôle", scene: "electronic", city: "[TODO] ville", image: null,
      bio: "[TODO] Nom et bio à venir.", links: {} },
    // EXEMPLE fictif (scène classique, pour montrer le filtre) — à remplacer ou supprimer.
    { id: "SC-004", name: "[Exemple] Ensemble", role: "Quatuor à cordes", scene: "classical", city: "[TODO] ville", image: null,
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
  // [TODO] Dates d'EXEMPLE pour montrer le rendu — à remplacer par les vraies.
  dates: [
    { date: "2026-11-21", artist: "SC-001", venue: "[Exemple] Club", city: "Paris", country: "FR", tickets: "#" },
    { date: "2026-12-05", artist: "SC-002", venue: "[Exemple] Festival", city: "Lyon", country: "FR", tickets: null },
    { date: "2026-12-12", artist: "SC-003", venue: "[Exemple] Club", city: "Berlin", country: "DE", tickets: "#" },
  ],
};
