/* ════════════════════════════════════════════════════════════════
   DONNÉES DU PORTFOLIO — un seul fichier à modifier
   ────────────────────────────────────────────────────────────────
   · AK.site      : disponibilité (affichée partout où data-avail)
   · AK.filters   : catégories de l'index (projet.html)
   · AK.projects  : les projets. Chaque projet a sa page :
                    projet.html?id=<id>  (gabarit unique : projet.html)

   AJOUTER UN PROJET
   1. Déposer les images dans assets/img/ ou assets/figma/<projet>/
      (idéalement en .webp, avec une version -900 pour les vignettes)
   2. Copier un bloc { ... } ci-dessous, changer l'id (sans espace,
      sans accent) et les textes. Les champs absents sont ignorés :
      un chapitre sans contenu n'apparaît pas.
   3. featured: n° d'ordre dans la sélection de l'accueil
      (penser à ajouter la carte correspondante dans index.html ;
      le compteur « N réalisations » de l'accueil se met à jour seul).
   4. draft: true garde un projet hors ligne : absent de l'index, des
      filtres, des compteurs et de la navigation. Retirer la ligne
      pour le publier.

   FILM (facultatif) : film: { src: 'assets/video/….mp4', poster: 'assets/video/….webp' }
     → affiché en premier chapitre « Le film du projet », lu en boucle et sans son.

   CHAPITRES : chapters: [{ k, title, text, media }]
     media : { src | video, w, h, frame, size, cap, poster, bg }
       frame : 'plain' | 'browser' (écran d'ordinateur) | 'phone'
               | 'long' (page longue qui défile dans un écran)
       size  : 'full' | 'wide' | 'half' | 'third'

   Règle d'or : uniquement des faits. Pas de chiffres inventés.
   Textes bilingues : { fr: "...", en: "..." }
   ════════════════════════════════════════════════════════════════ */
window.AK = window.AK || {};

AK.site = {
  /* ✎ Disponibilité : modifier ici, tout le site suit. open:false coupe le point animé */
  /* ✎ CV : déposer le PDF puis renseigner le chemin. Tant que la valeur est
     null, aucun bouton CV n'apparaît sur le site (rien de cassé, rien de grisé).
       cv: { fr: 'assets/documents/Aksel-Chemin-CV.pdf', en: 'assets/documents/Aksel-Chemin-CV-EN.pdf' }
     La version anglaise est facultative : sans elle, le CV français est proposé. */
  cv: null,

  availability: {
    open: true,
    fr: "À la recherche d'un stage de fin d'études",
    en: 'Looking for an end-of-studies internship',
    titleFr: "Stage de fin d'études",
    titleEn: 'End-of-studies internship',
    detailFr: "Recherche d'une agence ou d'un studio créatif · ouvert à la discussion",
    detailEn: 'Looking for an agency or a creative studio · open to discussion'
  }
};

/* Filtres de l'index. Un filtre sans projet est masqué automatiquement. */
AK.filters = [
  { id: 'all', fr: 'Tous', en: 'All' },
  { id: 'graphisme', fr: 'Design graphique', en: 'Graphic design' },
  { id: 'uiux', fr: 'UI/UX', en: 'UI/UX' },
  { id: 'web', fr: 'Développement web', en: 'Web development' },
  { id: 'communication', fr: 'Communication', en: 'Communication' },
  { id: 'motion', fr: 'Animation et vidéo', en: 'Motion design & video' }
];

(function () {
const KD = 'assets/figma/kendrick/', BG = 'assets/figma/bloisgo/';

AK.projects = [
  /* ══ KENDRICK LAMAR × UNIQLO ═══════════════════════════════════ */
  {
    id: 'kendrick-uniqlo',
    featured: 1,
    title: 'Kendrick Lamar × Uniqlo',
    filters: ['uiux', 'graphisme', 'communication'],
    kind: { fr: 'Concept e-commerce', en: 'E-commerce concept' },
    status: { fr: 'Concept fictif', en: 'Fictional concept' },
    year: '2026',
    role: { fr: 'Direction artistique, UI design, prototype', en: 'Art direction, UI design, prototype' },
    tools: ['Figma'],
    bg: '#170d0c', accent: '#E3201B',
    film: { src: 'assets/video/kendrick-uniqlo.mp4', poster: 'assets/video/kendrick-uniqlo.webp' },
    cover: KD + 'collab-affiche.webp', coverSmall: KD + 'collab-affiche-900.webp', ratio: '1440 / 900',
    alt: { fr: 'Maquette du site UT × Kendrick Lamar, page « La collab »', en: 'UT × Kendrick Lamar website mock-up, “The collab” page' },
    note: {
      fr: "Projet fictif. Cette collaboration n'existe pas : c'est une maquette de site. Uniqlo, Kendrick Lamar, les photos et les pochettes d'albums appartiennent à leurs propriétaires.",
      en: 'Fictional project. This collaboration does not exist: it is a website mock-up. Uniqlo, Kendrick Lamar, the photos and album covers belong to their owners.'
    },
    intro: {
      fr: "Dix ans de musique, quatre albums, quatre t-shirts. J'ai imaginé une capsule UT, la ligne de t-shirts graphiques d'Uniqlo, autour de l'œuvre de Kendrick Lamar, puis j'ai conçu le site qui la présente et la vend.",
      en: "Ten years of music, four albums, four t-shirts. I imagined a UT capsule (Uniqlo's graphic t-shirt line) around Kendrick Lamar's work, then designed the website that presents and sells it."
    },
    chapters: [
      {
        k: 'concept', title: { fr: 'Le concept', en: 'The concept' },
        text: {
          fr: "UT imprime depuis 2003 l'univers d'artistes, de labels et de musées sur des t-shirts. Kendrick Lamar, lui, raconte une époque à chaque album. La capsule réunit les deux : quatre pochettes, quatre t-shirts, quatre silhouettes. « Une pochette, c'est une image qu'on garde. Un t-shirt, c'est une image qu'on porte. »",
          en: 'Since 2003, UT has printed the worlds of artists, labels and museums on t-shirts. Kendrick Lamar tells an era with each album. The capsule brings the two together: four covers, four t-shirts, four silhouettes. “A cover is an image you keep. A t-shirt is an image you wear.”'
        },
        media: [{ src: KD + 'collab-rencontre.webp', w: 1440, h: 3247, frame: 'long', size: 'wide', cap: { fr: 'La collab — « Quand UT rencontre Kendrick »', en: 'The collab — “When UT meets Kendrick”' } }]
      },
      {
        k: 'albums', title: { fr: 'Quatre albums, quatre couleurs', en: 'Four albums, four colours' },
        text: {
          fr: "Chaque disque a son univers, sa palette et sa silhouette. Le site les traite comme des chapitres qui s'empilent au fil du défilement.",
          en: 'Each record has its own world, palette and silhouette. The site treats them as chapters that stack as you scroll.'
        },
        palette: [
          { c: '#D8C3A0', t: 'To Pimp a Butterfly', y: '2015' },
          { c: '#E3201B', t: 'DAMN.', y: '2017' },
          { c: '#C9A24A', t: 'Mr. Morale & The Big Steppers', y: '2022' },
          { c: '#1F4FD8', t: 'GNX', y: '2025' }
        ],
        media: [
          { src: KD + 'album-tpab.webp', w: 1440, h: 830, frame: 'plain', size: 'half', cap: { fr: 'To Pimp a Butterfly', en: 'To Pimp a Butterfly' } },
          { src: KD + 'album-damn.webp', w: 1440, h: 830, frame: 'plain', size: 'half', cap: { fr: 'DAMN.', en: 'DAMN.' } },
          { src: KD + 'album-morale.webp', w: 1440, h: 830, frame: 'plain', size: 'half', cap: { fr: 'Mr. Morale & The Big Steppers', en: 'Mr. Morale & The Big Steppers' } },
          { src: KD + 'album-gnx.webp', w: 1440, h: 830, frame: 'plain', size: 'half', cap: { fr: 'GNX', en: 'GNX' } }
        ]
      },
      {
        k: 'product', title: { fr: 'Le t-shirt cover et le lookbook', en: 'The cover t-shirt and the lookbook' },
        text: {
          fr: "Un jersey épais, une coupe droite, la pochette en grand devant et la signature de Kendrick au dos, dans la couleur de l'album. Sur le site, on choisit un album, on retourne le t-shirt, on change de coloris. Le lookbook transforme chaque époque en tenue complète : le t-shirt, le bas, l'accessoire.",
          en: 'Heavy jersey, straight cut, the cover large on the front and Kendrick’s signature on the back, in the album’s colour. On the site you pick an album, flip the t-shirt, change the colourway. The lookbook turns each era into a full outfit: the t-shirt, the bottoms, the accessory.'
        },
        media: [
          { src: KD + 'collab-tshirts.webp', w: 1440, h: 1972, frame: 'long', size: 'half', cap: { fr: 'Le t-shirt cover', en: 'The cover t-shirt' } },
          { src: KD + 'collab-lookbook.webp', w: 1440, h: 3781, frame: 'long', size: 'half', cap: { fr: 'Lookbook — « Quatre looks à porter »', en: 'Lookbook — “Four looks to wear”' } }
        ]
      },
      {
        k: 'shop', title: { fr: 'La boutique', en: 'The shop' },
        text: {
          fr: "La partie e-commerce reprend la grille et le rouge d'Uniqlo : listing par album, fiche produit, vue « porté », panier. Sur la fiche, l'animation se fait en deux temps : d'abord les informations, puis l'image.",
          en: "The e-commerce side borrows Uniqlo's grid and red: listing by album, product page, “worn” view, cart. On the product page the animation runs in two beats: information first, then the image."
        },
        media: [
          { src: KD + 'boutique-fiche.webp', w: 1440, h: 900, frame: 'browser', size: 'full', cap: { fr: 'Fiche produit — ordinateur', en: 'Product page — desktop' } },
          { src: KD + 'boutique-porte.webp', w: 1440, h: 900, frame: 'browser', size: 'half', cap: { fr: 'Vue « porté »', en: '“Worn” view' } },
          { src: KD + 'boutique-panier.webp', w: 1440, h: 900, frame: 'browser', size: 'half', cap: { fr: 'Panier ouvert', en: 'Open cart' } },
          { src: KD + 'boutique-filtre-damn.webp', w: 1440, h: 3166, frame: 'long', size: 'wide', cap: { fr: 'Filtre DAMN. — le look porté', en: 'DAMN. filter — the worn look' } }
        ]
      },
      {
        k: 'mobile', title: { fr: 'Ordinateur et mobile', en: 'Desktop and mobile' },
        text: {
          fr: "Chaque page existe en version ordinateur et mobile. Sur mobile, le survol des pochettes devient un toucher.",
          en: 'Every page exists for desktop and mobile. On mobile, hovering the covers becomes a tap.'
        },
        media: [
          { src: KD + 'mobile-affiche.webp', w: 375, h: 780, frame: 'phone', size: 'third' },
          { src: KD + 'mobile-fiche.webp', w: 375, h: 812, frame: 'phone', size: 'third' },
          { src: KD + 'mobile-porte.webp', w: 375, h: 812, frame: 'phone', size: 'third' },
          { src: KD + 'mobile-panier.webp', w: 375, h: 812, frame: 'phone', size: 'third' }
        ]
      },
      {
        k: 'proto', title: { fr: 'Interactions du prototype', en: 'Prototype interactions' },
        text: {
          fr: "Sur l'accueil, au survol d'une pochette, Kendrick apparaît sur scène dans l'univers de l'album.",
          en: 'On the home page, hover a cover and Kendrick appears on stage in that album’s world.'
        },
        media: [
          { src: KD + 'collection-survol-damn.webp', w: 1440, h: 1408, frame: 'browser', size: 'wide', cap: { fr: 'Accueil — survol de DAMN.', en: 'Home — hovering DAMN.' } },
          { src: KD + 'accueil-desktop.webp', w: 1440, h: 2855, frame: 'long', size: 'half', cap: { fr: 'Accueil — ordinateur', en: 'Home — desktop' } },
          { src: KD + 'accueil-mobile.webp', w: 375, h: 2930, frame: 'long', size: 'half', cap: { fr: 'Accueil — mobile', en: 'Home — mobile' } }
        ]
      },
      {
        k: 'end', title: { fr: 'La fin de page', en: 'The page ending' },
        media: [{ src: KD + 'collab-fin.webp', w: 1440, h: 716, frame: 'plain', size: 'full' }]
      }
    ],
    skills: { fr: ['Direction artistique', 'UI design', 'E-commerce', 'Prototypage Figma', 'Responsive'], en: ['Art direction', 'UI design', 'E-commerce', 'Figma prototyping', 'Responsive'] }
  },

  /* ══ BLOIS GO ══════════════════════════════════════════════════ */
  {
    id: 'bloisgo',
    featured: 3,
    title: 'Blois Go',
    filters: ['uiux', 'communication'],
    kind: { fr: 'Application web de jeu · UX/UI', en: 'Game web app · UX/UI' },
    status: { fr: "Projet d'équipe", en: 'Team project' },
    role: { fr: 'Direction artistique et maquettes', en: 'Art direction and mock-ups' },
    tools: ['Figma'],
    bg: '#0b1a20', accent: '#1FC8C8',
    film: { src: 'assets/video/bloisgo.mp4', poster: 'assets/video/bloisgo.webp' },
    cover: BG + 'couverture.webp', coverSmall: BG + 'couverture-900.webp', ratio: '1600 / 1000',
    alt: { fr: "Planche de couverture de Blois Go : logo, mascotte et écran d'accueil", en: 'Blois Go cover board: logo, mascot and home screen' },
    intro: {
      fr: "« Blois cache 10 œuvres. À toi de les attraper. » Blois Go est une application web de jeu en réalité augmentée pour redécouvrir Blois et la collection Fluxus de la Fondation du Doute.",
      en: '“Blois hides 10 artworks. Go catch them.” Blois Go is an augmented-reality game web app to rediscover Blois and the Fondation du Doute’s Fluxus collection.'
    },
    /* ✎ Répartition des rôles : à compléter seulement avec ce qui est confirmé.
       Ce qui est sûr aujourd'hui : projet d'équipe, et les planches/écrans
       montrés ici viennent de mon fichier Figma de direction artistique. */
    team: {
      fr: "Projet d'équipe. Ce qui est présenté ici, la direction artistique et les maquettes Figma, vient de mon fichier de travail.",
      en: 'Team project. What is shown here, the art direction and the Figma mock-ups, comes from my own working file.'
    },
    chapters: [
      {
        k: 'problem', title: { fr: 'La problématique', en: 'The brief' },
        text: {
          fr: "Comment donner envie de découvrir la collection Fluxus de la Fondation du Doute, et faire circuler les visiteurs vers des lieux moins connus de la ville ? La réponse : on marche, on scanne 10 lieux de Blois et on révèle 10 œuvres cachées, seul ou en équipe.",
          en: 'How do you make people want to discover the Fondation du Doute’s Fluxus collection, and move visitors towards lesser-known places in town? The answer: walk, scan 10 places in Blois and reveal 10 hidden artworks, alone or as a team.'
        },
        media: [{ src: BG + 'projet.webp', w: 1600, h: 684, frame: 'plain', size: 'full', cap: { fr: 'Planche « Le projet »', en: '“The project” board' } }]
      },
      {
        k: 'ux', title: { fr: 'Recherche UX et wireframes', en: 'UX research and wireframes' },
        text: {
          fr: "Avant la couleur, la structure : accueil, carte des spots, Pass Fluxus, fiche œuvre, boutique, scan, mode équipe, profil. Les wireframes fixent le parcours et la place de chaque action.",
          en: 'Structure before colour: home, spot map, Fluxus Pass, artwork card, shop, scan, team mode, profile. The wireframes set the journey and where each action lives.'
        },
        media: [{ src: BG + 'wireframes.webp', w: 2357, h: 2400, frame: 'plain', size: 'wide', cap: { fr: 'Wireframes — 8 écrans', en: 'Wireframes — 8 screens' } }]
      },
      {
        k: 'journey', title: { fr: 'Le parcours joueur', en: 'The player journey' },
        text: {
          fr: "De l'arrivée à la récompense : on découvre la carte, on suit un spot, on scanne, l'œuvre se révèle et rejoint la collection, puis on dépense ses points en boutique, jusqu'à un bon de −50 % sur l'entrée à la Fondation.",
          en: 'From arrival to reward: discover the map, follow a spot, scan, the artwork is revealed and joins the collection, then spend points in the shop, up to a −50% voucher for the Fondation’s entry.'
        },
        journey: [
          { src: BG + 'ecran-bienvenue.webp', fr: 'Bienvenue', en: 'Welcome' },
          { src: BG + 'ecran-carte.webp', fr: 'La carte', en: 'The map' },
          { src: BG + 'ecran-spot.webp', fr: 'Fiche du spot', en: 'Spot card' },
          { src: BG + 'ecran-parcours.webp', fr: 'Pass Fluxus', en: 'Fluxus Pass' },
          { src: BG + 'ecran-oeuvre.webp', fr: 'Œuvre révélée', en: 'Artwork revealed' },
          { src: BG + 'ecran-boutique.webp', fr: 'Boutique', en: 'Shop' },
          { src: BG + 'ecran-bon.webp', fr: 'Mon bon', en: 'My voucher' },
          { src: BG + 'ecran-equipe.webp', fr: 'Mode équipe', en: 'Team mode' }
        ]
      },
      {
        k: 'da', title: { fr: 'Direction artistique', en: 'Art direction' },
        text: {
          fr: "Une palette de jeu en plein air : le dégradé turquoise → azur porte l'interface, le lime récompense, le corail signale, la nuit pose le mode sombre. Unbounded pour les titres, DM Sans pour tout ce qui se lit. Tout est arrondi en pastille, sans contours : la hiérarchie vient des aplats et de la typo.",
          en: 'An outdoor game palette: the turquoise → azure gradient carries the interface, lime rewards, coral signals, night sets the dark mode. Unbounded for titles, DM Sans for everything that is read. Everything is pill-rounded with no outlines: hierarchy comes from flat colour and type.'
        },
        media: [
          { src: BG + 'couleurs.webp', w: 1600, h: 898, frame: 'plain', size: 'half', cap: { fr: 'Couleurs', en: 'Colours' } },
          { src: BG + 'typographie.webp', w: 1600, h: 713, frame: 'plain', size: 'half', cap: { fr: 'Typographie', en: 'Typography' } },
          { src: BG + 'composants.webp', w: 1600, h: 1354, frame: 'plain', size: 'full', cap: { fr: 'Composants', en: 'Components' } }
        ]
      },
      {
        k: 'mascot', title: { fr: 'Spot, la mascotte', en: 'Spot, the mascot' },
        text: {
          fr: "Une petite boule à collectionner devenue personnage : ronde, bicolore, traversée par une vague comme la Loire. Elle flotte toujours, guide le joueur, annonce les spots et fête chaque œuvre retrouvée. La tête seule sert d'icône d'app et d'avatar.",
          en: 'A small collectible ball turned character: round, two-tone, crossed by a wave like the Loire. It always floats, guides the player, announces spots and celebrates every artwork found. The head alone serves as app icon and avatar.'
        },
        media: [{ src: BG + 'mascotte.webp', w: 1600, h: 938, frame: 'plain', size: 'full', cap: { fr: 'Planche mascotte', en: 'Mascot board' } }]
      },
      {
        k: 'notif', title: { fr: 'Notifications', en: 'Notifications' },
        text: {
          fr: "Spot parle au joueur : messages courts, tutoyés, qui donnent envie de sortir marcher. Quatre types seulement, moins de 60 caractères pour le titre, jamais plus de 3 notifications par jour, aucune la nuit.",
          en: 'Spot talks to the player: short, informal messages that make you want to go for a walk. Only four types, titles under 60 characters, never more than 3 notifications a day, none at night.'
        },
        media: [{ src: BG + 'notifications.webp', w: 1600, h: 1158, frame: 'plain', size: 'full' }]
      },
      {
        k: 'onboarding', title: { fr: 'Compte et premier lancement', en: 'Account and first launch' },
        media: [
          { src: BG + 'ecran-connexion.webp', w: 700, h: 1600, frame: 'phone', size: 'third' },
          { src: BG + 'ecran-tutoriel.webp', w: 700, h: 1600, frame: 'phone', size: 'third' },
          { src: BG + 'ecran-profil.webp', w: 700, h: 1600, frame: 'phone', size: 'third' }
        ]
      }
    ],
    skills: { fr: ['UX design', 'Parcours utilisateur', 'Wireframes', 'Design system', 'Gamification', 'Travail en équipe'], en: ['UX design', 'User journeys', 'Wireframes', 'Design system', 'Gamification', 'Teamwork'] }
  },

  /* ══ CERTeM (stage) ════════════════════════════════════════════
     Visuels : Figma « MAQUETTE Kakémono » (lecture seule).
     · kakémonos = les deux versions marquées « kakémono sélectionné »
     · ManRa = deux pistes de la fiche équipement avec textes de substitution
       (les pistes contenant des données internes ne sont pas publiées) */
  {
    id: 'certem',
    featured: 5,
    title: 'CERTeM',
    filters: ['uiux', 'graphisme', 'communication'],
    kind: { fr: 'Stage · UI/UX et supports imprimés', en: 'Internship · UI/UX and print' },
    status: { fr: 'Stage de 11 semaines', en: '11-week internship' },
    period: { fr: 'Avril — juin 2026 · Tours', en: 'April — June 2026 · Tours' },
    year: '2026',
    role: { fr: 'Stagiaire UI/UX et graphisme', en: 'UI/UX and graphic design intern' },
    tools: ['Figma', 'Illustrator'],
    bg: '#0d1522', accent: '#2f6fd6',
    stage: 'hall',
    cover: 'assets/figma/certem/kakemono-a.webp', coverSmall: 'assets/figma/certem/kakemono-a-900.webp', ratio: '1041 / 2600',
    alt: { fr: 'Kakémono du CERTeM : plateforme technologique d’innovation en microélectronique', en: 'CERTeM roll-up banner: technology innovation platform in microelectronics' },
    intro: {
      fr: "Onze semaines de stage au CERTeM, à Tours. Deux missions : la refonte de l'interface ManRa, puis des kakémonos de communication scientifique, de la conception jusqu'à l'impression.",
      en: 'Eleven weeks interning at CERTeM, in Tours. Two missions: redesigning the ManRa interface, then science-communication roll-up banners, from design to print.'
    },
    missions: [
      { n: '01', fr: "Refonte UI/UX de l'interface ManRa", en: 'UI/UX redesign of the ManRa interface',
        dFr: "Rendre l'interface plus lisible et mieux organiser l'information, de la maquette Figma aux écrans finaux.",
        dEn: 'Making the interface easier to read and organising information better, from Figma mock-ups to final screens.' },
      { n: '02', fr: 'Kakémonos', en: 'Roll-up banners',
        dFr: "Conception de kakémonos de communication scientifique et préparation des fichiers pour l'impression, avec le service de reprographie de l'université.",
        dEn: "Designing roll-up banners for science communication and preparing the print files with the university's print service." }
    ],
    chapters: [
      {
        k: 'manra', title: { fr: 'ManRa : la fiche équipement', en: 'ManRa: the equipment page' },
        text: {
          fr: "Dans ManRa, l'application interne du CERTeM, j'ai repensé la fiche équipement : la localisation en tête, les photos de la machine, les caractéristiques regroupées, puis la description technique et le commentaire process. J'ai exploré douze mises en page sur Figma.",
          en: "In ManRa, CERTeM's internal application, I reworked the equipment page: location at the top, photos of the machine, grouped specifications, then the technical description and the process notes. I explored twelve layouts in Figma."
        },
        media: [
          { src: 'assets/figma/certem/manra-refonte-ordi.webp', w: 2000, h: 1389, frame: 'browser', size: 'wide', cap: { fr: 'Fiche équipement — version retravaillée, ordinateur', en: 'Equipment page — reworked version, desktop' } },
          { src: 'assets/figma/certem/manra-refonte-mobile.webp', w: 390, h: 844, frame: 'phone', size: 'third', cap: { fr: 'Version mobile', en: 'Mobile version' } }
        ],
        note: { fr: 'Textes de substitution : aucune donnée interne n’est montrée.', en: 'Placeholder text: no internal data is shown.' }
      },
      {
        k: 'kakemonos', title: { fr: 'Les kakémonos', en: 'The roll-up banners' },
        text: {
          fr: "Deux propositions pour présenter la plateforme et ses trois axes : énergie, communication, microsystèmes. Même ordre de lecture sur les deux : le logo, le titre, les trois axes, puis les partenaires en pied. J'ai préparé les fichiers d'impression avec le service de reprographie de l'université.",
          en: "Two proposals presenting the platform and its three areas: energy, communication, microsystems. The same reading order on both: logo, title, the three areas, then partners at the bottom. I prepared the print files with the university's print service."
        },
        media: [
          { src: 'assets/figma/certem/kakemono-a.webp', w: 1041, h: 2600, frame: 'plain', size: 'third', cap: { fr: 'Proposition photo', en: 'Photo version' } },
          { src: 'assets/figma/certem/kakemono-b.webp', w: 1042, h: 2600, frame: 'plain', size: 'third', cap: { fr: 'Proposition graphique', en: 'Graphic version' } }
        ]
      }
    ],
    skills: { fr: ['UI design', 'Figma', 'Supports imprimés', 'Communication scientifique'], en: ['UI design', 'Figma', 'Print', 'Science communication'] }
  },

  /* ══ AFFICHES ══════════════════════════════════════════════════ */
  {
    id: 'nike-slam-dunk', featured: 2,
    title: 'Nike × Slam Dunk',
    filters: ['graphisme'],
    kind: { fr: 'Affiche', en: 'Poster' },
    status: { fr: 'Projet personnel', en: 'Personal project' },
    role: { fr: 'Conception et réalisation', en: 'Concept and execution' },
    tools: ['Illustrator', 'Photoshop'],
    stage: 'concrete', bg: '#17130f',
    cover: 'assets/img/slamdunk-1600.webp', coverSmall: 'assets/img/slamdunk-900.webp', full: 'assets/img/slamdunk-1600.webp', ratio: '707 / 1000',
    alt: { fr: 'Affiche Nike × Slam Dunk', en: 'Nike × Slam Dunk poster' },
    intro: { fr: "Une affiche personnelle qui fait se rencontrer Nike et le manga Slam Dunk : deux joueurs en plein duel, et le « Just Do It. » en tête d'affiche.", en: 'A personal poster where Nike meets the Slam Dunk manga: two players mid-duel, with “Just Do It.” as the headline.' },
    chapters: [
      { k: 'da', title: { fr: 'Composition', en: 'Composition' }, text: { fr: "Fond clair, illustration au centre, slogan court en haut et logo Slam Dunk en bas : l'affiche se lit de haut en bas, du message à l'action. Le rouge des maillots est la seule couleur franche, ce qui garde l'œil sur le duel.", en: 'Light background, illustration in the middle, a short slogan on top and the Slam Dunk logo at the bottom: the poster reads top to bottom, from message to action. The red of the jerseys is the only strong colour, which keeps the eye on the duel.' },
        details: [{ x: 50, y: 10, fr: 'Slogan', en: 'Slogan' }, { x: 50, y: 52, fr: 'Le duel', en: 'The duel' }, { x: 50, y: 92, fr: 'Signature', en: 'Sign-off' }] }
    ]
  },
  {
    id: 'porsche-911', featured: 4,
    title: 'Porsche 911',
    filters: ['graphisme'],
    kind: { fr: 'Affiche', en: 'Poster' },
    status: { fr: 'Projet personnel', en: 'Personal project' },
    role: { fr: 'Conception et réalisation', en: 'Concept and execution' },
    tools: ['Illustrator', 'Photoshop'],
    stage: 'gallery', bg: '#151515',
    cover: 'assets/img/porsche-1600.webp', coverSmall: 'assets/img/porsche-900.webp', full: 'assets/img/porsche-1600.webp', ratio: '707 / 1000',
    alt: { fr: 'Affiche Porsche 911', en: 'Porsche 911 poster' },
    intro: { fr: "La Porsche 911 vue du dessus, traitée comme une page de catalogue : beaucoup de blanc, des bandes noires verticales et le « 911 » en très grand.", en: 'The Porsche 911 seen from above, treated like a catalogue page: plenty of white, vertical black stripes and a huge “911”.' },
    chapters: [
      { k: 'da', title: { fr: 'Composition', en: 'Composition' }, text: { fr: "Symétrie verticale, voiture centrée en vue zénithale, wordmark Porsche en tête et chiffres 911 en contour en pied d'affiche. La palette se limite au gris, au noir et à une touche de rouge, pour laisser parler la forme.", en: 'Vertical symmetry, car centred in top view, Porsche wordmark at the top and outlined 911 numerals at the bottom. The palette is limited to grey, black and a touch of red, to let the shape speak.' },
        details: [{ x: 50, y: 5, fr: 'Wordmark', en: 'Wordmark' }, { x: 50, y: 44, fr: 'Vue zénithale', en: 'Top view' }, { x: 50, y: 90, fr: '911 en contour', en: 'Outlined 911' }] }
    ]
  },
  {
    id: 'max-verstappen', featured: 7,
    title: 'Max Verstappen',
    filters: ['graphisme'],
    kind: { fr: 'Affiche', en: 'Poster' },
    status: { fr: 'Projet personnel', en: 'Personal project' },
    role: { fr: 'Conception et réalisation', en: 'Concept and execution' },
    tools: ['Photoshop', 'Illustrator'],
    stage: 'magazine', bg: '#0d1022',
    cover: 'assets/img/verstappen-1600.webp', coverSmall: 'assets/img/verstappen-900.webp', full: 'assets/img/verstappen-1600.webp', ratio: '707 / 1000',
    alt: { fr: 'Affiche Max Verstappen', en: 'Max Verstappen poster' },
    intro: { fr: "Une affiche consacrée à Max Verstappen : portrait en combinaison Red Bull, nom en rouge et monoplace en bas de page.", en: 'A poster about Max Verstappen: portrait in Red Bull overalls, name in red and the single-seater at the bottom.' },
    chapters: [
      { k: 'da', title: { fr: 'Composition', en: 'Composition' }, text: { fr: "Le portrait occupe le haut, le nom en capitales rouges fait la jonction avec la monoplace. Une citation et une signature ferment la composition sur fond blanc. Le contraste entre le bleu nuit, le rouge et le blanc donne la vitesse sans effet ajouté.", en: 'The portrait takes the top, the name in red capitals links it to the car. A quote and a signature close the layout on a white background. The contrast between navy, red and white suggests speed without added effects.' },
        details: [{ x: 50, y: 28, fr: 'Portrait', en: 'Portrait' }, { x: 50, y: 63, fr: 'Nom + monoplace', en: 'Name + car' }, { x: 50, y: 90, fr: 'Citation', en: 'Quote' }] }
    ]
  },
  {
    id: 'rayan-cherki',
    title: 'Rayan Cherki',
    filters: ['graphisme'],
    kind: { fr: 'Affiche', en: 'Poster' },
    status: { fr: 'Projet personnel', en: 'Personal project' },
    role: { fr: 'Conception et réalisation', en: 'Concept and execution' },
    tools: ['Photoshop', 'Illustrator'],
    stage: 'concrete', bg: '#0f1a24',
    cover: 'assets/img/cherki-1600.webp', coverSmall: 'assets/img/cherki-900.webp', full: 'assets/img/cherki-1600.webp', ratio: '707 / 1000',
    alt: { fr: 'Affiche Rayan Cherki — Manchester City', en: 'Rayan Cherki poster — Manchester City' },
    intro: { fr: "Rayan Cherki sous le maillot de Manchester City : joueur détouré en pleine célébration, nom à la verticale et bleu ciel du club.", en: 'Rayan Cherki in the Manchester City shirt: cut-out player mid-celebration, vertical name and the club’s sky blue.' },
    chapters: [
      { k: 'da', title: { fr: 'Composition', en: 'Composition' }, text: { fr: "Le détourage du joueur porte toute l'affiche. Le nom posé à la verticale et les informations en périphérie laissent le centre libre ; le bleu ciel structure l'ensemble.", en: 'The player cut-out carries the whole poster. The vertical name and peripheral information keep the centre clear; sky blue structures everything.' } }
    ]
  },
  {
    id: 'ufo-street',
    title: 'UFO Street',
    filters: ['graphisme', 'communication'],
    kind: { fr: 'Affiche événementielle', en: 'Event poster' },
    status: { fr: 'Projet pédagogique — SAÉ', en: 'Academic project — SAÉ' },
    year: '2025',
    role: { fr: "Conception de l'affiche", en: 'Poster design' },
    tools: ['Illustrator', 'Photoshop'],
    stage: 'concrete', bg: '#0c1330',
    cover: 'assets/img/ufo-street-900.webp', coverSmall: 'assets/img/ufo-street-900.webp', full: 'ufo-street.jpg', ratio: '848 / 1200',
    alt: { fr: 'Affiche UFO Street', en: 'UFO Street poster' },
    intro: { fr: "L'affiche de l'événement UFO Street du 11 avril 2025, réalisée dans le cadre d'une SAÉ à l'IUT de Blois.", en: 'The poster for the UFO Street event on 11 April 2025, made for a SAÉ (situated learning project) at IUT de Blois.' },
    chapters: [
      { k: 'context', title: { fr: 'Contexte', en: 'Context' }, text: { fr: "Projet pédagogique : communiquer sur un événement sportif de rue. L'affiche doit attirer l'œil de loin et donner la date, les horaires et le lieu sans effort.", en: 'An academic project: promoting a street sports event. The poster has to catch the eye from afar and give the date, times and place effortlessly.' } },
      { k: 'da', title: { fr: 'Composition', en: 'Composition' }, text: { fr: "Un bleu franc, un joueur en plein dunk qui traverse le format, le titre en capitales en pied d'affiche et un bloc d'informations pratiques lisible d'un coup d'œil.", en: 'A bold blue, a player mid-dunk crossing the format, the title in capitals at the bottom and a block of practical information readable at a glance.' } }
    ],
    skills: { fr: ['Communication événementielle', "Hiérarchie de l'information", 'Composition'], en: ['Event communication', 'Information hierarchy', 'Composition'] }
  },

  /* ══ WEB ═══════════════════════════════════════════════════════ */
  {
    id: 'fondation-du-doute', featured: 6,
    title: 'Fondation du Doute',
    filters: ['web', 'uiux'],
    kind: { fr: 'Recréation de site web', en: 'Website recreation' },
    status: { fr: 'Projet pédagogique', en: 'Academic project' },
    role: { fr: 'Intégration', en: 'Front-end integration' },
    tools: ['HTML5', 'CSS3', 'JavaScript'],
    bg: '#17140f',
    cover: 'assets/posters/fondation-du-doute-1.webp', ratio: '1280 / 614', video: 'fondation-du-doute.mp4',
    alt: { fr: 'Recréation du site de la Fondation du Doute', en: 'Recreation of the Fondation du Doute website' },
    intro: { fr: "La recréation fidèle du site de la Fondation du Doute à Blois, lieu d'art contemporain dédié à l'œuvre de Ben.", en: 'A faithful recreation of the website of the Fondation du Doute in Blois, a contemporary art venue dedicated to the work of Ben.' },
    chapters: [
      { k: 'context', title: { fr: 'Contexte', en: 'Context' }, text: { fr: "Exercice d'intégration : reproduire un site existant au plus près, en respectant sa charte graphique, puis l'adapter à tous les écrans.", en: 'An integration exercise: reproducing an existing website as closely as possible, respecting its brand guidelines, then adapting it to every screen.' },
        media: [{ video: 'fondation-du-doute.mp4', poster: 'assets/posters/fondation-du-doute-1.webp', w: 1888, h: 906, frame: 'browser', size: 'full', cap: { fr: 'Démonstration — navigation dans le site', en: 'Demo — browsing the site' } }] },
      { k: 'da', title: { fr: 'Intégration', en: 'Integration' }, text: { fr: "Respect de la charte d'origine : typographie, tons beige et doré, grille éditoriale. Contenus dynamiques intégrés en JavaScript et adaptation responsive complète.", en: 'Faithful to the original guidelines: typography, beige and gold tones, editorial grid. Dynamic content in JavaScript and a fully responsive adaptation.' },
        media: [{ src: 'assets/posters/fondation-du-doute.webp', w: 1280, h: 614, frame: 'browser', size: 'half' }, { src: 'assets/posters/fondation-du-doute-2.webp', w: 1280, h: 614, frame: 'browser', size: 'half' }] }
    ],
    skills: { fr: ['Intégration fidèle', 'Charte graphique', 'JavaScript', 'Responsive'], en: ['Pixel-faithful integration', 'Brand guidelines', 'JavaScript', 'Responsive'] }
  },
  {
    id: 'elden-ring',
    title: 'Elden Ring',
    filters: ['web'],
    kind: { fr: 'Site web · HTML & CSS', en: 'Website · HTML & CSS' },
    status: { fr: 'Site statique', en: 'Static site' },
    year: '2024',
    role: { fr: 'Design et intégration', en: 'Design and front-end' },
    tools: ['HTML5', 'CSS3', 'Flexbox', 'CSS Grid'],
    bg: '#14120d',
    cover: 'assets/posters/elden-ring-cover.webp', ratio: '1280 / 611', video: 'elden-ring.mp4',
    alt: { fr: 'Site Elden Ring', en: 'Elden Ring website' },
    intro: { fr: "Un site thématique sur le jeu Elden Ring, réalisé entièrement en HTML et CSS.", en: 'A themed website about the game Elden Ring, built entirely in HTML and CSS.' },
    chapters: [
      { k: 'context', title: { fr: 'Contexte', en: 'Context' }, text: { fr: "Un des premiers sites que j'ai construits de A à Z : l'occasion de travailler la structure HTML, la mise en page en Flexbox et Grid, et le responsive.", en: 'One of the first sites I built from scratch: a chance to work on HTML structure, Flexbox and Grid layouts, and responsive design.' },
        media: [{ video: 'elden-ring.mp4', poster: 'assets/posters/elden-ring-cover.webp', w: 1920, h: 916, frame: 'browser', size: 'full' }] },
      { k: 'da', title: { fr: 'Mise en page', en: 'Layout' }, text: { fr: "Mise en page immersive sur fond sombre, cartes dorées qui rappellent l'univers du jeu, intégration d'un lecteur Spotify et d'un formulaire d'inscription.", en: 'An immersive layout on a dark background, golden cards echoing the game’s world, an embedded Spotify player and a sign-up form.' },
        media: [{ src: 'assets/posters/elden-ring-1.webp', w: 1280, h: 611, frame: 'browser', size: 'half' }, { src: 'assets/posters/elden-ring-2.webp', w: 1280, h: 611, frame: 'browser', size: 'half' }] }
    ],
    skills: { fr: ['HTML sémantique', 'Flexbox & Grid', 'Responsive'], en: ['Semantic HTML', 'Flexbox & Grid', 'Responsive'] }
  },
  {
    id: 'cap-cine',
    title: "Cap'Ciné",
    filters: ['web'],
    kind: { fr: 'Site web · WordPress & CMS', en: 'Website · WordPress & CMS' },
    status: { fr: 'Recréation de site', en: 'Website recreation' },
    year: '2026',
    role: { fr: 'Intégration et CMS', en: 'Front-end and CMS' },
    tools: ['WordPress', 'HTML5', 'CSS3', 'JavaScript'],
    bg: '#120c0c',
    cover: 'assets/posters/cap-cine.webp', ratio: '1280 / 585', video: 'cap-ciné.mp4',
    alt: { fr: "Recréation du site Cap'Ciné", en: "Recreation of the Cap'Ciné website" },
    intro: { fr: "La recréation du site du cinéma Cap'Ciné, avec WordPress et un CMS personnalisé.", en: "A recreation of the Cap'Ciné cinema website, with WordPress and a custom CMS." },
    chapters: [
      { k: 'context', title: { fr: 'Contexte', en: 'Context' }, text: { fr: "Projet centré sur la gestion de contenu : un site de cinéma vit au rythme des séances et des films à l'affiche, il doit pouvoir être mis à jour simplement.", en: 'A project centred on content management: a cinema website lives by its showtimes and films, so it has to be easy to update.' },
        media: [{ video: 'cap-ciné.mp4', poster: 'assets/posters/cap-cine.webp', w: 1894, h: 866, frame: 'browser', size: 'full' }] },
      { k: 'da', title: { fr: 'Interface', en: 'Interface' }, text: { fr: "Fond sombre, grille d'affiches de films, navigation claire. Conception responsive et attention portée aux performances.", en: 'Dark background, a grid of film posters, clear navigation. Responsive design with attention to performance.' },
        media: [{ src: 'assets/posters/cap-cine-1.webp', w: 1280, h: 585, frame: 'browser', size: 'half' }, { src: 'assets/posters/cap-cine-2.webp', w: 1280, h: 585, frame: 'browser', size: 'half' }] }
    ],
    skills: { fr: ['WordPress', 'CMS', 'Responsive'], en: ['WordPress', 'CMS', 'Responsive'] }
  },

  /* ══ MOTION ════════════════════════════════════════════════════ */
  {
    id: 'motion-tsa', featured: 8, simple: true,   /* simple : carte seule, pas d'étude de cas */
    blurb: { fr: "Trois clips animés sur After Effects pour un projet de sensibilisation au trouble du spectre de l'autisme.", en: 'Three After Effects clips for an awareness project about autism spectrum disorder.' },
    title: { fr: 'Sensibilisation TSA', en: 'ASD awareness' },
    filters: ['motion', 'communication'],
    kind: { fr: 'Animation · 3 clips', en: 'Motion design · 3 clips' },
    status: { fr: 'Projet de sensibilisation', en: 'Awareness project' },
    year: '2025',
    role: { fr: 'Animation', en: 'Animation' },
    tools: ['After Effects'],
    bg: '#10122a',
    cover: 'assets/posters/tsa-1.webp', ratio: '4 / 3', video: 'TSA.mp4',
    alt: { fr: 'Animation de sensibilisation au TSA', en: 'ASD awareness animation' },
    intro: { fr: "Une série de trois clips animés pour un projet de sensibilisation au Trouble du Spectre de l'Autisme (TSA).", en: 'A series of three animated clips for an awareness project about Autism Spectrum Disorder (ASD).' },
    chapters: [
      { k: 'context', title: { fr: 'Contexte', en: 'Context' }, text: { fr: "Des formats courts, pensés pour accompagner un message de sensibilisation : typographie animée, formes simples, transitions.", en: 'Short formats designed to support an awareness message: animated typography, simple shapes, transitions.' } },
      { k: 'clips', title: { fr: 'Les clips', en: 'The clips' }, text: { fr: "Aplats de couleur, typographie grasse et un motif d'œil récurrent qui relie les trois clips.", en: 'Flat colours, bold typography and a recurring eye motif linking the three clips.' },
        media: [
          { video: 'TSA.mp4', poster: 'assets/posters/tsa-1.webp', w: 1920, h: 1440, frame: 'plain', size: 'third', cap: { fr: 'TSA — générique', en: 'ASD — title' } },
          { video: 'Eye tracking.mp4', poster: 'assets/posters/eye-tracking-1.webp', w: 960, h: 720, frame: 'plain', size: 'third', cap: { fr: 'Eye tracking', en: 'Eye tracking' } },
          { video: 'oeil motion design.mp4', poster: 'assets/posters/oeil-1.webp', w: 1920, h: 1080, frame: 'plain', size: 'third', cap: { fr: 'Œil — animation', en: 'Eye — motion graphics' } }
        ] }
    ],
    skills: { fr: ['Typographie animée', 'Rythme', 'After Effects'], en: ['Kinetic typography', 'Timing', 'After Effects'] }
  },

  /* ══ IDENTITÉ & ILLUSTRATION ═══════════════════════════════════ */
  {
    id: 'logo-ak',
    title: { fr: 'Logo Ak.', en: 'Ak. logo' },
    filters: ['graphisme'],
    kind: { fr: 'Identité visuelle', en: 'Visual identity' },
    status: { fr: 'Projet personnel', en: 'Personal project' },
    role: { fr: 'Création', en: 'Design' },
    tools: ['Illustrator'],
    bg: '#0E0D0B',
    cover: 'assets/img/logo-ak-cover-900.webp', full: 'assets/img/logo-ak-cover.webp', ratio: '16 / 10',
    alt: { fr: 'Logo Ak. orange sur fond noir', en: 'Orange Ak. logo on black' },
    intro: { fr: "Mon logo personnel « Ak. », construit à partir de mes initiales. Autour de lui, j'ai posé une identité simple : trois couleurs, trois typographies et quelques règles d'usage.", en: 'My personal “Ak.” logo, built from my initials. Around it I set a simple identity: three colours, three typefaces and a few usage rules.' },
    chapters: [
      { k: 'da', title: { fr: 'Construction', en: 'Construction' }, text: { fr: "Un A large et un k compact, en formes géométriques nettes, fermés par un point. Le diamètre du point sert d'unité : c'est la marge à laisser libre autour du logo.", en: 'A wide A and a compact k, in clean geometric shapes, closed by a dot. The dot’s diameter is the unit: it is the clear space to keep around the logo.' },
        media: [{ src: 'assets/img/logo-ak-cover.webp', w: 2000, h: 1250, frame: 'plain', size: 'full', cap: { fr: 'Version principale', en: 'Main version' } }, { src: 'assets/img/logo-ak-construction.webp', w: 2000, h: 1250, frame: 'plain', size: 'full', cap: { fr: 'Zone de protection : x = diamètre du point', en: 'Clear space: x = dot diameter' } }] },
      { k: 'versions', title: { fr: 'Couleurs', en: 'Colours' }, text: { fr: "Le logo se décline en quatre versions, dans les couleurs du portfolio : l'orange, un noir chaud et un blanc cassé.", en: 'The logo comes in four versions, in the portfolio’s colours: orange, a warm black and an off-white.' },
        media: [{ src: 'assets/img/logo-ak-versions.webp', w: 2000, h: 1250, frame: 'plain', size: 'full', cap: { fr: 'Orange sur noir, noir sur papier, noir sur orange, orange sur blanc', en: 'Orange on black, black on paper, black on orange, orange on white' } }, { src: 'assets/img/logo-ak-palette.webp', w: 2000, h: 1250, frame: 'plain', size: 'full', cap: { fr: 'Orange, noir et papier', en: 'Orange, black and paper' } }] },
      { k: 'typo', title: { fr: 'Typographies', en: 'Typefaces' }, text: { fr: "Syne pour les titres et le texte, Instrument Serif en italique pour les accents, Syne Mono pour les repères et légendes.", en: 'Syne for headings and text, Instrument Serif italic for accents, Syne Mono for labels and captions.' },
        media: [{ src: 'assets/img/logo-ak-typo.webp', w: 2000, h: 1250, frame: 'plain', size: 'full', cap: { fr: 'Syne, Instrument Serif et Syne Mono', en: 'Syne, Instrument Serif and Syne Mono' } }] },
      { k: 'usages', title: { fr: 'Sur le site', en: 'On the site' }, text: { fr: "Le logo sert de favicon, d'icône d'application et d'écran d'ouverture de ce portfolio.", en: 'The logo is the favicon, the app icon and the opening screen of this portfolio.' },
        media: [{ src: 'assets/img/logo-ak-usages.webp', w: 2000, h: 1250, frame: 'plain', size: 'full', cap: { fr: 'Favicon, écran d’ouverture et icône', en: 'Favicon, opening screen and icon' } }] }
    ],
    skills: { fr: ['Monogramme', 'Identité visuelle', 'Déclinaison'], en: ['Monogram', 'Visual identity', 'Adaptation'] }
  },
  {
    id: 'avatars', simple: true,
    blurb: { fr: 'Quatre avatars déclinés en deux styles : un aplat coloré et un trait linéaire.', en: 'Four avatars in two styles: bold flat colour and a clean line.' },
    title: { fr: "Jeu d'avatars", en: 'Avatar set' },
    filters: ['graphisme'],
    kind: { fr: 'Illustration · 2 styles', en: 'Illustration · 2 styles' },
    status: { fr: 'Projet personnel', en: 'Personal project' },
    role: { fr: 'Illustration', en: 'Illustration' },
    tools: ['Illustrator'],
    bg: '#15130f',
    cover: 'assets/img/avatars-aplat.webp', ratio: '661 / 655', contain: true, coverBg: '#ffffff',
    alt: { fr: 'Avatars illustrés, style aplat', en: 'Illustrated avatars, flat style' },
    intro: { fr: "Un set de quatre avatars déclinés en deux styles : un aplat expressif aux couleurs vives, et un trait linéaire épuré.", en: 'A set of four avatars in two styles: an expressive flat style with vivid colours, and a clean line style.' },
    chapters: [
      { k: 'da', title: { fr: 'Deux langages', en: 'Two languages' }, text: { fr: "Un exercice de cohérence : garder les mêmes personnages reconnaissables d'un style à l'autre, tout en changeant complètement de langage graphique.", en: 'An exercise in consistency: keeping the same characters recognisable from one style to the other while completely changing the graphic language.' },
        media: [{ src: 'assets/img/avatars-aplat.webp', w: 661, h: 655, frame: 'plain', size: 'half', bg: '#ffffff' }, { src: 'assets/img/avatars-lineaire.webp', w: 676, h: 648, frame: 'plain', size: 'half', bg: '#ffffff' }] }
    ],
    skills: { fr: ['Illustration vectorielle', 'Cohérence stylistique'], en: ['Vector illustration', 'Stylistic consistency'] }
  }
];
})();
