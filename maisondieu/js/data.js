/* ==========================================================================
   MAISON DIEU : CONTENU DE LA PAGE DU LABEL
   --------------------------------------------------------------------------
   C'est le SEUL fichier à modifier pour le contenu.

   Principe des catégories (« OUR WORK », un écran par catégorie) :
   - une catégorie SANS contenu (items vide, pas de text) affiche
     « COMING SOON » quand on l'ouvre ;
   - dès qu'on y ajoute des items (ou un text), elle s'ouvre sur sa fiche,
     avec ses images qui défilent : rien d'autre à changer.

   Tout ce qui est marqué [TODO] est provisoire.
   ========================================================================== */

window.MAISONDIEU = {
  name: "Maison Dieu",
  year: 2026,

  // Petite ligne sous le nom, à gauche du haut de page.
  kicker: "// french independent label",

  // Paragraphe à droite du haut de page (en capitales à l'affichage).
  // [TODO] à valider par le label.
  intro: "French independent label. Home of Candyboy & Nappau. Raw sound, night vision, no compromise.",

  // Clip en fond (mur du haut de page et écrans) : vidéo muette en boucle.
  // Format conseillé : mp4 H.264, 640×480 ou 1280×720, < 6 Mo.
  video: "video/gulliver-mode.mp4",
  videoCredit: "Nappau — Gulliver Mode",

  /* ------------------------------------------------------------------------
     CATÉGORIES (« OUR WORK »), dans l'ordre des écrans
     - id     : identifiant (lien direct : maisondieu.softclipmusic.com/#artists)
     - title  : nom affiché sur l'écran et dans la liste
     - screen : ce que montre l'écran : "video" (le clip), "emblem" (le logo),
                ou "static" (neige)
     - items  : fiches qui défilent quand on ouvre. Champs :
                title, subtitle (petite ligne), image, text, role, links
                links : { spotify, instagram, soundcloud, youtube, apple,
                          bandcamp, deezer, shop } (adresses complètes)
     - text   : texte affiché à l'ouverture (Vision), en paragraphes ;
                { h: "Titre" } pour un intertitre.
     ------------------------------------------------------------------------ */
  categories: [
    {
      id: "release",
      title: "Release",
      screen: "video",
      // Exemple d'item (sortie) :
      // { title: "Gulliver Mode", subtitle: "Nappau · Clip · 2026", image: "img/releases/gulliver.jpg",
      //   text: "Une phrase sur la sortie.", role: "Clip, production",
      //   links: { spotify: "https://...", youtube: "https://..." } },
      items: [],
    },
    {
      id: "artists",
      title: "Artists",
      screen: "video",
      items: [
        { title: "Candyboy", subtitle: "Rap · Marseille · 24R", image: "img/artists/candyboy.jpg",
          text: "Membre fondateur du collectif 24R. Révélé sur « Voix Cassette France ».",
          role: "Artiste",
          links: { instagram: "https://www.instagram.com/candyboy24r/", soundcloud: "https://soundcloud.com/user-951846866" } },
        { title: "Nappau", subtitle: "Rap · Marseille · 24R", image: "img/artists/nappau.jpg",
          text: "Membre fondateur du collectif 24R. Premier projet : « Voix Cassette France ».",
          role: "Artiste",
          links: { instagram: "https://www.instagram.com/nappau24/", soundcloud: "https://soundcloud.com/nappau" } },
      ],
    },
    {
      id: "vision",
      title: "Vision",
      screen: "emblem",
      // [TODO] Texte à écrire par le label. Ci-dessous : une trame à remplacer.
      // Pour une version anglaise, ajouter en dessous `textEN: [ ... ]`.
      text: [
        { h: "Vision" },
        "[TODO] Deux ou trois phrases sur ce que défend Maison Dieu : la musique, les artistes, la façon de travailler.",
        { h: "Ce qu'on fait" },
        "[TODO] Sorties (singles, EP, albums), clips, développement d'artistes, édition, merchandising.",
        { h: "Maison" },
        "Un label de Softclip Music, basé en France.",
      ],
    },
    {
      id: "merchandising",
      title: "Merchandising",
      screen: "static",
      // Plus tard : une pièce par item (title, subtitle = prix, image, links: { shop: "https://..." }).
      items: [],
    },
  ],

  // Menu déroulant (en haut à droite), dans cet ordre. "contact" mène au
  // formulaire de softclip, pré-réglé sur « Label ».
  menu: ["vision", "release", "artists", "merchandising", "contact"],
};
