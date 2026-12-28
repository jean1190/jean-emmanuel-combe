/* Fine-Press Heritage Editorial Landing Page — Nicole Moreau (80 ans)
 * 1946 -> vers 1695 · 250 ans d'histoire · 7 générations · 59 ancêtres directs établis sur actes originaux.
 * Progressive disclosure architecture: lean high-impact showcase on the One-Page,
 * full depth in native <dialog> drawers & readers.
 */

(function () {
  "use strict";

  const ROMAN_GEN = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII" };
  const ROMAN_STORY = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII", 8: "VIII", 9: "IX" };
  const LINEAGE_ENTRY_POINTS = {
    all: "nicole-moreau",
    "val-doise-aisne": "louis-desire-moreau",
    "belgique-hainaut": "hortense-delabre",
    "oran-tlemcen": "louise-serfati",
  };
  const OVERVIEW_GEN_META = [
    { gen: 1, title: "Gén.\u00a0I · Nicole", era: "1946" },
    { gen: 2, title: "Gén.\u00a0II · Parents", era: "1913\u20131925" },
    { gen: 3, title: "Gén.\u00a0III · Grands\u2011parents", era: "1862\u20131885" },
    { gen: 4, title: "Gén.\u00a0IV · Arrière\u2011GP", era: "1821\u20131862" },
    { gen: 5, title: "Gén.\u00a0V · 5ᵉ gén.", era: "v.\u00a01781\u20131811" },
    { gen: 6, title: "Gén.\u00a0VI · Doyen 1725", era: "v.\u00a01725\u20131784" },
    { gen: 7, title: "Gén.\u00a0VII · Fin XVIIᵉ", era: "v.\u00a01695\u20131760" },
  ];

  // Complete, natural editorial summaries (each with a conjugated verb, never repeating titles)
  const STORY_HOOKS = {
    1: "Mariés à Oran en juin 1920, Élie Serfati et Djohar Bentata traversent la Méditerranée pour s’installer dans la Nièvre, où naît ta mère Louise cinq ans plus tard.",
    2: "Ton oncle Louis Moreau, frère aîné de ton père, tombe à vingt ans dans l’Aisne le 25 mai 1917 et reste gravé dans la mémoire familiale.",
    3: "Dans les collines du Hainaut belge, les familles Hardy, Delabre et Cornil se transmettent le travail du lin sur plusieurs générations, jusqu’à ta grand-mère Hortense.",
    4: "En octobre 1810, son fils Michel doit déclarer sa disparition sous serment à la mairie d’Éragny pour obtenir le droit de se marier.",
    5: "Le 28 janvier 1805 à Éragny, le vigneron Germain Valleran marie ses deux enfants dans la même matinée, unissant sa fille Honorine à ton aïeul Louis Moreau.",
    6: "Le 27 août 1799 à midi, Jean\u2011Louis Petit et Marie\u2011Jeanne Naftel s’unissent lors d’une cérémonie civile collective imposée par le calendrier républicain.",
    7: "À une heure d’intervalle, le 11 octobre 1796, les familles Trou et Davion échangent leurs alliances lors de deux mariages célébrés en miroir.",
    8: "Orpheline à Pontoise, elle est recueillie de l’autre côté de l’Oise par deux vignerons d’Éragny qui l’élèvent comme leur propre fille.",
    9: "À quarante\u2011huit heures d’intervalle, le tailleur Louis Delaisse à Pontoise et le vigneron Germain Valleran à Éragny portent leurs revendications aux États généraux.",
  };

  // Sober inline SVG situation maps per chronicle (built from Natural Earth 10m paths in CARTE_GEO_DATA)
  const STORY_LOCATOR_MAPS = {
    "elie-djohar-oran-nievre": {
      region: "Algérie & France · Méditerranée",
      aria: "Carte de situation : d’Oran et Tlemcen en Algérie vers Varennes-lès-Nevers dans la Nièvre et Oigny-en-Valois dans l’Aisne",
      viewBox: [40, 185, 1320, 1630],
      focusIsos: ["FRA", "DZA"],
      contextIsos: ["ESP", "MAR", "TUN", "ITA", "BEL", "LUX", "CHE", "DEU", "GBR", "PRT"],
      countryLabels: [
        { text: "FRANCE", x: 675, y: 815 },
        { text: "ALGÉRIE", x: 875, y: 1745 },
        { text: "Méditerranée", x: 925, y: 1365, kind: "sea" },
      ],
      routes: [
        { from: [-0.6331, 35.6969], to: [3.1478, 47.0128], cx: 880, cy: 1120, color: "#6e2424" },
        { from: [3.1478, 47.0128], to: [3.1369, 49.2189], cx: 830, cy: 512, color: "#1e4f8a" },
      ],
      points: [
        { label: "Oran", lon: -0.6331, lat: 35.6969, color: "#6e2424", primary: true, dx: 10, dy: 4, anchor: "start" },
        { label: "Tlemcen", lon: -1.315, lat: 34.8783, color: "#8a3f1d", dx: -10, dy: 8, anchor: "end" },
        { label: "Varennes-lès-Nevers", lon: 3.1478, lat: 47.0128, color: "#6e2424", primary: true, dx: -11, dy: 4, anchor: "end" },
        { label: "Oigny-en-Valois", lon: 3.1369, lat: 49.2189, color: "#1e4f8a", dx: -11, dy: -4, anchor: "end" },
      ],
      places: [
        { name: "Oran & Tlemcen", note: "Algérie · naissances (1884–1885) et mariage (1920)", color: "#6e2424" },
        { name: "Varennes\u2011lès\u2011Nevers", note: "Nièvre · Cité ouvrière (1923–1925)", color: "#6e2424" },
        { name: "Oigny\u2011en\u2011Valois", note: "Aisne · mariages de Louise et Léon (1942–1943)", color: "#1e4f8a" },
      ],
    },
    "sergent-louis-moreau": {
      region: "France · Aisne & Val\u2011d’Oise",
      aria: "Carte de situation en France : Jouy-le-Moutier, Silly-la-Poterie et Filain dans l’Aisne",
      viewBox: [220, 175, 1050, 995],
      focusIsos: ["FRA"],
      contextIsos: ["BEL", "LUX", "DEU", "CHE", "ITA", "ESP", "GBR"],
      countryLabels: [{ text: "FRANCE", x: 675, y: 745 }],
      routes: [
        { from: [2.038, 49.011], to: [3.1497, 49.1964], cx: 775, cy: 405, color: "#1e4f8a" },
        { from: [3.1497, 49.1964], to: [3.5567, 49.4586], cx: 825, cy: 386, color: "#6e2424" },
      ],
      points: [
        { label: "Paris", lon: 2.3522, lat: 48.8566, ref: true, dx: 0, dy: 15, anchor: "middle" },
        { label: "Jouy-le-Moutier", lon: 2.038, lat: 49.011, color: "#1e4f8a", dx: -11, dy: 3, anchor: "end" },
        { label: "Silly-la-Poterie", lon: 3.1497, lat: 49.1964, color: "#1e4f8a", dx: 12, dy: 13, anchor: "start", leader: true },
        { label: "Filain", lon: 3.5567, lat: 49.4586, color: "#6e2424", primary: true, dx: 11, dy: -6, anchor: "start" },
      ],
      places: [
        { name: "Jouy\u2011le\u2011Moutier", note: "Val\u2011d’Oise · naissance de Louis (1896)", color: "#1e4f8a" },
        { name: "Silly\u2011la\u2011Poterie", note: "Aisne · foyer familial", color: "#1e4f8a" },
        { name: "Filain", note: "Aisne · Chemin des Dames (25\u00a0mai 1917)", color: "#6e2424" },
      ],
    },
    "hortense-delabre-belgique": {
      region: "Belgique · Hainaut (Pays des Collines)",
      aria: "Carte de situation en Belgique : Ellezelles et Lahamaide dans le Hainaut, au sud-ouest de Bruxelles",
      viewBox: [730, 145, 330, 255],
      focusIsos: ["BEL"],
      contextIsos: ["FRA", "NLD", "LUX", "DEU"],
      countryLabels: [{ text: "BELGIQUE", x: 926, y: 306 }],
      points: [
        { label: "Bruxelles", lon: 4.3517, lat: 50.8503, ref: true, dx: 8, dy: -5, anchor: "start" },
        { label: "Ellezelles", lon: 3.6819, lat: 50.7347, color: "#6e2424", primary: true, dx: -10, dy: 2, anchor: "end" },
        { label: "Lahamaide", lon: 3.7267, lat: 50.6928, color: "#254f3a", dx: -9, dy: 15, anchor: "end", leader: true },
      ],
      places: [
        { name: "Ellezelles", note: "Hainaut · hameaux de la Spilette et de la Haissette", color: "#6e2424" },
        { name: "Lahamaide", note: "Village voisin · berceau des Delabre", color: "#254f3a" },
        { name: "Bruxelles", note: "Repère · à environ 45\u00a0km au nord\u2011est", ref: true },
      ],
    },
    "charles-pincebourde-1809": {
      region: "France · Val\u2011d’Oise",
      aria: "Carte de situation en France : Éragny-sur-Oise, Pontoise et Cergy, au nord-ouest de Paris",
      viewBox: [220, 175, 1050, 995],
      focusIsos: ["FRA"],
      contextIsos: ["BEL", "LUX", "DEU", "CHE", "ITA", "ESP", "GBR"],
      countryLabels: [{ text: "FRANCE", x: 675, y: 745 }],
      points: [
        { label: "Paris", lon: 2.3522, lat: 48.8566, ref: true, dx: 11, dy: 13, anchor: "start" },
        { label: "Éragny & Pontoise", lon: 2.0914, lat: 49.035, color: "#6e2424", primary: true, dx: -11, dy: -6, anchor: "end" },
      ],
      places: [
        { name: "Éragny\u2011sur\u2011Oise", note: "Val\u2011d’Oise · acte de mariage du 25\u00a0octobre 1810", color: "#6e2424" },
        { name: "Pontoise & Cergy", note: "Communes voisines sur l’Oise, au nord\u2011ouest de Paris", color: "#1e4f8a" },
      ],
    },
    "double-mariage-1805": {
      region: "France · Val\u2011d’Oise",
      aria: "Carte de situation en France : Éragny-sur-Oise, au nord-ouest de Paris",
      viewBox: [220, 175, 1050, 995],
      focusIsos: ["FRA"],
      contextIsos: ["BEL", "LUX", "DEU", "CHE", "ITA", "ESP", "GBR"],
      countryLabels: [{ text: "FRANCE", x: 675, y: 745 }],
      points: [
        { label: "Paris", lon: 2.3522, lat: 48.8566, ref: true, dx: 11, dy: 13, anchor: "start" },
        { label: "Éragny-sur-Oise", lon: 2.0914, lat: 49.0178, color: "#6e2424", primary: true, dx: -11, dy: -6, anchor: "end" },
      ],
      places: [
        { name: "Éragny\u2011sur\u2011Oise", note: "Val\u2011d’Oise · double mariage du 28\u00a0janvier 1805", color: "#6e2424" },
        { name: "Paris", note: "Repère · à environ 30\u00a0km au sud\u2011est", ref: true },
      ],
    },
    "temple-decadaire-cergy-1799": {
      region: "France · Val\u2011d’Oise",
      aria: "Carte de situation en France : Cergy, Vincourt et Glatigny dans le Val-d’Oise, au nord-ouest de Paris",
      viewBox: [220, 175, 1050, 995],
      focusIsos: ["FRA"],
      contextIsos: ["BEL", "LUX", "DEU", "CHE", "ITA", "ESP", "GBR"],
      countryLabels: [{ text: "FRANCE", x: 675, y: 745 }],
      points: [
        { label: "Paris", lon: 2.3522, lat: 48.8566, ref: true, dx: 11, dy: 13, anchor: "start" },
        { label: "Cergy", lon: 2.0631, lat: 49.0361, color: "#6e2424", primary: true, dx: -11, dy: -6, anchor: "end" },
      ],
      places: [
        { name: "Cergy", note: "Val\u2011d’Oise · Temple décadaire (27\u00a0août 1799)", color: "#6e2424" },
        { name: "Vincourt & Glatigny", note: "Hameaux voisins de Jouy\u2011le\u2011Moutier", color: "#1e4f8a" },
      ],
    },
    "double-mariage-1796": {
      region: "France · Val\u2011d’Oise",
      aria: "Carte de situation en France : Éragny-sur-Oise et Neuville-sur-Oise, au nord-ouest de Paris",
      viewBox: [220, 175, 1050, 995],
      focusIsos: ["FRA"],
      contextIsos: ["BEL", "LUX", "DEU", "CHE", "ITA", "ESP", "GBR"],
      countryLabels: [{ text: "FRANCE", x: 675, y: 745 }],
      points: [
        { label: "Paris", lon: 2.3522, lat: 48.8566, ref: true, dx: 11, dy: 13, anchor: "start" },
        { label: "Éragny-sur-Oise", lon: 2.0914, lat: 49.0178, color: "#6e2424", primary: true, dx: -11, dy: -6, anchor: "end" },
      ],
      places: [
        { name: "Éragny\u2011sur\u2011Oise", note: "Val\u2011d’Oise · double mariage du 11\u00a0octobre 1796", color: "#6e2424" },
        { name: "Neuville\u2011sur\u2011Oise", note: "Village voisin · familles vigneronnes Trou et Davion", color: "#1e4f8a" },
      ],
    },
    "marie-therese-delaisse": {
      region: "France · Val\u2011d’Oise",
      aria: "Carte de situation en France : Pontoise et Éragny-sur-Oise, de part et d’autre de l’Oise",
      viewBox: [220, 175, 1050, 995],
      focusIsos: ["FRA"],
      contextIsos: ["BEL", "LUX", "DEU", "CHE", "ITA", "ESP", "GBR"],
      countryLabels: [{ text: "FRANCE", x: 675, y: 745 }],
      points: [
        { label: "Paris", lon: 2.3522, lat: 48.8566, ref: true, dx: 11, dy: 13, anchor: "start" },
        { label: "Pontoise & Éragny", lon: 2.096, lat: 49.035, color: "#6e2424", primary: true, dx: -11, dy: -6, anchor: "end" },
      ],
      places: [
        { name: "Pontoise", note: "Val\u2011d’Oise · naissance (1783)", color: "#1e4f8a" },
        { name: "Éragny\u2011sur\u2011Oise", note: "Autre rive de l’Oise · adoption et mariage (1810)", color: "#6e2424" },
      ],
    },
    "cahiers-doleances-1789": {
      region: "France · Val\u2011d’Oise",
      aria: "Carte de situation en France : Pontoise et Éragny-sur-Oise en février 1789",
      viewBox: [220, 175, 1050, 995],
      focusIsos: ["FRA"],
      contextIsos: ["BEL", "LUX", "DEU", "CHE", "ITA", "ESP", "GBR"],
      countryLabels: [{ text: "FRANCE", x: 675, y: 745 }],
      points: [
        { label: "Paris", lon: 2.3522, lat: 48.8566, ref: true, dx: 11, dy: 13, anchor: "start" },
        { label: "Pontoise & Éragny", lon: 2.096, lat: 49.035, color: "#6e2424", primary: true, dx: -11, dy: -6, anchor: "end" },
      ],
      places: [
        { name: "Pontoise", note: "Cahier des Maîtres Tailleurs (23\u00a0février 1789)", color: "#1e4f8a" },
        { name: "Éragny\u2011sur\u2011Oise", note: "Cahier de la paroisse (25\u00a0février 1789)", color: "#6e2424" },
      ],
    },
  };

  // Concise editorial titles (zero awkward mid-word truncation!)
  const STORY_TITLES = {
    1: "D’Oran à la Cité ouvrière de la Nièvre",
    3: "Ellezelles & Lahamaide\u202f: fileurs de lin et doyen né vers 1725",
  };

  // Bespoke museum editorial photography (breaks silhouette-from-behind repetition across cards & reader)
  const STORY_VISUAL_OVERRIDE = {
    1: {
      src: "media/editorial/01-oran-traversee-1920.jpg",
      alt: "Arche de pierre ocre à Oran ouverte sur la Méditerranée, valise de cuir nouée de ficelle sur le rebord",
      caption: "Oran, juin 1920 (illustration éditoriale) — à la veille de la traversée de la Méditerranée vers la Nièvre.",
    },
    2: {
      src: "media/editorial/02-filain-memoire-1917.jpg",
      alt: "Vareuse bleu horizon pliée avec galon de sergent, lettres anciennes nouées d’un ruban et coquelicots à l’aube sur les collines de l’Aisne",
      caption: "Filain (Aisne), 25\u00a0mai 1917 (illustration éditoriale) — en mémoire du jeune sergent Louis Moreau, tombé à vingt ans.",
    },
    3: {
      src: "media/editorial/03-ellezelles-lin-atelier.jpg",
      alt: "Gerbes de lin doré, fuseaux de bois tourné et toile tissée sur une table d’atelier baignée de lumière dans le Hainaut",
      caption: "Ellezelles et Lahamaide (illustration éditoriale) — ateliers de fileurs de lin du Hainaut dès le XVIIIᵉ\u00a0siècle.",
    },
    6: {
      src: "media/editorial/04-cergy-registre-1799.jpg",
      alt: "Registre civil d’époque ouvert sur un lutrin de chêne avec plume d’oie et sceau de cire sous une arche de pierre de l’Oise",
      caption: "Cergy, 10\u00a0fructidor an\u00a0VII (illustration éditoriale) — mariage civil au Temple décadaire.",
    },
  };

  const POSTER_SHEETS = [
    { id: "page-01", page: 1, code: "Page de garde", title: "Page de titre et plan d’assemblage", src: "previews/pdf-pages/page-01.png?v=20261227c", desc: "Dédicace des 80 ans, plan miniature A1–C4, légende des quatre terres et guide en 3 étapes." },
    { id: "page-02", page: 2, code: "Planche A1", title: "Planche A1 — Titre et Jean Moreau", src: "previews/pdf-pages/page-02.png?v=20261227c", desc: "Cartouche patrimonial NM et ton père Jean André Louis Moreau." },
    { id: "page-03", page: 3, code: "Planche A2", title: "Planche A2 — Moreau et Trou", src: "previews/pdf-pages/page-03.png?v=20261227c", desc: "Ton grand-père Louis Désiré Moreau et tes arrière-grands-parents Louis Moreau et Marie Zoé Trou." },
    { id: "page-04", page: 4, code: "Planche A3", title: "Planche A3 — Éragny, Cergy et Pontoise (Gén. V et VI)", src: "previews/pdf-pages/page-04.png?v=20261227c", desc: "Antoine Hubert Moreau, Marie Thérèse Pincebourde, Louis Moreau, Honorine Valleran, Michel Mellon Pincebourde et Marie Thérèse Delaisse." },
    { id: "page-05", page: 5, code: "Planche A4", title: "Planche A4 — Ancêtres d’Éragny, Cergy et Pontoise (1789)", src: "previews/pdf-pages/page-05.png?v=20261227c", desc: "Les 8 ancêtres Moreau, Valleran (Cahier 1789), Pincebourde et Delaisse (maître tailleur, Cahier 1789)." },
    { id: "page-06", page: 6, code: "Planche B1", title: "Planche B1 — Nicole Moreau (1946)", src: "previews/pdf-pages/page-06.png?v=20261227c", desc: "Feuillet central de Nicole Moreau (Villers-Cotterêts) et départs des deux lignées." },
    { id: "page-07", page: 7, code: "Planche B2", title: "Planche B2 — Lignée belge d’Ellezelles", src: "previews/pdf-pages/page-07.png?v=20261227c", desc: "Ta grand-mère Hortense Delabre et tes arrière-grands-parents belges Vénérand Delabre et Adèle Hardy." },
    { id: "page-08", page: 8, code: "Planche B3", title: "Planche B3 — Trou, Petit, Davion et Naftel (Gén. V et VI)", src: "previews/pdf-pages/page-08.png?v=20261227c", desc: "Jean François Trou et Marie Jeanne Petit (1830) et la 6ᵉ génération Trou–Davion / Petit–Naftel." },
    { id: "page-09", page: 9, code: "Planche B4", title: "Planche B4 — Neuville, Vincourt et Glatigny (Gén. VII)", src: "previews/pdf-pages/page-09.png?v=20261227c", desc: "Tes huit ancêtres de 7ᵉ génération du Val-d’Oise (Trou, Davion, Petit et Philippe Naftel vers 1732)." },
    { id: "page-10", page: 10, code: "Planche C1", title: "Planche C1 — Louise Serfati et Légende", src: "previews/pdf-pages/page-10.png?v=20261227c", desc: "Ta mère Louise Serfati (et son frère Léon) et légende des quatre terres." },
    { id: "page-11", page: 11, code: "Planche C2", title: "Planche C2 — Oran et Tlemcen", src: "previews/pdf-pages/page-11.png?v=20261227c", desc: "Tes grands-parents Élie Serfati (rectifieur) et Djohar Bentata, et tes arrière-grands-parents d’Oran et Tlemcen." },
    { id: "page-12", page: 12, code: "Planche C3", title: "Planche C3 — Hainaut belge (Doyen vers 1725)", src: "previews/pdf-pages/page-12.png?v=20261227c", desc: "Charles François Delabre, Jeanne Catherine Cornil, Marie Augustine Hardy, le doyen Jean-Baptiste Cornil (vers 1725–1815, 90 ans), Nicolas François Delabre et Élisabeth Lagneau." },
    { id: "page-13", page: 13, code: "Planche C4", title: "Planche C4 — Hainaut belge (vers 1695)", src: "previews/pdf-pages/page-13.png?v=20261227c", desc: "Les 8 ancêtres belges jusque vers 1695 (Delabre–Donfour, Lagneau–Hanselin, Cornil–Mansart, Carlier–Homnoi)." },
  ];

  const LIGHTBOX_ITEMS = [
    {
      id: "master",
      kicker: "Vue d’ensemble · 104 × 52 cm",
      title: "Poster complet assemblé (A1 à C4)",
      src: "previews/poster-assemble-complet.png?v=20261227c",
      caption: "Rendu des 12 planches A4 découpées et assemblées bord à bord sans aucune fiche coupée.",
    },
    ...POSTER_SHEETS.map((s) => ({
      id: s.id,
      kicker: `Page ${s.page} / 13 · ${s.code}`,
      title: s.title,
      src: s.src,
      caption: s.desc,
    })),
  ];

  const NICOLE_PORTRAIT = {
    webp: "media/portrait-nicole-moreau.webp",
    jpg: "media/portrait-nicole-moreau.jpg",
    alt: "Portrait souriant de Nicole Moreau",
  };

  const VUE_TO_SECTION = {
    film: "film",
    carte: "carte",
    histoires: "histoires",
    arbre: "arbre",
    registre: "arbre",
    poster: "imprimer",
    imprimer: "imprimer",
  };

  let DATA = null;
  let allRegisterPeople = [];
  let personsById = new Map();
  let branchesById = new Map();
  let storiesById = new Map();
  let childrenByParent = new Map();

  let carteInitialized = false;
  let carteInitPromise = null;
  let treeMode = "step"; // "step" (default) | "overview"
  let stepFocusId = "nicole-moreau";
  let overviewSelectedId = "nicole-moreau";
  let overviewLayout = null;
  let ancestorCountMap = new Map();
  let activeBranch = "all";
  let treeQuery = "";
  let searchHighlightIndex = -1;
  let registreQuery = "";
  let registreCertFilter = "all";
  let activeStoryIndex = 0;
  let currentCarouselIndex = 0;
  let isTreeFullscreen = false;
  let stepResizeObserver = null;
  let lastStepLayoutMode = "";

  let scale = 1.0;
  let tx = 20;
  let ty = 20;
  let lightboxIndex = 0;
  let lightboxMode = "poster";
  let singleLightboxItem = null;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function el(tag, attrs = {}, text = null) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined) continue;
      if (k === "class") node.className = v;
      else if (k === "style") node.setAttribute("style", v);
      else node.setAttribute(k, String(v));
    }
    if (text !== null) node.textContent = text;
    return node;
  }

  function normalize(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  const MONTHS_FR = [
    "", "janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre",
  ];

  function formatSlashDatesFr(str) {
    return str.replace(/\b(\d{1,2})\/(\d{2})\/(\d{4})\b/g, (_m, dStr, mStr, yStr) => {
      const d = Number(dStr);
      const mo = Number(mStr);
      const monthName = MONTHS_FR[mo];
      if (!monthName || d < 1 || d > 31) return _m;
      const dayLabel = d === 1 ? "1ᵉʳ" : String(d);
      return `${dayLabel}\u00a0${monthName}\u00a0${yStr}`;
    });
  }

  function cleanDisplayText(str) {
    if (!str) return "";
    return formatSlashDatesFr(str)
      .replace(/jusqu['’]en\s+(?:~|v\.\s*)(\d{4})/gi, "jusque vers\u00a0$1")
      .replace(/~(\d{4})/g, "vers\u00a0$1")
      .replace(/(?<![A-Za-zÀ-ÖØ-öø-ÿ])v\.\s*(\d{4})/g, "vers\u00a0$1")
      .replace(/\b80e\b/g, "80ᵉ")
      .replace(/\b7e\b/g, "7ᵉ")
      .replace(/\b6e\b/g, "6ᵉ")
      .replace(/\b5e\b/g, "5ᵉ")
      .replace(/\b(XVII|XVIII|XIX|XX)e\b/g, "$1ᵉ")
      .replace(/Cité Ouvrière/g, "Cité ouvrière")
      .replace(/\b(\d{1,2})\s+(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\b/gi, "$1\u00a0$2")
      .replace(/(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\s+(\d{4})\b/gi, "$1\u00a0$2")
      .replace(/quatre terres familiales/gi, "trois lignées familiales")
      .replace(/trois histoires familiales/gi, "trois lignées familiales")
      .replace(/Confluence des deux branches/gi, "Confluence des trois lignées")
      .replace(/'/g, "’")
      .replace(/«\s+/g, "«\u00a0")
      .replace(/\s+»/g, "\u00a0»")
      .replace(/\s+([:;?!])/g, "\u202f$1")
      .replace(/Villers-Cotterêts/g, "Villers\u2011Cotterêts")
      .replace(/Val-d’Oise/g, "Val\u2011d’Oise")
      .replace(/Varennes-lès-Nevers/g, "Varennes\u2011lès\u2011Nevers")
      .replace(/Éragny-sur-Oise/g, "Éragny\u2011sur\u2011Oise")
      .replace(/Jouy-le-Moutier/g, "Jouy\u2011le\u2011Moutier")
      .replace(/Silly-la-Poterie/g, "Silly\u2011la\u2011Poterie")
      .replace(/fac-similé/gi, (m) => m.replace("-", "\u2011"));
  }

  function createArchiveLinkEl(url, label = "Consulter l’acte", className = "act-ext-link") {
    const a = el("a", {
      href: url,
      target: "_blank",
      rel: "noopener noreferrer",
      class: className,
    });
    a.appendChild(document.createTextNode(cleanDisplayText(label)));
    a.appendChild(el("span", { class: "ext-arrow", "aria-hidden": "true" }, "\u202f↗"));
    return a;
  }

  function inferArchiveLinkLabel(url) {
    if (/archives\.nievre\.fr/i.test(url)) return "Consulter sur AD Nièvre";
    if (/anom|61561/i.test(url)) return "Consulter sur l’ANOM";
    if (/agatha|arch\.be/i.test(url)) return "Consulter sur AGATHA";
    return "Consulter l’archive";
  }

  // ==================== HISTORICAL GLOSSARY & POPOVER TOOLTIPS ====================

  const HISTORICAL_GLOSSARY = [
    {
      key: "rectifieur",
      pattern: /\brectifieur\b/i,
      title: "Rectifieur (mécanique de précision)",
      body: "Orfèvre de la mécanique : avec une meule de haute précision, il ajustait au centième de millimètre des pièces d’acier (essieux, cylindres de locomotives) aux ateliers ferroviaires PLM.",
    },
    {
      key: "manouvrier",
      pattern: /\bmanouvriers?\b/i,
      title: "Manouvrier",
      body: "Ouvrier agricole qui ne possède pas assez de terre pour vivre et loue ses bras à la journée — payé chaque soir de travail effectué, sans filet en cas de pluie ou de maladie.",
    },
    {
      key: "journalier",
      pattern: /\bjournaliers?\b/i,
      title: "Journalier",
      body: "Littéralement payé à la journée : il louait ses bras selon la saison (moissons l’été, bois ou battage l’hiver), contrairement au cultivateur qui exploitait sa propre terre ou une ferme louée.",
    },
    {
      key: "cultivateur",
      pattern: /\bcultivat(?:eur|rice)s?\b/i,
      title: "Cultivateur",
      body: "Paysan qui exploite ses propres parcelles ou une ferme louée. Dans le Val‑d’Oise, tes ancêtres passent de vignerons à cultivateurs après 1830 avec le recul de la vigne.",
    },
    {
      key: "vigneron",
      pattern: /\bvigneron(?:ne)?s?\b/i,
      title: "Vigneron d’Île‑de‑France",
      body: "Au XVIIIᵉ siècle, l’Île‑de‑France était le plus grand vignoble de France ! Tes aïeux d’Éragny, Cergy et Jouy‑le‑Moutier descendaient leurs tonneaux vers Paris par l’Oise et la Seine.",
    },
    {
      key: "domestique",
      pattern: /\bdomestiques?\b/i,
      title: "Domestique venue de Belgique",
      body: "Vers 1890, la crise du lin pousse de nombreuses jeunes Wallonnes à partir « en place » comme domestiques autour de Paris : c’est ce qui fait se croiser tes lignées belge et française.",
    },
    {
      key: "ouvrier-bois",
      pattern: /\bouvrier de bois\b/i,
      title: "Ouvrier de bois",
      body: "Artisan forestier des collines du Hainaut (bûcheron, scieur de long, façonnier de perches et de bois) vivant au rythme des coupes forestières.",
    },
    {
      key: "maitre-tailleur",
      pattern: /\bma[îi]tres?\s+tailleurs?(?:\s+d[’']habits)?\b/i,
      title: "Maître tailleur d’habits",
      body: "Artisan urbain reçu dans sa corporation après apprentissage, compagnonnage et réalisation d’un « chef‑d’œuvre » devant ses pairs. Les corporations ont été abolies en 1791.",
    },
    {
      key: "syndic",
      pattern: /\bsyndic\b/i,
      title: "Syndic",
      body: "Représentant élu d’une corporation de métier ou d’une paroisse sous l’Ancien Régime, chargé de présider les assemblées et de défendre ses confrères.",
    },
    {
      key: "brocanteur",
      pattern: /\bbrocanteur\b/i,
      title: "Brocanteur à Oran (1884)",
      body: "Marchand de tissus, ustensiles et objets de seconde main dans le quartier populaire cosmopolite du Village Nègre (aujourd’hui Médina Jdida) à Oran.",
    },
    {
      key: "garde-champetre",
      pattern: /\bgarde[\u2011-]champ[êe]tre\b/i,
      title: "Garde‑champêtre témoin",
      body: "Agent communal chargé de veiller sur les champs et chemins. Dans les mairies rurales d’autrefois, il servait couramment de témoin officiel quand un père venait déclarer une naissance.",
    },
    {
      key: "isr",
      pattern: /(?:Mention\s+«[\s\u00a0]*)?Isr\./,
      title: "Mention « Isr. » et décret Crémieux (1870)",
      body: "Abréviation d’« israélite » sur les registres d’Oran : depuis le décret Crémieux du 24 octobre 1870, les familles juives d’Algérie étaient citoyennes françaises à part entière.",
    },
    {
      key: "calendrier-rep",
      pattern: /\b(?:pluvi[ôo]se|fructidor|vend[ée]miaire|thermidor|niv[ôo]se)\b/i,
      title: "Calendrier républicain (1793–1805)",
      body: "Calendrier de la Révolution inspiré des saisons : vendémiaire (vendanges), pluviôse (pluie), thermidor (chaleur), fructidor (fruits). Ton 31 décembre aurait été un 10 nivôse (le mois de la neige) !",
    },
    {
      key: "temple-decadaire",
      pattern: /\btemple\s+d[ée]cadaire\b/i,
      title: "Temple décadaire (1798–1800)",
      body: "Ancienne église réquisitionnée sous le Directoire : pendant deux ans seulement, tous les couples du canton devaient s’y marier ensemble le 10ᵉ jour (décadi), avant que Bonaparte ne supprime cette loi.",
    },
    {
      key: "jemmapes",
      pattern: /\b(?:d[ée]partement\s+de\s+)?Jemmapes\b/i,
      title: "Département de Jemmapes (Empire français)",
      body: "De 1795 à 1814, le Hainaut belge faisait partie de la France de Napoléon, la Belgique indépendante n’étant née qu’en 1830. Aucune erreur sur l’acte de 1806 !",
    },
    {
      key: "pays-bas-autrichiens",
      pattern: /\bPays[\u2011-]Bas\s+autrichiens\b/i,
      title: "Pays‑Bas autrichiens",
      body: "Nom du territoire belge actuel au XVIIIᵉ siècle, alors rattaché à l’Empire d’Autriche. Tes ancêtres d’Ellezelles ont vécu sous quatre drapeaux sans quitter leur village !",
    },
    {
      key: "cent-feux",
      pattern: /\b100\s+feux\b/i,
      title: "Paroisse de 100 feux",
      body: "Un « feu » correspondait à une cheminée, soit une famille d’environ 4 à 5 personnes. En 1789, Éragny était donc un petit village vigneron d’environ 450 habitants où tout le monde se connaissait.",
    },
    {
      key: "bailliage",
      pattern: /\bbailliage\b/i,
      title: "Bailliage de Pontoise",
      body: "Circonscription de justice, d’administration et d’élection sous l’Ancien Régime, chargée notamment de réunir les cahiers de doléances en février 1789.",
    },
    {
      key: "enfant-naturelle",
      pattern: /\benfant\s+naturelle\b/i,
      title: "« Enfant naturelle » en 1834",
      body: "Expression d’époque signifiant simplement née hors mariage : Adèle est aussitôt entourée par sa famille et élevée avec chaleur chez ses grands‑parents à la Spilette.",
    },
    {
      key: "sosa",
      pattern: /\bSosa\b/,
      title: "Le jeu des numéros « Sosa »",
      body: "Tu es le n° 1. Ensuite pour chaque personne : le père = × 2 (toujours pair) et la mère = × 2 + 1 (toujours impair) ! Toi = 1 → ton père = 2, ta mère = 3 → tes grands‑parents = 4, 5, 6 et 7.",
    },
    {
      key: "anom",
      pattern: /\bANOM\b/,
      title: "ANOM (Archives nationales d’Outre‑Mer)",
      body: "Service d’archives situé à Aix‑en‑Provence qui conserve les registres d’état civil originaux d’Oran et de Tlemcen.",
    },
    {
      key: "agatha",
      pattern: /\bAGATHA\b/,
      title: "AGATHA (Archives de l’État en Belgique)",
      body: "Portail officiel des Archives nationales de Belgique, où ont été consultés les neuf actes originaux de ta branche d’Ellezelles et Lahamaide.",
    },
    {
      key: "table-decennale",
      pattern: /\btables?\s+d[ée]cennales?\b/i,
      title: "Table décennale",
      body: "Index alphabétique dressé tous les dix ans par chaque mairie pour retrouver rapidement un acte de naissance, de mariage ou de décès.",
    },
  ];
  const GLOSSARY_BY_KEY = new Map(HISTORICAL_GLOSSARY.map((g) => [g.key, g]));
  let activeTermTrigger = null;

  function closeTermTip() {
    const pop = $("#term-tip-popover");
    if (!pop) return;
    try {
      if (typeof pop.hidePopover === "function" && pop.matches(":popover-open")) {
        pop.hidePopover();
      }
    } catch (_e) {
      // ignore if already closed
    }
    pop.classList.remove("is-open-fallback");
    if (activeTermTrigger) {
      activeTermTrigger.setAttribute("aria-expanded", "false");
      activeTermTrigger = null;
    }
  }

  function positionTermTip(pop, trigger) {
    const r = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const popW = Math.min(340, vw - 24);
    pop.style.width = `${popW}px`;
    const popH = pop.offsetHeight || 150;
    let left = r.left + r.width / 2 - popW / 2;
    left = Math.max(12, Math.min(vw - popW - 12, left));
    let top = r.bottom + 8;
    if (top + popH > vh - 12 && r.top - popH - 8 >= 12) {
      top = r.top - popH - 8;
    } else if (top + popH > vh - 12) {
      top = Math.max(12, vh - popH - 12);
    }
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
  }

  function openTermTip(trigger, key) {
    const entry = GLOSSARY_BY_KEY.get(key);
    const pop = $("#term-tip-popover");
    if (!entry || !pop) return;

    const alreadyOpenSame = activeTermTrigger === trigger && (pop.matches(":popover-open") || pop.classList.contains("is-open-fallback"));
    if (alreadyOpenSame) {
      closeTermTip();
      return;
    }
    closeTermTip();

    // Move popover inside the currently open modal <dialog> so it is never made inert by top-layer modal dialogs!
    const hostDialog = trigger.closest("dialog[open]");
    const targetParent = hostDialog || document.body;
    if (pop.parentElement !== targetParent) {
      targetParent.appendChild(pop);
    }

    $("#term-tip-title").textContent = cleanDisplayText(entry.title);
    $("#term-tip-body").textContent = cleanDisplayText(entry.body);

    activeTermTrigger = trigger;
    trigger.setAttribute("aria-expanded", "true");

    if (typeof pop.showPopover === "function") {
      try {
        pop.showPopover();
      } catch (_e) {
        pop.classList.add("is-open-fallback");
      }
    } else {
      pop.classList.add("is-open-fallback");
    }
    positionTermTip(pop, trigger);
  }

  function createTermTipButton(label, key, extraClass = "") {
    const btn = el("button", {
      type: "button",
      class: `term-tip-btn${extraClass ? " " + extraClass : ""}`,
      "data-term-key": key,
      "aria-expanded": "false",
      "aria-haspopup": "dialog",
      title: "Cliquer pour lire l’explication",
    });
    btn.appendChild(document.createTextNode(label));
    btn.appendChild(el("span", { class: "term-tip-mark", "aria-hidden": "true" }, "?"));
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openTermTip(btn, key);
    });
    return btn;
  }

  function appendGlossaryText(container, text, seenTerms) {
    if (!text) return;
    if (!seenTerms) {
      container.appendChild(document.createTextNode(text));
      return;
    }
    let remaining = text;
    while (remaining.length > 0) {
      let bestMatch = null;
      let bestEntry = null;
      for (const entry of HISTORICAL_GLOSSARY) {
        if (seenTerms.has(entry.key)) continue;
        const m = entry.pattern.exec(remaining);
        if (!m) continue;
        if (!bestMatch || m.index < bestMatch.index || (m.index === bestMatch.index && m[0].length > bestMatch[0].length)) {
          bestMatch = m;
          bestEntry = entry;
        }
      }
      if (!bestMatch || !bestEntry) {
        container.appendChild(document.createTextNode(remaining));
        break;
      }
      if (bestMatch.index > 0) {
        container.appendChild(document.createTextNode(remaining.slice(0, bestMatch.index)));
      }
      seenTerms.add(bestEntry.key);
      container.appendChild(createTermTipButton(bestMatch[0], bestEntry.key));
      remaining = remaining.slice(bestMatch.index + bestMatch[0].length);
    }
  }

  function buildEditorialCalloutEl(callout) {
    if (!callout) return null;
    if (callout.kind === "riddle") {
      const box = el("aside", { class: "hist-callout is-riddle" });
      if (callout.eyebrow) {
        const ey = el("span", { class: "hist-callout-eyebrow" });
        ey.appendChild(el("span", { class: "hist-callout-orn", "aria-hidden": "true" }, "◆"));
        ey.appendChild(document.createTextNode(cleanDisplayText(callout.eyebrow)));
        box.appendChild(ey);
      }
      if (callout.title) {
        box.appendChild(el("strong", { class: "hist-callout-title" }, cleanDisplayText(callout.title)));
      }
      if (callout.question) {
        box.appendChild(el("p", { class: "hist-callout-text" }, cleanDisplayText(callout.question)));
      }
      const det = el("details", { class: "hist-riddle-details" });
      det.appendChild(el("summary", { class: "hist-riddle-summary" }, cleanDisplayText(callout.summary_label || "Voir la réponse →")));
      const ans = el("div", { class: "hist-riddle-answer" });
      ans.appendChild(el("p", {}, cleanDisplayText(callout.answer)));
      det.appendChild(ans);
      box.appendChild(det);
      return box;
    }

    const box = el("aside", { class: "hist-callout" });
    if (callout.eyebrow) {
      const ey = el("span", { class: "hist-callout-eyebrow" });
      ey.appendChild(el("span", { class: "hist-callout-orn", "aria-hidden": "true" }, "◆"));
      ey.appendChild(document.createTextNode(cleanDisplayText(callout.eyebrow)));
      box.appendChild(ey);
    }
    if (callout.title) {
      box.appendChild(el("strong", { class: "hist-callout-title" }, cleanDisplayText(callout.title)));
    }
    if (callout.text) {
      box.appendChild(el("p", { class: "hist-callout-text" }, cleanDisplayText(callout.text)));
    }
    return box;
  }

  function appendSafeArchiveText(container, text, seenTerms = null) {
    if (!text) return;
    // Defensive shift-left guard: convert any raw URL or standalone ARK token into a short clickable link
    const tokenRe = /(https?:\/\/[^\s)]+|ark:\/[0-9]+\/[^\s).,;]+)/gi;
    let lastIdx = 0;
    let m;
    while ((m = tokenRe.exec(text)) !== null) {
      if (m.index > lastIdx) {
        appendGlossaryText(container, text.slice(lastIdx, m.index), seenTerms);
      }
      const raw = m[1];
      const href = raw.startsWith("http")
        ? raw
        : raw.startsWith("ark:/61561/")
          ? `https://recherche-anom.culture.gouv.fr/${raw}`
          : null;
      if (href) {
        container.appendChild(createArchiveLinkEl(href, inferArchiveLinkLabel(raw), "act-ext-link"));
      } else {
        container.appendChild(el("span", { class: "archive-code-token" }, raw));
      }
      lastIdx = m.index + raw.length;
    }
    if (lastIdx < text.length) {
      appendGlossaryText(container, text.slice(lastIdx), seenTerms);
    }
  }

  function buildNicolePortraitPicture({ lazy = false, className = "" } = {}) {
    const pic = document.createElement("picture");
    const srcWebp = document.createElement("source");
    srcWebp.srcset = NICOLE_PORTRAIT.webp;
    srcWebp.type = "image/webp";
    pic.appendChild(srcWebp);
    const imgAttrs = {
      src: NICOLE_PORTRAIT.jpg,
      alt: NICOLE_PORTRAIT.alt,
      width: "640",
      height: "640",
      decoding: "async",
    };
    if (lazy) imgAttrs.loading = "lazy";
    if (className) imgAttrs.class = className;
    pic.appendChild(el("img", imgAttrs));
    return pic;
  }

  function personSearchHaystack(p) {
    const arch = (p.archives || []).map((a) => `${a.type} ${a.reference}`).join(" ");
    const sosaText = p.sosa ? `sosa ${p.sosa} ${p.sosa}` : "collateral";
    return normalize(
      [
        p.full_name,
        p.alt_spelling,
        p.relation_to_nicole,
        p.relation_short,
        p.lineage_side,
        p.years_before_nicole,
        p.birth_date,
        p.birth_place,
        p.death_date,
        p.death_place,
        p.place_compact,
        p.occupation,
        p.residence,
        sosaText,
        arch,
      ]
        .filter(Boolean)
        .join(" ")
    );
  }

  function matchesQuery(p, qNorm) {
    if (!qNorm) return true;
    return personSearchHaystack(p).includes(qNorm);
  }

  async function loadData() {
    if (window.ARBRE_NICOLE_DATA) return window.ARBRE_NICOLE_DATA;
    const resp = await fetch("data/arbre-nicole.json", { cache: "no-cache" });
    if (!resp.ok) throw new Error("Impossible de charger data/arbre-nicole.json");
    return resp.json();
  }

  function indexData(data) {
    DATA = data;
    personsById = new Map();
    branchesById = new Map();
    storiesById = new Map();
    childrenByParent = new Map();

    for (const b of data.meta.branches) branchesById.set(b.id, b);
    for (const s of data.stories) storiesById.set(s.id, s);

    allRegisterPeople = [...data.persons, ...(data.collateral_persons || [])];
    for (const p of allRegisterPeople) {
      personsById.set(p.id, p);
      for (const pid of [p.father_id, p.mother_id]) {
        if (!pid) continue;
        if (!childrenByParent.has(pid)) childrenByParent.set(pid, []);
        childrenByParent.get(pid).push(p);
      }
    }

    ancestorCountMap = new Map();
    const countAnc = (pid) => {
      if (ancestorCountMap.has(pid)) return ancestorCountMap.get(pid);
      const p = personsById.get(pid);
      if (!p) return 0;
      let n = 0;
      for (const parId of [p.father_id, p.mother_id]) {
        if (parId && personsById.has(parId)) n += 1 + countAnc(parId);
      }
      ancestorCountMap.set(pid, n);
      return n;
    };
    for (const p of data.persons) countAnc(p.id);
  }

  // ==================== FILM + HORIZONTAL CHAPTER RAIL + CHAPTERS MODAL ====================

  function renderFilmView() {
    const film = DATA.film;
    if (!film) return;
    const rail = $("#film-chapters-rail");
    const modalGrid = $("#film-chapters-modal-grid");
    const video = $("#film-player");
    const bigPlay = $("#btn-film-big-play");
    const activeLabel = $("#film-active-chapter");
    const filmFrame = $("#film-frame");
    const badge = $("#film-duration-badge");
    const heroPlayBtn = $("#btn-hero-play");

    const renderSpecs = (durSec) => {
      let durLabel = "1\u00a0min\u00a013\u00a0s";
      if (typeof durSec === "number" && Number.isFinite(durSec) && durSec > 0) {
        const mins = Math.floor(durSec / 60);
        const secs = Math.floor(durSec % 60);
        durLabel = `${mins}\u00a0min\u00a0${String(secs).padStart(2, "0")}\u00a0s`;
      }
      if (badge) badge.textContent = `Film documentaire · ${durLabel}`;
    };
    renderSpecs(null);

    if (video) {
      video.addEventListener("loadedmetadata", () => renderSpecs(video.duration));
      if (video.readyState >= 1) renderSpecs(video.duration);
    }

    const startFilmPlayback = () => {
      if (!video) return;
      video.controls = true;
      filmFrame?.classList.add("is-playing");
      if (bigPlay) bigPlay.hidden = true;
      const p = video.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    };

    const syncPlayOverlay = () => {
      if (!bigPlay || !video) return;
      const playing = !video.paused && !video.ended;
      // Keep the big central play overlay hidden once controls are active so pause never obscures scene titles
      bigPlay.hidden = playing || (video.controls && video.currentTime > 0 && !video.ended);
      filmFrame?.classList.toggle("is-playing", playing || video.currentTime > 0);
    };

    if (bigPlay && video) {
      bigPlay.addEventListener("click", (e) => {
        e.stopPropagation();
        startFilmPlayback();
      });
      filmFrame?.addEventListener("click", () => {
        if (!video.controls) startFilmPlayback();
      });
      heroPlayBtn?.addEventListener("click", startFilmPlayback);
      video.addEventListener("play", syncPlayOverlay);
      video.addEventListener("pause", syncPlayOverlay);
      video.addEventListener("ended", syncPlayOverlay);
    }

    const updateActiveChapter = (currentTime) => {
      let current = film.chapters[0];
      for (const ch of film.chapters) {
        if (currentTime + 0.15 >= ch.time_sec) current = ch;
      }
      if (!current) return;
      const shortLabel = cleanDisplayText(current.title).split("·")[0].trim();
      if (activeLabel) {
        activeLabel.textContent = `${current.time_label} · ${shortLabel}`;
      }
      for (const btn of $$(".chapter-pill, .chapter-modal-card")) {
        const isCur = btn.dataset.chapterId === current.id;
        btn.classList.toggle("is-playing", isCur);
        btn.setAttribute("aria-current", isCur ? "true" : "false");
      }
    };

    const seekToChapter = (ch) => {
      if (!video) return;
      const chaptersDlg = $("#chapters-dialog");
      if (chaptersDlg && chaptersDlg.open) chaptersDlg.close();
      video.controls = true;
      filmFrame?.classList.add("is-playing");
      if (bigPlay) bigPlay.hidden = true;
      const doSeek = () => {
        video.currentTime = ch.time_sec;
        updateActiveChapter(ch.time_sec);
        const p = video.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      };
      if (video.readyState >= 1) {
        doSeek();
      } else {
        video.addEventListener("loadedmetadata", doSeek, { once: true });
        video.load();
      }
    };

    if (rail) rail.innerHTML = "";
    if (modalGrid) modalGrid.innerHTML = "";

    const SHORT_RAIL_LABELS = {
      "00": "Ouverture",
      I: "Villers\u2011Cotterêts",
      II: "Varennes",
      III: "Filain 1917",
      IV: "Oran",
      V: "Val\u2011d’Oise",
      VI: "Ellezelles",
      VII: "L’Arbre",
      VIII: "80ᵉ ans",
    };

    for (const ch of film.chapters) {
      const shortTitle = SHORT_RAIL_LABELS[ch.num] || cleanDisplayText(ch.title).split("·")[0].trim();

      if (rail) {
        const pill = el("button", {
          type: "button",
          class: "chapter-pill",
          "data-chapter-id": ch.id,
        });
        pill.appendChild(el("span", { class: "chapter-pill-time" }, ch.time_label));
        pill.appendChild(el("span", { class: "chapter-pill-tick", "aria-hidden": "true" }));
        pill.appendChild(el("span", { class: "chapter-pill-name" }, shortTitle));
        pill.addEventListener("click", () => seekToChapter(ch));
        rail.appendChild(pill);
      }

      if (modalGrid) {
        const card = el("button", {
          type: "button",
          class: "chapter-modal-card",
          "data-chapter-id": ch.id,
        });
        if (ch.scene_thumb) {
          const thumb = el("span", { class: "chapter-modal-thumb" });
          thumb.appendChild(el("img", { src: ch.scene_thumb, alt: cleanDisplayText(ch.title), loading: "lazy" }));
          thumb.appendChild(el("span", { class: "chapter-modal-time" }, ch.time_label));
          card.appendChild(thumb);
        }
        const copy = el("span", { class: "chapter-modal-copy" });
        copy.appendChild(el("span", { class: "chapter-modal-era" }, cleanDisplayText(ch.era)));
        copy.appendChild(el("span", { class: "chapter-modal-title" }, cleanDisplayText(ch.title)));
        card.appendChild(copy);
        card.addEventListener("click", () => seekToChapter(ch));
        modalGrid.appendChild(card);
      }
    }

    if (video) {
      video.addEventListener("timeupdate", () => updateActiveChapter(video.currentTime));
      video.addEventListener("seeked", () => updateActiveChapter(video.currentTime));
    }
    updateActiveChapter(0);
  }

  // ==================== STORIES VISUAL GALLERY + MOBILE CAROUSEL + READER MODAL ====================

  function renderStories() {
    const gallery = $("#stories-grid");
    const dotsHost = $("#stories-dots");
    if (!gallery) return;
    gallery.innerHTML = "";
    if (dotsHost) dotsHost.innerHTML = "";

    DATA.stories.forEach((s, idx) => {
      const b = branchesById.get(s.branch);
      const vis = s.visual || {};
      const ov = STORY_VISUAL_OVERRIDE[s.number];
      const imgSrc = (ov && ov.src) || vis.src;
      const imgAlt = (ov && ov.alt) || vis.alt;
      const titleText = STORY_TITLES[s.number] || cleanDisplayText(s.title);
      const isFeatured = idx === 0;
      const hookText = STORY_HOOKS[s.number] || cleanDisplayText(s.body).slice(0, 120) + "…";

      const card = el("button", {
        type: "button",
        class: `story-teaser-card${isFeatured ? " is-featured" : ""}${!ov && vis.kind === "archive" ? " is-archive-plate" : ""}`,
        style: `--story-accent:${b ? b.color : "var(--brass)"};`,
        id: `story-${s.id}`,
        role: "group",
        "aria-roledescription": "slide",
        "aria-label": `${idx + 1} sur ${DATA.stories.length} — ${titleText}`,
      });

      if (imgSrc) {
        const media = el("div", { class: "story-teaser-media" });
        media.appendChild(
          el("img", {
            src: imgSrc,
            alt: imgAlt || titleText,
            loading: idx < 3 ? "eager" : "lazy",
            decoding: "async",
          })
        );
        media.appendChild(el("span", { class: "story-teaser-badge" }, cleanDisplayText(s.era).replace(/\s*[–—-]\s*/g, "\u2013")));
        card.appendChild(media);
      }

      const body = el("div", { class: "story-teaser-body" });
      body.appendChild(
        el("span", { class: "story-teaser-kicker" }, cleanDisplayText(`Chronique ${ROMAN_STORY[s.number] || s.number} · ${b ? b.short_label.replace(" / ", " & ") : ""}`))
      );
      body.appendChild(el("h3", { class: "story-teaser-title" }, titleText));
      body.appendChild(el("p", { class: "story-teaser-hook" }, hookText));
      if (isFeatured) {
        body.appendChild(
          el("blockquote", { class: "story-featured-quote" }, "«\u00a01, avenue des Pruniers, Cité ouvrière — acte du 10\u00a0avril 1925.\u00a0»")
        );
      }
      body.appendChild(el("span", { class: "story-teaser-cta" }, "Lire la chronique →"));
      card.appendChild(body);

      card.addEventListener("click", () => openStoryReader(idx));
      gallery.appendChild(card);

      if (dotsHost) {
        const dot = el("button", {
          type: "button",
          class: "story-dot-btn",
          "aria-label": `Aller à l’histoire ${idx + 1} : ${titleText}`,
          "aria-current": idx === 0 ? "true" : "false",
        });
        dot.addEventListener("click", () => scrollCarouselTo(idx));
        dotsHost.appendChild(dot);
      }
    });

    setupStoriesCarousel();
  }

  function updateCarouselUi(idx, announce = false) {
    const total = DATA.stories.length;
    currentCarouselIndex = Math.max(0, Math.min(total - 1, idx));
    const counter = $("#stories-counter");
    if (counter) counter.textContent = `${currentCarouselIndex + 1} / ${total}`;
    const dots = $$("#stories-dots .story-dot-btn");
    dots.forEach((d, i) => d.setAttribute("aria-current", i === currentCarouselIndex ? "true" : "false"));
    if (announce) {
      const status = $("#stories-live-status");
      if (status) {
        status.textContent = `Histoire ${currentCarouselIndex + 1} sur ${total} : ${cleanDisplayText(DATA.stories[currentCarouselIndex].title)}`;
      }
    }
  }

  function scrollCarouselTo(idx) {
    const gallery = $("#stories-grid");
    if (!gallery) return;
    const total = DATA.stories.length;
    const targetIdx = ((idx % total) + total) % total;
    const card = gallery.children[targetIdx];
    if (!card) return;
    const offset = card.offsetLeft - gallery.offsetLeft;
    gallery.scrollTo({ left: offset, behavior: "smooth" });
    updateCarouselUi(targetIdx, true);
  }

  function setupStoriesCarousel() {
    const gallery = $("#stories-grid");
    if (!gallery) return;

    const findNearestIndex = () => {
      const scrollLeft = gallery.scrollLeft;
      let bestIdx = 0;
      let bestDist = Infinity;
      Array.from(gallery.children).forEach((child, i) => {
        const dist = Math.abs(child.offsetLeft - gallery.offsetLeft - scrollLeft);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      return bestIdx;
    };

    let rafId = null;
    let settleTimer = null;
    let lastSettled = 0;

    const onSettled = () => {
      const idx = findNearestIndex();
      if (idx !== lastSettled) {
        lastSettled = idx;
        updateCarouselUi(idx, true);
      } else {
        updateCarouselUi(idx, false);
      }
    };

    gallery.addEventListener(
      "scroll",
      () => {
        if (rafId === null) {
          rafId = requestAnimationFrame(() => {
            rafId = null;
            updateCarouselUi(findNearestIndex(), false);
          });
        }
        if (!("onscrollend" in window)) {
          clearTimeout(settleTimer);
          settleTimer = setTimeout(onSettled, 130);
        }
      },
      { passive: true }
    );

    if ("onscrollend" in window) {
      gallery.addEventListener("scrollend", onSettled, { passive: true });
    }

    $("#btn-story-prev")?.addEventListener("click", () => scrollCarouselTo(currentCarouselIndex - 1));
    $("#btn-story-next")?.addEventListener("click", () => scrollCarouselTo(currentCarouselIndex + 1));
  }

  function svgEl(tag, attrs = {}, text = null) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined) continue;
      node.setAttribute(k, String(v));
    }
    if (text !== null) node.textContent = text;
    return node;
  }

  function projectGeoLonLat(lon, lat) {
    const geo = window.CARTE_GEO_DATA;
    const p = geo && geo.projection;
    if (!p) return null;
    const rad = Math.PI / 180;
    const x = (lon * rad - p.merc_x_min) * p.scale;
    const mercY = Math.log(Math.tan(Math.PI / 4 + (lat * rad) / 2));
    const y = (p.merc_y_max - mercY) * p.scale;
    return { x, y };
  }

  function buildStoryLocatorMap(story) {
    const cfg = STORY_LOCATOR_MAPS[story.id];
    const geo = window.CARTE_GEO_DATA;
    if (!cfg || !geo || !Array.isArray(geo.countries)) return null;

    const countriesByIso = new Map(geo.countries.map((c) => [c.iso, c]));
    const [vx, vy, vw, vh] = cfg.viewBox;
    const u = vw / 245;

    const section = el("aside", {
      class: `story-locator${vh > vw * 1.15 ? " is-tall-map" : ""}`,
      "aria-label": `Repère géographique : ${cfg.region}`,
    });

    const mapWrap = el("div", { class: "story-locator-map" });
    const svg = svgEl("svg", {
      viewBox: `${vx} ${vy} ${vw} ${vh}`,
      role: "img",
      "aria-label": cfg.aria,
      class: "story-locator-svg",
    });

    // Subtle antique atlas water background
    svg.appendChild(svgEl("rect", { x: vx, y: vy, width: vw, height: vh, fill: "#e8eff3" }));

    // Neighboring countries in soft muted parchment
    for (const iso of cfg.contextIsos || []) {
      const c = countriesByIso.get(iso);
      if (!c || !c.d) continue;
      svg.appendChild(
        svgEl("path", {
          d: c.d,
          fill: "#ece4d4",
          stroke: "#d3c6ae",
          "stroke-width": (0.65 * u).toFixed(2),
          "stroke-linejoin": "round",
        })
      );
    }

    // Highlighted country / countries in warm ivory with brass border
    for (const iso of cfg.focusIsos || []) {
      const c = countriesByIso.get(iso);
      if (!c || !c.d) continue;
      svg.appendChild(
        svgEl("path", {
          d: c.d,
          fill: "#fcf8ef",
          stroke: "#8c6936",
          "stroke-width": (1.35 * u).toFixed(2),
          "stroke-linejoin": "round",
        })
      );
    }

    // Discreet country / sea labels
    for (const lbl of cfg.countryLabels || []) {
      const isSea = lbl.kind === "sea";
      svg.appendChild(
        svgEl(
          "text",
          {
            x: lbl.x,
            y: lbl.y,
            "text-anchor": "middle",
            "font-family": isSea ? "Fraunces, Georgia, serif" : "Geist, sans-serif",
            "font-style": isSea ? "italic" : "normal",
            "font-size": ((isSea ? 9.5 : 8.8) * u).toFixed(2),
            "font-weight": isSea ? "400" : "600",
            "letter-spacing": isSea ? "0.06em" : "0.14em",
            fill: isSea ? "#5b7485" : "#9c8868",
            opacity: isSea ? "0.88" : "0.72",
          },
          lbl.text
        )
      );
    }

    // Optional delicate dashed trajectory arcs (e.g. Oran -> Nièvre)
    for (const rt of cfg.routes || []) {
      const a = projectGeoLonLat(rt.from[0], rt.from[1]);
      const b = projectGeoLonLat(rt.to[0], rt.to[1]);
      if (!a || !b) continue;
      const d = `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${rt.cx} ${rt.cy} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      svg.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: rt.color || "#6e2424",
          "stroke-width": (1.45 * u).toFixed(2),
          "stroke-dasharray": `${(3.6 * u).toFixed(1)} ${(2.8 * u).toFixed(1)}`,
          "stroke-linecap": "round",
          opacity: "0.78",
        })
      );
    }

    // City markers & clean non-overlapping labels
    for (const pt of cfg.points || []) {
      const xy = projectGeoLonLat(pt.lon, pt.lat);
      if (!xy) continue;
      const lx = xy.x + (pt.dx || 0) * u;
      const ly = xy.y + (pt.dy || 0) * u;

      if (pt.leader) {
        svg.appendChild(
          svgEl("line", {
            x1: xy.x.toFixed(1),
            y1: xy.y.toFixed(1),
            x2: (lx - (pt.anchor === "end" ? -2.5 * u : 2.5 * u)).toFixed(1),
            y2: (ly - 2.5 * u).toFixed(1),
            stroke: "#8c7a62",
            "stroke-width": (0.85 * u).toFixed(2),
            opacity: "0.7",
          })
        );
      }

      if (pt.ref) {
        svg.appendChild(
          svgEl("circle", {
            cx: xy.x.toFixed(1),
            cy: xy.y.toFixed(1),
            r: (2.4 * u).toFixed(2),
            fill: "#fcf8ef",
            stroke: "#6f5d47",
            "stroke-width": (1.15 * u).toFixed(2),
          })
        );
      } else {
        const col = pt.color || "#6e2424";
        if (pt.primary) {
          svg.appendChild(
            svgEl("circle", {
              cx: xy.x.toFixed(1),
              cy: xy.y.toFixed(1),
              r: (9.2 * u).toFixed(2),
              fill: col,
              opacity: "0.16",
            })
          );
        }
        svg.appendChild(
          svgEl("circle", {
            cx: xy.x.toFixed(1),
            cy: xy.y.toFixed(1),
            r: ((pt.primary ? 5.2 : 3.9) * u).toFixed(2),
            fill: "#fffdf9",
          })
        );
        svg.appendChild(
          svgEl("circle", {
            cx: xy.x.toFixed(1),
            cy: xy.y.toFixed(1),
            r: ((pt.primary ? 3.7 : 2.7) * u).toFixed(2),
            fill: col,
          })
        );
      }

      svg.appendChild(
        svgEl(
          "text",
          {
            x: lx.toFixed(1),
            y: ly.toFixed(1),
            "text-anchor": pt.anchor || "start",
            "font-family": pt.ref ? "Fraunces, Georgia, serif" : "Geist, -apple-system, sans-serif",
            "font-style": pt.ref ? "italic" : "normal",
            "font-size": ((pt.ref ? 9.4 : pt.primary ? 11.4 : 10.2) * u).toFixed(2),
            "font-weight": pt.ref ? "500" : pt.primary ? "700" : "600",
            fill: pt.ref ? "#5a4d3e" : "#1a1612",
            stroke: "#fcf8ef",
            "stroke-width": (3.4 * u).toFixed(2),
            "stroke-linejoin": "round",
            "paint-order": "stroke",
          },
          pt.label
        )
      );
    }

    mapWrap.appendChild(svg);
    section.appendChild(mapWrap);

    const info = el("div", { class: "story-locator-info" });
    info.appendChild(el("span", { class: "story-locator-kicker" }, "Repère géographique"));
    info.appendChild(el("strong", { class: "story-locator-region" }, cfg.region));
    const list = el("ul", { class: "story-locator-places" });
    for (const pl of cfg.places || []) {
      const li = el("li", { class: "story-locator-place" });
      li.appendChild(
        el("span", {
          class: `story-locator-dot${pl.ref ? " is-ref" : ""}`,
          style: pl.ref ? null : `background:${pl.color || "var(--seal)"};`,
          "aria-hidden": "true",
        })
      );
      const txt = el("span", { class: "story-locator-place-text" });
      txt.appendChild(el("strong", {}, pl.name));
      if (pl.note) {
        txt.appendChild(document.createTextNode(" — " + pl.note));
      }
      li.appendChild(txt);
      list.appendChild(li);
    }
    info.appendChild(list);
    section.appendChild(info);

    return section;
  }

  function openStoryReader(index) {
    const total = DATA.stories.length;
    activeStoryIndex = Math.max(0, Math.min(total - 1, index));
    const s = DATA.stories[activeStoryIndex];
    const b = branchesById.get(s.branch);
    const vis = s.visual || null;
    const ov = STORY_VISUAL_OVERRIDE[s.number] || null;
    const readerImgSrc = (ov && ov.src) || (vis && vis.src);
    const readerImgAlt = (ov && ov.alt) || (vis && vis.alt) || cleanDisplayText(s.title);
    const readerCaption = (ov && ov.caption) || (vis && vis.caption);
    const isArchiveImg = !ov && vis && vis.kind === "archive";

    const compactEra = cleanDisplayText(s.era).replace(/\s*[–—-]\s*/g, "\u2013");
    const shortEra = cleanDisplayText(s.short_era || s.era).replace(/\s*[–—-]\s*/g, "\u2013");
    $("#story-dialog-accent").style.background = b ? b.color : "var(--brass)";
    const metaEl = $("#story-dialog-meta");
    metaEl.innerHTML = "";
    metaEl.appendChild(el("span", { class: "lbl-full" }, `Chronique\u00a0${ROMAN_STORY[s.number] || s.number}/IX · ${compactEra}`));
    metaEl.appendChild(el("span", { class: "lbl-short" }, `${ROMAN_STORY[s.number] || s.number}/IX · ${shortEra}`));
    $("#story-dialog-title").textContent = STORY_TITLES[s.number] || cleanDisplayText(s.title);
    $("#btn-reader-prev").disabled = activeStoryIndex <= 0;
    $("#btn-reader-next").disabled = activeStoryIndex >= total - 1;

    const host = $("#story-dialog-content");
    host.innerHTML = "";

    if (readerImgSrc) {
      const fig = el("figure", { class: "story-reader-figure" });
      const imgBtn = el("button", {
        type: "button",
        class: `story-reader-img-btn${isArchiveImg ? " is-archive" : ""}`,
        "aria-label": `Agrandir l’image : ${cleanDisplayText(s.title)}`,
      });
      imgBtn.appendChild(el("img", { src: readerImgSrc, alt: readerImgAlt }));
      imgBtn.appendChild(
        el("span", { class: "story-reader-zoom" }, isArchiveImg ? "Agrandir le fac\u2011similé" : "Agrandir l’illustration")
      );
      imgBtn.addEventListener("click", () =>
        openSingleLightbox({
          kicker: `Chronique ${ROMAN_STORY[s.number] || s.number} · ${compactEra}`,
          title: STORY_TITLES[s.number] || cleanDisplayText(s.title),
          src: readerImgSrc,
          caption: readerCaption || s.archive_ref,
        })
      );
      fig.appendChild(imgBtn);
      if (readerCaption) {
        fig.appendChild(el("figcaption", { class: "story-reader-figcaption" }, cleanDisplayText(readerCaption)));
      }
      host.appendChild(fig);
    }

    const locator = buildStoryLocatorMap(s);
    const bodyText = cleanDisplayText(s.body);
    const paragraphs = bodyText.split(/\n+/).filter(Boolean);
    const callouts = Array.isArray(s.callouts) ? s.callouts : [];
    const seenStoryTerms = new Set();

    paragraphs.forEach((para, pIdx) => {
      const pNode = el("p", { class: "story-reader-prose" });
      appendGlossaryText(pNode, para, seenStoryTerms);
      host.appendChild(pNode);

      // Place geographic locator AFTER the 1st paragraph so title + opening lines are visible above the fold!
      if (pIdx === 0 && locator) {
        host.appendChild(locator);
      }
      for (const co of callouts) {
        if (co.after_para === pIdx) {
          const coEl = buildEditorialCalloutEl(co);
          if (coEl) host.appendChild(coEl);
        }
      }
    });

    // Any callout with after_para beyond paragraph count
    for (const co of callouts) {
      if (co.after_para >= paragraphs.length) {
        const coEl = buildEditorialCalloutEl(co);
        if (coEl) host.appendChild(coEl);
      }
    }

    if (s.archive_ref) {
      const archDiv = el("div", { class: "story-reader-archive" });
      archDiv.appendChild(document.createTextNode("Source d’archive\u202f: "));
      appendSafeArchiveText(archDiv, s.archive_ref, seenStoryTerms);
      host.appendChild(archDiv);
    }

    if (vis && vis.scan_src && vis.scan_src !== readerImgSrc) {
      const docSec = el("div", { class: "story-reader-doc-box" });
      docSec.appendChild(el("span", { class: "story-reader-sublabel" }, "Document d’archive original"));
      const scanBtn = el("button", { type: "button", class: "story-doc-btn" });
      scanBtn.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><circle cx="11.5" cy="14.5" r="2.5"/><line x1="13.5" y1="16.5" x2="15.5" y2="18.5"/></svg>';
      scanBtn.appendChild(el("span", {}, `Voir le document original — ${cleanDisplayText(vis.scan_label || s.title)}`));
      scanBtn.addEventListener("click", () =>
        openSingleLightbox({
          kicker: `Fac\u2011similé original · ${compactEra}`,
          title: vis.scan_label || cleanDisplayText(s.title),
          src: vis.scan_src,
          caption: s.archive_ref,
        })
      );
      docSec.appendChild(scanBtn);
      host.appendChild(docSec);
    }

    const personChipsList = (s.person_ids || []).map((pid) => personsById.get(pid)).filter(Boolean);
    if (personChipsList.length) {
      const peopleSec = el("div", { class: "story-reader-people-box" });
      peopleSec.appendChild(el("span", { class: "story-reader-sublabel" }, "Ancêtres de cette histoire"));
      const actions = el("div", { class: "story-reader-actions" });
      for (const p of personChipsList) {
        const chip = el(
          "button",
          { type: "button", class: "person-chip" },
          p.relation_short ? `${p.short_name} (${cleanDisplayText(p.relation_short)})\u00a0→` : `${p.short_name}\u00a0→`
        );
        chip.addEventListener("click", () => openPersonDialog(p.id));
        actions.appendChild(chip);
      }
      peopleSec.appendChild(actions);
      host.appendChild(peopleSec);
    }

    // Editorial neighbor footer with real chronicle titles
    const footNav = el("nav", { class: "story-reader-footer-nav", "aria-label": "Chroniques voisines" });
    if (activeStoryIndex > 0) {
      const prevStory = DATA.stories[activeStoryIndex - 1];
      const prevBtn = el("button", { type: "button", class: "story-neighbor-btn is-prev" });
      prevBtn.appendChild(el("span", { class: "story-neighbor-dir" }, "← Chronique précédente"));
      prevBtn.appendChild(el("strong", {}, STORY_TITLES[prevStory.number] || cleanDisplayText(prevStory.title)));
      prevBtn.addEventListener("click", () => openStoryReader(activeStoryIndex - 1));
      footNav.appendChild(prevBtn);
    } else {
      footNav.appendChild(el("span", {}));
    }
    if (activeStoryIndex < total - 1) {
      const nextStory = DATA.stories[activeStoryIndex + 1];
      const nextBtn = el("button", { type: "button", class: "story-neighbor-btn is-next" });
      nextBtn.appendChild(el("span", { class: "story-neighbor-dir" }, "Chronique suivante →"));
      nextBtn.appendChild(el("strong", {}, STORY_TITLES[nextStory.number] || cleanDisplayText(nextStory.title)));
      nextBtn.addEventListener("click", () => openStoryReader(activeStoryIndex + 1));
      footNav.appendChild(nextBtn);
    }
    host.appendChild(footNav);

    const dlg = $("#story-dialog");
    if (!dlg.open) dlg.showModal();
    $("#story-dialog-body").scrollTop = 0;
  }

  // ==================== CHAPTER IV : PEDIGREE HELPERS & STEP-BY-STEP TREE ====================

  function getDirectPerson(id) {
    if (!id) return null;
    const p = personsById.get(id);
    return p && p.sosa ? p : null;
  }

  function getAncestorCount(personId) {
    return ancestorCountMap.get(personId) || 0;
  }

  function getPathFromNicole(personId) {
    const chain = [];
    let cur = getDirectPerson(personId);
    const seen = new Set();
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      chain.push(cur);
      if (cur.id === "nicole-moreau") break;
      const kids = (childrenByParent.get(cur.id) || []).filter((k) => Boolean(k.sosa));
      cur = kids[0] || null;
    }
    return chain.reverse();
  }

  function extractBirthYear(p) {
    const src = p.birth_date || p.birth_short || p.dates_compact || "";
    const approx = /(?:~|v\.|vers)\s*(\d{4})/i.exec(src);
    if (approx) return `vers\u00a0${approx[1]}`;
    const m = /\b(1[6-9]\d{2})\b/.exec(src);
    return m ? m[1] : "";
  }

  function formatCardDates(p) {
    if (p.id === "nicole-moreau") return "31\u00a0décembre\u00a01946";
    const birthClean = p.birth_date ? cleanDisplayText(p.birth_date) : "";
    const deathClean = p.death_date ? cleanDisplayText(p.death_date) : "";
    if (birthClean) {
      return deathClean ? `${birthClean} – ${deathClean}` : birthClean;
    }
    return cleanDisplayText(p.dates_compact);
  }

  function formatCompactLifespan(p) {
    if (p.id === "nicole-moreau") return "31\u00a0décembre\u00a01946";
    const src = cleanDisplayText(p.dates_compact || "");
    if (src) return src;
    return formatCardDates(p);
  }

  function getStepLayoutMode() {
    const w = window.innerWidth;
    if (w >= 1024) return "landscape";
    if (w >= 681) return "portrait-tablet";
    return "portrait-mobile";
  }

  function getArchiveLimitNote(parentPerson, role) {
    if (!parentPerson) return "Limite des archives connues";
    if (parentPerson.branch === "oran-tlemcen" && parentPerson.generation >= 4) {
      return "Archives d’Oran et Tlemcen · avant 1850";
    }
    if (parentPerson.id === "adele-hardy" && role === "father") {
      return "Père non mentionné à l’acte de 1834";
    }
    if (parentPerson.generation >= 7) {
      return "Fin du XVIIᵉ\u00a0siècle · limite des registres";
    }
    if (parentPerson.branch === "belgique-hainaut" && parentPerson.generation >= 6) {
      return "Registres paroissiaux du Hainaut · fin XVIIᵉ";
    }
    return "Limite des archives connues";
  }

  function syncBranchPills() {
    const activeKey =
      treeMode === "step"
        ? stepFocusId === "nicole-moreau"
          ? "all"
          : (getDirectPerson(stepFocusId)?.branch || "all")
        : activeBranch;
    for (const pill of $$("#tree-shell .tree-branch-filters .filter-pill")) {
      const isAct = pill.dataset.branch === activeKey;
      pill.classList.toggle("is-active", isAct);
      pill.setAttribute("aria-pressed", String(isAct));
    }
  }

  function renderStepBreadcrumb() {
    const list = $("#step-breadcrumb-list");
    const resetBtn = $("#btn-step-reset-nicole");
    const backBtn = $("#btn-step-back-one");
    const backLbl = $("#step-back-label");
    if (!list) return;
    list.innerHTML = "";

    const path = getPathFromNicole(stepFocusId);
    const hasParentStep = path.length >= 2;
    if (backBtn) {
      backBtn.hidden = !hasParentStep;
      if (hasParentStep) {
        const prev = path[path.length - 2];
        const firstName = (prev.short_name || prev.full_name || "").split(/\s+/)[0];
        backBtn.dataset.backTarget = prev.id;
        if (backLbl) backLbl.textContent = `Retour à ${firstName}`;
        backBtn.setAttribute("aria-label", `Revenir d’un cran vers ${prev.full_name}`);
      }
    }
    // Show "Revenir à Nicole" whenever we are 2+ steps away from Nicole (at 1 step, "Retour à Nicole" already does it!)
    if (resetBtn) resetBtn.hidden = path.length < 3;

    path.forEach((p, idx) => {
      const li = el("li", { class: "step-crumb-item" });
      const yr = extractBirthYear(p);
      const label = yr ? `${p.full_name} (${yr})` : p.full_name;
      const isLast = idx === path.length - 1;

      if (idx > 0) {
        li.appendChild(el("span", { class: "step-crumb-sep", "aria-hidden": "true" }, "›"));
      }
      if (isLast) {
        li.appendChild(el("span", { class: "step-crumb-current", "aria-current": "page" }, label));
      } else {
        const btn = el("button", { type: "button", class: "step-crumb-btn", "data-crumb-id": p.id }, label);
        btn.addEventListener("click", () => setStepFocus(p.id));
        li.appendChild(btn);
      }
      list.appendChild(li);
    });
  }

  function buildStepCard(person, { tier, slotId, roleRelative, focalIsNicole }) {
    const b = branchesById.get(person.branch) || { color: "#8c6936", border: "#c4b59a", tint: "#faf5e8" };
    const isHero = person.id === "nicole-moreau";
    const ancCount = getAncestorCount(person.id);
    const hasParents = Boolean(getDirectPerson(person.father_id) || getDirectPerson(person.mother_id));

    const card = el("article", {
      class: `step-card is-tier-${tier}${isHero ? " is-hero" : ""}`,
      "data-step-slot": slotId,
      "data-person-id": person.id,
      "data-branch": person.branch,
      style: `--card-accent:${b.color};--card-border:${b.border};--card-tint:${b.tint};`,
    });

    card.appendChild(el("span", { class: "step-card-bar", "aria-hidden": "true" }));

    const mainBtn = el("button", {
      type: "button",
      class: "step-card-main",
      "aria-label": `Ouvrir le dossier d’archive de ${person.full_name}`,
    });

    if (isHero) {
      const heroWrap = el("span", { class: "step-hero-wrap" });
      const ring = el("span", { class: "step-portrait-ring" });
      ring.appendChild(buildNicolePortraitPicture({ lazy: true, className: "step-portrait-img" }));
      heroWrap.appendChild(ring);
      const copy = el("span", { class: "step-hero-copy" });
      copy.appendChild(el("span", { class: "step-hero-tag" }, "Point de départ"));
      copy.appendChild(el("span", { class: "step-card-name is-nicole-name" }, person.full_name));
      copy.appendChild(el("span", { class: "step-card-dates" }, "31\u00a0décembre\u00a01946 · Villers\u2011Cotterêts"));
      copy.appendChild(el("span", { class: "step-card-subnote" }, "59\u00a0ancêtres sur 7\u00a0générations"));
      heroWrap.appendChild(copy);
      mainBtn.appendChild(heroWrap);
    } else {
      const head = el("span", { class: "step-card-head" });
      const roleWrap = el("span", { class: "step-role-wrap" });
      if (tier === "focal") {
        roleWrap.appendChild(
          el(
            "span",
            { class: "step-kin-label" },
            `Gén.\u00a0${ROMAN_GEN[person.generation] || person.generation} · ${cleanDisplayText(person.relation_short || person.relation_to_nicole)}`
          )
        );
      } else if (focalIsNicole) {
        roleWrap.appendChild(el("span", { class: "step-kin-label" }, cleanDisplayText(person.relation_short || person.relation_to_nicole)));
      } else {
        const isFatherRole = roleRelative === "father" || roleRelative === "gp-ff" || roleRelative === "gp-mf";
        const roleText = tier === "parent" ? (isFatherRole ? "Son père" : "Sa mère") : (isFatherRole ? "Père" : "Mère");
        roleWrap.appendChild(el("span", { class: "step-role-pill" }, roleText));
        roleWrap.appendChild(el("span", { class: "step-kin-label" }, cleanDisplayText(person.relation_short || "")));
      }
      head.appendChild(roleWrap);
      mainBtn.appendChild(head);

      mainBtn.appendChild(el("span", { class: "step-card-name" }, person.full_name));

      const placeClean = cleanDisplayText(person.place_compact || "");
      if (tier === "grandparent") {
        const datesShort = formatCompactLifespan(person);
        const line = placeClean ? `${datesShort} · ${placeClean}` : datesShort;
        mainBtn.appendChild(el("span", { class: "step-card-meta-line" }, line));
      } else {
        mainBtn.appendChild(el("span", { class: "step-card-dates" }, formatCardDates(person)));
        if (placeClean) mainBtn.appendChild(el("span", { class: "step-card-place" }, placeClean));
        const occ = person.occupation_short || person.occupation;
        if (occ) {
          const cleanOcc = cleanDisplayText(occ);
          mainBtn.appendChild(el("span", { class: "step-card-occ" }, cleanOcc.length > 48 ? `${cleanOcc.slice(0, 47)}…` : cleanOcc));
        }
        // On portrait 1 -> 2, preview next parents cleanly on parent cards so Nicole sees where each branch leads
        if (tier === "parent" && lastStepLayoutMode !== "landscape") {
          const pf = getDirectPerson(person.father_id);
          const pm = getDirectPerson(person.mother_id);
          const names = [pf?.short_name || pf?.full_name, pm?.short_name || pm?.full_name].filter(Boolean);
          if (names.length) {
            mainBtn.appendChild(el("span", { class: "step-next-preview" }, `Parents\u202f: ${names.join(" & ")}`));
          }
        }
      }
    }

    mainBtn.addEventListener("click", () => openPersonDialog(person.id));
    card.appendChild(mainBtn);

    const actions = el("div", { class: "step-card-actions" });
    const dossierBtn = el(
      "button",
      {
        type: "button",
        class: "step-btn-dossier",
        "aria-label": `Dossier d’archive de ${person.full_name}`,
      },
      tier === "grandparent" ? "Dossier" : "Dossier d’archive"
    );
    dossierBtn.addEventListener("click", () => openPersonDialog(person.id));
    actions.appendChild(dossierBtn);

    if (tier !== "focal") {
      if (hasParents && ancCount > 0) {
        const ascendBtn = el("button", {
          type: "button",
          class: "step-btn-ascend",
          "data-ascend-id": person.id,
          "aria-label": `Remonter la branche de ${person.full_name} (${ancCount} ancêtre${ancCount > 1 ? "s" : ""} au-delà)`,
        });
        const label =
          tier === "parent" && lastStepLayoutMode === "landscape"
            ? `Remonter cette branche (${ancCount})\u00a0→`
            : `Remonter (${ancCount})\u00a0→`;
        ascendBtn.textContent = label;
        ascendBtn.addEventListener("click", () => setStepFocus(person.id));
        actions.appendChild(ascendBtn);
      } else {
        actions.appendChild(el("span", { class: "step-leaf-tag" }, "Fin de branche"));
      }
    }

    card.appendChild(actions);
    return card;
  }

  function buildArchiveLimitCard({ slotId, tier, roleLabel, note, quiet = false }) {
    const card = el("div", {
      class: `step-card step-card-limit is-tier-${tier}${quiet ? " is-quiet-slot" : ""}`,
      "data-step-slot": slotId,
      "data-limit-slot": "true",
    });
    if (!quiet) {
      if (roleLabel) card.appendChild(el("span", { class: "step-limit-role" }, roleLabel));
      card.appendChild(el("span", { class: "step-limit-title" }, "Limite des archives connues"));
      if (note) card.appendChild(el("span", { class: "step-limit-note" }, note));
    }
    return card;
  }

  function drawStepConnectors() {
    const stage = $("#step-stage");
    const svg = $("#step-connectors-svg");
    const grid = $("#step-grid");
    if (!stage || !svg || !grid || stage.clientWidth === 0) return;

    const stRect = stage.getBoundingClientRect();
    const w = Math.round(stRect.width);
    const h = Math.round(stRect.height);
    if (w <= 0 || h <= 0) return;

    svg.setAttribute("width", String(w));
    svg.setAttribute("height", String(h));
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = "";

    const ns = "http://www.w3.org/2000/svg";
    const slotRect = (slotId) => {
      const node = grid.querySelector(`[data-step-slot="${slotId}"]`);
      if (!node || node.classList.contains("is-quiet-slot")) return null;
      const r = node.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return null;
      return {
        left: r.left - stRect.left,
        right: r.right - stRect.left,
        top: r.top - stRect.top,
        bottom: r.bottom - stRect.top,
        cx: r.left - stRect.left + r.width / 2,
        cy: r.top - stRect.top + r.height / 2,
        branch: node.dataset.branch || "",
        isLimit: node.dataset.limitSlot === "true",
      };
    };

    const branchStroke = (br, isLimit) => {
      if (isLimit) return "#bfb29c";
      const b = branchesById.get(br);
      return b ? b.color : "#8c6936";
    };

    const addLine = (d, color, { width = 2.2, dashed = false } = {}) => {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", color);
      path.setAttribute("stroke-width", String(width));
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      if (dashed) path.setAttribute("stroke-dasharray", "5 4");
      svg.appendChild(path);
    };

    const addDot = (x, y, color, r = 3.6) => {
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", x.toFixed(1));
      c.setAttribute("cy", y.toFixed(1));
      c.setAttribute("r", String(r));
      c.setAttribute("fill", color);
      svg.appendChild(c);
    };

    const mode = grid.dataset.layout || "landscape";
    const focal = slotRect("focal");
    const father = slotRect("father");
    const mother = slotRect("mother");
    if (!focal) return;

    if (mode === "landscape") {
      const drawHorizontalBracket = (src, topTarget, botTarget) => {
        const targets = [topTarget, botTarget].filter(Boolean);
        if (!targets.length) return;
        const targetLeft = Math.min(...targets.map((t) => t.left));
        const midX = (src.right + targetLeft) / 2;
        const stemColor = src.isLimit ? "#bfb29c" : branchStroke(src.branch, false);

        // Short horizontal stem from source card to spine
        addLine(`M ${src.right.toFixed(1)} ${src.cy.toFixed(1)} H ${midX.toFixed(1)}`, stemColor, { width: 2.2 });
        addDot(midX, src.cy, stemColor, 3.6);

        for (const t of targets) {
          const col = branchStroke(t.branch, t.isLimit);
          addLine(
            `M ${midX.toFixed(1)} ${src.cy.toFixed(1)} V ${t.cy.toFixed(1)} H ${t.left.toFixed(1)}`,
            col,
            { width: t.isLimit ? 1.6 : 2.2, dashed: t.isLimit }
          );
          if (!t.isLimit) addDot(t.left, t.cy, col, 2.8);
        }
      };

      drawHorizontalBracket(focal, father, mother);
      if (father && !father.isLimit) {
        drawHorizontalBracket(father, slotRect("gp-ff"), slotRect("gp-fm"));
      }
      if (mother && !mother.isLimit) {
        drawHorizontalBracket(mother, slotRect("gp-mf"), slotRect("gp-mm"));
      }
    } else if (mode === "portrait-tablet") {
      const targets = [father, mother].filter(Boolean);
      if (!targets.length) return;
      const topTargetY = Math.min(...targets.map((t) => t.top));
      const midY = (focal.bottom + topTargetY) / 2;
      const stemColor = branchStroke(focal.branch, false);
      addLine(`M ${focal.cx.toFixed(1)} ${focal.bottom.toFixed(1)} V ${midY.toFixed(1)}`, stemColor, { width: 2.2 });
      addDot(focal.cx, midY, stemColor, 3.8);
      for (const t of targets) {
        const col = branchStroke(t.branch, t.isLimit);
        addLine(
          `M ${focal.cx.toFixed(1)} ${midY.toFixed(1)} H ${t.cx.toFixed(1)} V ${t.top.toFixed(1)}`,
          col,
          { width: t.isLimit ? 1.6 : 2.2, dashed: t.isLimit }
        );
        if (!t.isLimit) addDot(t.cx, t.top, col, 3);
      }
    } else {
      // Portrait mobile: crisp left-spine orthogonal tree bracket descending from Focal to Father & Mother
      const targets = [father, mother].filter(Boolean);
      if (!targets.length) return;
      const spineX = Math.max(10, Math.min(targets[0].left - 14, focal.left + 14));
      const stemColor = branchStroke(focal.branch, false);
      const deepestY = Math.max(...targets.map((t) => t.cy));
      addLine(`M ${spineX.toFixed(1)} ${focal.bottom.toFixed(1)} V ${deepestY.toFixed(1)}`, stemColor, { width: 2.2 });
      addDot(spineX, focal.bottom, stemColor, 3.2);
      for (const t of targets) {
        const col = branchStroke(t.branch, t.isLimit);
        addLine(
          `M ${spineX.toFixed(1)} ${t.cy.toFixed(1)} H ${t.left.toFixed(1)}`,
          col,
          { width: t.isLimit ? 1.6 : 2.2, dashed: t.isLimit }
        );
        addDot(spineX, t.cy, col, 3.4);
      }
    }
  }

  function renderStepTree() {
    const grid = $("#step-grid");
    const stage = $("#step-stage");
    if (!grid || !stage) return;

    const focal = getDirectPerson(stepFocusId) || getDirectPerson("nicole-moreau");
    if (!focal) return;
    stepFocusId = focal.id;

    const layoutMode = getStepLayoutMode();
    lastStepLayoutMode = layoutMode;
    grid.dataset.layout = layoutMode;
    stage.dataset.layout = layoutMode;
    grid.innerHTML = "";

    const focalIsNicole = focal.id === "nicole-moreau";
    const father = getDirectPerson(focal.father_id);
    const mother = getDirectPerson(focal.mother_id);
    const g = focal.generation;

    renderStepBreadcrumb();
    syncBranchPills();

    if (layoutMode === "landscape") {
      // Column headers row (Row 1)
      const col1Title = focalIsNicole
        ? "Gén.\u00a0I · Toi (1946)"
        : `Gén.\u00a0${ROMAN_GEN[g]} · Branche affichée`;
      const col2Title = focalIsNicole
        ? "Gén.\u00a0II · Tes parents"
        : g < 7
          ? `Gén.\u00a0${ROMAN_GEN[g + 1]} · Ses parents`
          : "Limite des archives";
      const col3Title = focalIsNicole
        ? "Gén.\u00a0III · Tes grands\u2011parents"
        : g <= 5
          ? `Gén.\u00a0${ROMAN_GEN[g + 2]} · Ses grands\u2011parents`
          : "Limite des archives";

      grid.appendChild(el("div", { class: "step-col-hdr is-col-1" }, col1Title));
      grid.appendChild(el("div", { class: "step-col-hdr is-col-2" }, col2Title));
      grid.appendChild(el("div", { class: "step-col-hdr is-col-3" }, col3Title));

      // Col 1: Focal
      grid.appendChild(buildStepCard(focal, { tier: "focal", slotId: "focal", roleRelative: "focal", focalIsNicole }));

      // Col 2: Parents (Father top, Mother bottom)
      if (father) {
        grid.appendChild(buildStepCard(father, { tier: "parent", slotId: "father", roleRelative: "father", focalIsNicole }));
      } else {
        grid.appendChild(
          buildArchiveLimitCard({
            slotId: "father",
            tier: "parent",
            roleLabel: focalIsNicole ? "Ton père" : "Son père",
            note: getArchiveLimitNote(focal, "father"),
          })
        );
      }

      if (mother) {
        grid.appendChild(buildStepCard(mother, { tier: "parent", slotId: "mother", roleRelative: "mother", focalIsNicole }));
      } else {
        grid.appendChild(
          buildArchiveLimitCard({
            slotId: "mother",
            tier: "parent",
            roleLabel: focalIsNicole ? "Ta mère" : "Sa mère",
            note: getArchiveLimitNote(focal, "mother"),
          })
        );
      }

      // Col 3: 4 Grandparents aligned strictly across from Father (rows 2-3) & Mother (rows 4-5)
      const gpSpecs = [
        { slotId: "gp-ff", parent: father, person: father ? getDirectPerson(father.father_id) : null, role: "father" },
        { slotId: "gp-fm", parent: father, person: father ? getDirectPerson(father.mother_id) : null, role: "mother" },
        { slotId: "gp-mf", parent: mother, person: mother ? getDirectPerson(mother.father_id) : null, role: "father" },
        { slotId: "gp-mm", parent: mother, person: mother ? getDirectPerson(mother.mother_id) : null, role: "mother" },
      ];

      for (const spec of gpSpecs) {
        if (spec.person) {
          grid.appendChild(
            buildStepCard(spec.person, {
              tier: "grandparent",
              slotId: spec.slotId,
              roleRelative: spec.slotId,
              focalIsNicole,
            })
          );
        } else if (spec.parent) {
          grid.appendChild(
            buildArchiveLimitCard({
              slotId: spec.slotId,
              tier: "grandparent",
              roleLabel: spec.role === "father" ? "Père" : "Mère",
              note: getArchiveLimitNote(spec.parent, spec.role),
            })
          );
        } else {
          grid.appendChild(
            buildArchiveLimitCard({
              slotId: spec.slotId,
              tier: "grandparent",
              quiet: true,
            })
          );
        }
      }
    } else {
      // Portrait 1 -> 2 interactive genealogical view (Tablet Portrait 800x1280 & Mobile 390x844)
      grid.appendChild(buildStepCard(focal, { tier: "focal", slotId: "focal", roleRelative: "focal", focalIsNicole }));

      const parentsLabel = focalIsNicole
        ? "Tes parents · Gén.\u00a0II"
        : g < 7
          ? `Parents de ${focal.short_name || focal.full_name} · Gén.\u00a0${ROMAN_GEN[g + 1]}`
          : "Limite des archives connues";
      grid.appendChild(el("div", { class: "step-portrait-band-label" }, parentsLabel));

      const parentsRow = el("div", { class: "step-portrait-parents" });
      if (father) {
        parentsRow.appendChild(buildStepCard(father, { tier: "parent", slotId: "father", roleRelative: "father", focalIsNicole }));
      } else {
        parentsRow.appendChild(
          buildArchiveLimitCard({
            slotId: "father",
            tier: "parent",
            roleLabel: focalIsNicole ? "Ton père" : "Son père",
            note: getArchiveLimitNote(focal, "father"),
          })
        );
      }
      if (mother) {
        parentsRow.appendChild(buildStepCard(mother, { tier: "parent", slotId: "mother", roleRelative: "mother", focalIsNicole }));
      } else {
        parentsRow.appendChild(
          buildArchiveLimitCard({
            slotId: "mother",
            tier: "parent",
            roleLabel: focalIsNicole ? "Ta mère" : "Sa mère",
            note: getArchiveLimitNote(focal, "mother"),
          })
        );
      }
      grid.appendChild(parentsRow);
    }

    const live = $("#step-live-status");
    if (live) {
      live.textContent = `Branche centrée sur ${focal.full_name}, génération ${g}.`;
    }

    requestAnimationFrame(() => drawStepConnectors());
  }

  function setStepFocus(personId, { switchToStep = false } = {}) {
    const p = getDirectPerson(personId);
    if (!p) return;
    stepFocusId = p.id;
    overviewSelectedId = p.id;
    if (switchToStep && treeMode !== "step") {
      setTreeMode("step");
    } else {
      renderStepTree();
    }
  }

  // ==================== VUE D'ENSEMBLE (59 ANCÊTRES — ZERO CROSSINGS) ====================

  function computeOverviewLayout() {
    const CARD_W = 296;
    const CARD_H = 56;
    const HERO_W = 264;
    const HERO_H = 152;
    const COL_GAP = 68;
    const COL_PITCH = CARD_W + COL_GAP; // 364px
    const LEFT_PAD = 28;
    const TOP_PAD = 62;
    const ROW_GAP = 8;
    const LEAF_PITCH = CARD_H + ROW_GAP; // 64px
    const BRANCH_EXTRA_GAP = 16;

    const positions = {};
    let cursorY = TOP_PAD;
    let prevTopBranch = null;

    function place(personId, topBranchTag) {
      const p = getDirectPerson(personId);
      if (!p) return null;
      const x = LEFT_PAD + (p.generation - 1) * COL_PITCH;
      const father = getDirectPerson(p.father_id);
      const mother = getDirectPerson(p.mother_id);
      const parents = [father, mother].filter(Boolean);
      const groupTag = p.generation === 3 ? p.branch : topBranchTag;

      let cy;
      if (parents.length === 0) {
        if (prevTopBranch && groupTag && groupTag !== prevTopBranch) {
          cursorY += BRANCH_EXTRA_GAP;
        }
        cy = cursorY + CARD_H / 2;
        cursorY += LEAF_PITCH;
        prevTopBranch = groupTag;
      } else {
        const parentCys = parents.map((par) => place(par.id, groupTag)).filter((v) => v !== null);
        cy = parentCys.length === 2 ? (parentCys[0] + parentCys[1]) / 2 : parentCys[0];
      }

      const isHero = p.id === "nicole-moreau";
      const w = isHero ? HERO_W : CARD_W;
      const h = isHero ? HERO_H : CARD_H;
      positions[p.id] = {
        x,
        y: Math.round(cy - h / 2),
        w,
        h,
        cy: Math.round(cy),
        gen: p.generation,
      };
      return cy;
    }

    place("nicole-moreau", null);

    const colBounds = OVERVIEW_GEN_META.map((m) => {
      const x = LEFT_PAD + (m.gen - 1) * COL_PITCH;
      const w = m.gen === 1 ? HERO_W : CARD_W;
      return {
        ...m,
        x,
        w,
        bandX: m.gen === 1 ? 0 : x - COL_GAP / 2,
        bandW: m.gen === 1 ? LEFT_PAD + HERO_W + COL_GAP / 2 : COL_PITCH,
      };
    });

    const worldW = LEFT_PAD + 7 * COL_PITCH - COL_GAP + LEFT_PAD;
    const worldH = Math.ceil(cursorY + 32);
    return { positions, colBounds, worldW, worldH, colGap: COL_GAP };
  }

  function applyTransform() {
    const world = $("#tree-world");
    if (!world) return;
    world.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    const readout = $("#zoom-readout");
    if (readout) readout.textContent = `${Math.round(scale * 100)}\u00a0%`;
  }

  function fitToOverview() {
    const stage = $("#tree-stage");
    if (!stage || !overviewLayout || stage.clientWidth === 0) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight || 500;
    const pad = 18;
    scale = Math.max(0.12, Math.min(1.0, Math.min((sw - pad * 2) / overviewLayout.worldW, (sh - pad * 2) / overviewLayout.worldH)));
    tx = Math.round((sw - overviewLayout.worldW * scale) / 2);
    ty = Math.round((sh - overviewLayout.worldH * scale) / 2);
    applyTransform();
  }

  function fitOverviewToBranch(branchId) {
    if (branchId === "all") {
      fitToOverview();
      return;
    }
    const stage = $("#tree-stage");
    if (!stage || !overviewLayout || stage.clientWidth === 0) return;
    const boxes = DATA.persons
      .filter((p) => p.branch === branchId && overviewLayout.positions[p.id])
      .map((p) => overviewLayout.positions[p.id]);
    if (!boxes.length) {
      fitToOverview();
      return;
    }
    const minX = Math.min(...boxes.map((b) => b.x)) - 24;
    const maxX = Math.max(...boxes.map((b) => b.x + b.w)) + 24;
    const minY = Math.min(...boxes.map((b) => b.y)) - 32;
    const maxY = Math.max(...boxes.map((b) => b.y + b.h)) + 24;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight || 500;
    scale = Math.max(0.18, Math.min(1.02, Math.min((sw - 28) / (maxX - minX), (sh - 28) / (maxY - minY))));
    tx = Math.round((sw - (maxX - minX) * scale) / 2 - minX * scale);
    ty = Math.round((sh - (maxY - minY) * scale) / 2 - minY * scale);
    applyTransform();
  }

  function focusOverviewOnNode(personId, targetScale = 0.88) {
    const stage = $("#tree-stage");
    const box = overviewLayout?.positions[personId];
    if (!stage || !box || stage.clientWidth === 0) return;
    scale = Math.max(0.25, Math.min(1.25, targetScale));
    tx = Math.round(stage.clientWidth / 2 - (box.x + box.w / 2) * scale);
    ty = Math.round((stage.clientHeight || 500) / 2 - (box.y + box.h / 2) * scale);
    applyTransform();
  }

  function focusOverviewOnNicole() {
    const stage = $("#tree-stage");
    const box = overviewLayout?.positions["nicole-moreau"];
    if (!stage || !box || stage.clientWidth === 0) return;
    // Readable default zoom centered on Nicole + her parents & grandparents (~65% PC / ~55% Mobile)
    scale = stage.clientWidth < 700 ? 0.55 : 0.65;
    tx = Math.round((stage.clientWidth < 700 ? 14 : 26) - box.x * scale);
    ty = Math.round((stage.clientHeight || 500) / 2 - box.cy * scale);
    applyTransform();
  }

  function zoomAroundCenter(factor) {
    const stage = $("#tree-stage");
    if (!stage || stage.clientWidth === 0) return;
    const cx = stage.clientWidth / 2;
    const cy = (stage.clientHeight || 500) / 2;
    const next = Math.max(0.12, Math.min(1.45, scale * factor));
    const ratio = next / scale;
    tx = cx - (cx - tx) * ratio;
    ty = cy - (cy - ty) * ratio;
    scale = next;
    applyTransform();
  }

  function selectOverviewPerson(personId) {
    const p = getDirectPerson(personId);
    if (!p) return;
    overviewSelectedId = p.id;
    for (const c of $$("#tree-nodes .tree-card")) {
      c.classList.toggle("is-selected", c.dataset.personId === p.id);
    }
    const badge = $("#overview-sel-badge");
    const name = $("#overview-sel-name");
    const meta = $("#overview-sel-meta");
    if (badge) badge.textContent = `Gén.\u00a0${ROMAN_GEN[p.generation]} · Sosa\u00a0${p.sosa}`;
    if (name) name.textContent = p.full_name;
    if (meta) {
      const place = cleanDisplayText(p.place_compact || "");
      const dates = formatCompactLifespan(p);
      meta.textContent = place ? `${dates} · ${place}` : dates;
    }
  }

  function renderOverviewCanvas() {
    const world = $("#tree-world");
    if (!world) return;
    overviewLayout = computeOverviewLayout();
    const { positions, colBounds, worldW, worldH } = overviewLayout;

    world.style.width = `${worldW}px`;
    world.style.height = `${worldH}px`;

    const bandsHost = $("#tree-depth-bands");
    bandsHost.innerHTML = "";
    for (const col of colBounds) {
      bandsHost.appendChild(
        el("div", {
          class: "depth-col-band",
          "data-depth": String(col.gen),
          style: `left:${col.bandX}px;width:${col.bandW}px;`,
        })
      );
    }

    const headersHost = $("#tree-gen-headers");
    headersHost.innerHTML = "";
    for (const col of colBounds) {
      const hdr = el("div", {
        class: "gen-col-header",
        style: `left:${col.x}px;width:${col.w}px;`,
      });
      hdr.appendChild(el("span", { class: "gen-col-title" }, col.title));
      hdr.appendChild(el("span", { class: "gen-col-era" }, col.era));
      headersHost.appendChild(hdr);
    }

    // Build mathematically crossing-free orthogonal connectors
    const svg = $("#tree-links");
    svg.setAttribute("width", String(worldW));
    svg.setAttribute("height", String(worldH));
    svg.setAttribute("viewBox", `0 0 ${worldW} ${worldH}`);
    svg.innerHTML = "";

    const ns = "http://www.w3.org/2000/svg";
    const addPath = (d, branchId, width = 2.4) => {
      const b = branchesById.get(branchId);
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", b ? b.color : "#8c6936");
      path.setAttribute("stroke-width", String(width));
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      path.setAttribute("opacity", "0.88");
      path.setAttribute("data-branch", branchId);
      svg.appendChild(path);
    };
    const addDot = (x, y, branchId) => {
      const b = branchesById.get(branchId);
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", String(x));
      c.setAttribute("cy", String(y));
      c.setAttribute("r", "4");
      c.setAttribute("fill", b ? b.color : "#8c6936");
      c.setAttribute("opacity", "0.92");
      c.setAttribute("data-branch", branchId);
      svg.appendChild(c);
    };

    for (const p of DATA.persons) {
      const box = positions[p.id];
      if (!box) continue;
      const parents = [getDirectPerson(p.father_id), getDirectPerson(p.mother_id)].filter(
        (par) => par && positions[par.id]
      );
      if (!parents.length) continue;

      const x0 = box.x + box.w;
      const y0 = box.cy;
      const targetLeft = positions[parents[0].id].x;
      const spineX = Math.round((x0 + targetLeft) / 2);
      const stemBranch = p.branch === "confluence" ? "confluence" : p.branch;

      addPath(`M ${x0} ${y0} H ${spineX}`, stemBranch, 2.8);
      addDot(spineX, y0, stemBranch);

      for (const par of parents) {
        const pb = positions[par.id];
        const edgeBranch = par.branch;
        addPath(`M ${spineX} ${y0} V ${pb.cy} H ${pb.x}`, edgeBranch, 2.8);
      }
    }

    const nodesHost = $("#tree-nodes");
    nodesHost.innerHTML = "";
    for (const p of DATA.persons) {
      const box = positions[p.id];
      if (!box) continue;
      const b = branchesById.get(p.branch) || { color: "#8c6936", border: "#c4b59a" };
      const isHero = p.id === "nicole-moreau";

      const btn = el("button", {
        type: "button",
        class: `tree-card${isHero ? " is-hero" : ""}${p.id === overviewSelectedId ? " is-selected" : ""}`,
        "data-person-id": p.id,
        "data-branch": p.branch,
        style: `left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px;--card-accent:${b.color};--card-border:${b.border};`,
      });

      btn.appendChild(el("span", { class: "tree-card-top", "aria-hidden": "true" }));
      const body = el("span", { class: "tree-card-body" });

      if (isHero) {
        const ring = el("span", { class: "hero-portrait-ring is-overview-ring" });
        ring.appendChild(buildNicolePortraitPicture({ lazy: true, className: "hero-portrait-img" }));
        body.appendChild(ring);
        body.appendChild(el("span", { class: "hero-sosa-line" }, "Sosa\u00a01 · Départ"));
        body.appendChild(el("span", { class: "tree-card-name is-nicole-name" }, p.full_name));
        body.appendChild(el("span", { class: "tree-card-dates" }, "31\u00a0décembre\u00a01946"));
      } else {
        const folio = el("span", { class: "tree-card-folio" });
        folio.appendChild(el("span", { class: "tree-card-name" }, p.full_name));
        folio.appendChild(el("span", { class: "sosa-badge" }, `S.${p.sosa}`));
        body.appendChild(folio);
        const placeShort = cleanDisplayText(p.place_compact || "");
        const sub = placeShort ? `${formatCompactLifespan(p)} · ${placeShort}` : formatCompactLifespan(p);
        body.appendChild(el("span", { class: "tree-card-dates" }, sub));
      }

      btn.appendChild(body);
      btn.addEventListener("click", () => {
        if (stageDraggedRecently) return;
        selectOverviewPerson(p.id);
      });
      btn.addEventListener("dblclick", () => openPersonDialog(p.id));
      nodesHost.appendChild(btn);
    }

    selectOverviewPerson(overviewSelectedId);
  }

  function applyOverviewBranchFilter(fitBranch = true) {
    syncBranchPills();
    for (const card of $$("#tree-nodes .tree-card")) {
      const keep = activeBranch === "all" || card.dataset.branch === activeBranch || card.dataset.branch === "confluence";
      card.classList.toggle("is-dimmed", !keep);
    }
    for (const node of $$("#tree-links path, #tree-links circle")) {
      const br = node.getAttribute("data-branch");
      const keep = activeBranch === "all" || br === activeBranch || br === "confluence";
      node.setAttribute("opacity", keep ? "0.88" : "0.16");
    }
    if (fitBranch && treeMode === "overview") {
      fitOverviewToBranch(activeBranch);
    }
  }

  function setTreeMode(mode) {
    const next = mode === "overview" ? "overview" : "step";
    treeMode = next;
    const stepPanel = $("#tree-panel-step");
    const overPanel = $("#tree-panel-overview");
    const stepTab = $("#tab-tree-step");
    const overTab = $("#tab-tree-overview");

    if (stepTab) {
      stepTab.setAttribute("aria-selected", String(next === "step"));
      stepTab.tabIndex = next === "step" ? 0 : -1;
    }
    if (overTab) {
      overTab.setAttribute("aria-selected", String(next === "overview"));
      overTab.tabIndex = next === "overview" ? 0 : -1;
    }
    if (stepPanel) stepPanel.hidden = next !== "step";
    if (overPanel) overPanel.hidden = next !== "overview";

    syncBranchPills();

    if (next === "step") {
      if (isTreeFullscreen) setTreeFullscreen(false);
      renderStepTree();
    } else {
      activeBranch = "all";
      syncBranchPills();
      requestAnimationFrame(() => {
        applyOverviewBranchFilter(false);
        focusOverviewOnNicole();
      });
    }
  }

  function setTreeFullscreen(enable) {
    isTreeFullscreen = Boolean(enable);
    const shell = $("#tree-shell");
    const exitBtn = $("#btn-tree-exit-fs");
    const fsLabel = $("#tree-fs-label");
    if (shell) shell.classList.toggle("is-fullscreen", isTreeFullscreen);
    if (exitBtn) exitBtn.hidden = !isTreeFullscreen;
    if (fsLabel) fsLabel.textContent = isTreeFullscreen ? "Quitter" : "Plein écran";
    requestAnimationFrame(() => {
      if (treeMode === "overview") focusOverviewOnNicole();
      else drawStepConnectors();
    });
  }

  // ==================== ANCESTOR SEARCH DROPDOWN (COHERENT ACROSS MODES) ====================

  function closeSearchDropdown() {
    const box = $("#tree-search-results");
    const inp = $("#tree-search");
    if (box) box.hidden = true;
    if (inp) inp.setAttribute("aria-expanded", "false");
    searchHighlightIndex = -1;
  }

  function selectSearchResult(person) {
    closeSearchDropdown();
    const inp = $("#tree-search");
    if (inp) inp.value = "";
    treeQuery = "";
    const status = $("#tree-search-status");
    if (status) status.hidden = true;

    if (person.sosa) {
      setStepFocus(person.id, { switchToStep: true });
    } else {
      openPersonDialog(person.id);
    }
  }

  function renderSearchResults() {
    const box = $("#tree-search-results");
    const inp = $("#tree-search");
    const status = $("#tree-search-status");
    if (!box || !inp) return;

    const qNorm = normalize(treeQuery.trim());
    if (!qNorm) {
      closeSearchDropdown();
      if (status) status.hidden = true;
      return;
    }

    const matches = allRegisterPeople.filter((p) => matchesQuery(p, qNorm));
    if (status) {
      status.textContent =
        matches.length === 0 ? "0 trouvé" : matches.length === 1 ? "1 trouvé" : `${matches.length}\u00a0trouvés`;
      status.hidden = false;
    }

    box.innerHTML = "";
    searchHighlightIndex = -1;

    if (!matches.length) {
      box.appendChild(el("div", { class: "tree-search-empty" }, "Aucun ancêtre trouvé pour cette recherche."));
      box.hidden = false;
      inp.setAttribute("aria-expanded", "true");
      return;
    }

    const shown = matches.slice(0, 10);
    shown.forEach((p, idx) => {
      const b = branchesById.get(p.branch) || { color: "#8c6936" };
      const opt = el("button", {
        type: "button",
        role: "option",
        class: "tree-search-item",
        "data-idx": String(idx),
        "aria-selected": "false",
      });
      opt.appendChild(el("span", { class: "tree-search-dot", style: `background:${b.color};`, "aria-hidden": "true" }));
      const copy = el("span", { class: "tree-search-copy" });
      copy.appendChild(el("strong", { class: "tree-search-name" }, p.full_name));
      const metaParts = [cleanDisplayText(p.relation_short || p.relation_to_nicole), formatCompactLifespan(p)].filter(Boolean);
      copy.appendChild(el("span", { class: "tree-search-meta" }, metaParts.join(" · ")));
      opt.appendChild(copy);
      opt.appendChild(el("span", { class: "tree-search-action" }, p.sosa ? "Voir →" : "Dossier"));
      opt.addEventListener("click", () => selectSearchResult(p));
      box.appendChild(opt);
    });

    if (matches.length > shown.length) {
      box.appendChild(
        el("div", { class: "tree-search-more" }, `+ ${matches.length - shown.length} autres résultats (affine ta recherche ou ouvre le Registre)`)
      );
    }

    box.hidden = false;
    inp.setAttribute("aria-expanded", "true");
  }

  let stageDraggedRecently = false;

  // ==================== REGISTRE & SOURCES MODAL ====================

  function renderRegistreKpis() {
    const direct = DATA.persons;
    const verifiedAncestors = direct.filter((p) => p.sosa > 1 && p.certainty >= 99).length;
    const collateralCount = (DATA.collateral_persons || []).length;

    const kpis = [
      { value: "250\u00a0ans", label: "1946 → vers\u00a01695", sub: "Doyen né vers 1725 · 7 générations" },
      { value: String(verifiedAncestors), label: "Ancêtres directs", sub: "Établis sur actes originaux" },
      { value: "3\u00a0lignées", label: "Berceaux familiaux", sub: "Val\u2011d’Oise & Aisne · Hainaut · Oran & Nièvre" },
      { value: String(collateralCount), label: "Oncles attestés", sub: (DATA.collateral_persons || []).map((c) => c.short_name).join(" · ") },
    ];

    const host = $("#registre-kpis");
    if (!host) return;
    host.innerHTML = "";
    for (const k of kpis) {
      const item = el("div", { class: "ledger-stat" });
      item.appendChild(el("div", { class: "ledger-stat-value" }, k.value));
      item.appendChild(el("div", { class: "ledger-stat-label" }, k.label));
      item.appendChild(el("div", { class: "ledger-stat-sub" }, k.sub));
      host.appendChild(item);
    }
  }

  function renderRegistreTable() {
    const tbody = $("#registre-tbody");
    if (!tbody) return;
    tbody.innerHTML = "";
    const qNorm = normalize(registreQuery.trim());

    const rows = allRegisterPeople.filter((p) => {
      if (registreCertFilter === "val-doise-aisne" && p.branch !== "val-doise-aisne") return false;
      if (registreCertFilter === "belgique-hainaut" && p.branch !== "belgique-hainaut") return false;
      if (registreCertFilter === "oran-tlemcen" && p.branch !== "oran-tlemcen") return false;
      if (registreCertFilter === "collateral" && Boolean(p.sosa)) return false;
      if (registreCertFilter === "verified" && p.certainty < 99) return false;
      if (registreCertFilter === "agatha" && p.branch !== "belgique-hainaut") return false;
      return matchesQuery(p, qNorm);
    });

    for (const p of rows) {
      const b = branchesById.get(p.branch);
      const tr = el("tr");

      const kinTd = el("td", { "data-label": "Lien" });
      kinTd.appendChild(el("div", {}, p.relation_short || p.relation_to_nicole));
      kinTd.appendChild(el("div", { class: "registre-sosa-sub" }, p.sosa ? `Sosa ${p.sosa}` : "Collatéral"));
      tr.appendChild(kinTd);

      const nameTh = el("th", { scope: "row", class: "registre-name-cell", "data-label": "Ancêtre" });
      const nameBtn = el("button", { type: "button", class: "registre-name-btn" }, p.full_name);
      nameBtn.addEventListener("click", () => openPersonDialog(p.id));
      nameTh.appendChild(nameBtn);
      tr.appendChild(nameTh);

      tr.appendChild(el("td", { "data-label": "Génération" }, `Gén.\u00a0${ROMAN_GEN[p.generation] || p.generation}`));

      const datesTd = el("td", { "data-label": "Dates et lieux" });
      datesTd.appendChild(el("div", {}, cleanDisplayText(p.dates_compact)));
      datesTd.appendChild(el("div", { class: "registre-place" }, cleanDisplayText(p.place_compact)));
      tr.appendChild(datesTd);

      const branchTd = el("td", { "data-label": "Terre" });
      const brSpan = el("span", { class: "registre-branch" });
      brSpan.appendChild(el("span", { class: "swatch", style: `background:${b.color};`, "aria-hidden": "true" }));
      brSpan.appendChild(el("span", {}, b.short_label.replace(" / ", " & ")));
      branchTd.appendChild(brSpan);
      tr.appendChild(branchTd);

      const cotesTd = el("td", { class: "registre-cotes", "data-label": "Cotes d’archives" });
      const archives = p.archives || [];
      archives.forEach((a, idx) => {
        if (idx > 0) cotesTd.appendChild(document.createTextNode(" · "));
        appendSafeArchiveText(cotesTd, a.reference || "");
        if (a.url) {
          cotesTd.appendChild(document.createTextNode(" "));
          cotesTd.appendChild(createArchiveLinkEl(a.url, a.url_label || "Voir l’acte", "registre-ext-link"));
        }
      });
      tr.appendChild(cotesTd);

      tbody.appendChild(tr);
    }

    if (rows.length === 0) {
      const tr = el("tr");
      tr.appendChild(el("td", { colspan: "6" }, "Aucune entrée ne correspond à ce filtre."));
      tbody.appendChild(tr);
    }
  }

  function renderResearchLeads() {
    const grid = $("#leads-grid");
    if (!grid) return;
    grid.innerHTML = "";
    for (const lead of DATA.meta.research_leads || []) {
      const b = branchesById.get(lead.branch);
      const card = el("article", {
        class: "lead-card",
        style: `--lead-accent:${b ? b.color : "var(--brass)"};`,
      });
      const head = el("div", { class: "lead-card-head" });
      head.appendChild(el("h4", {}, lead.region));
      head.appendChild(el("span", { class: "lead-status" }, cleanDisplayText(lead.status)));
      card.appendChild(head);
      const leadP = el("p");
      appendSafeArchiveText(leadP, cleanDisplayText(lead.summary));
      card.appendChild(leadP);
      if (lead.links && lead.links.length) {
        const linksRow = el("div", { class: "lead-links" });
        for (const lnk of lead.links) {
          linksRow.appendChild(createArchiveLinkEl(lnk.url, lnk.label, "act-ext-link"));
        }
        card.appendChild(linksRow);
      }
      grid.appendChild(card);
    }
  }

  function openRegistreModal() {
    const dlg = $("#registre-dialog");
    if (dlg && !dlg.open) dlg.showModal();
  }

  // ==================== POSTER 12 PLATES GALLERY MODAL ====================

  function renderPosterGallery() {
    const grid = $("#sheets-grid");
    if (!grid) return;
    grid.innerHTML = "";
    POSTER_SHEETS.forEach((sheet, idx) => {
      const card = el("button", {
        type: "button",
        class: "sheet-card",
        "data-sheet-id": sheet.id,
        "aria-label": `Inspecter ${sheet.code} — ${sheet.title}`,
      });
      const thumb = el("span", { class: "sheet-thumb" });
      thumb.appendChild(el("img", { src: sheet.src, alt: `${sheet.code} : ${sheet.title}`, loading: "lazy" }));
      card.appendChild(thumb);
      const meta = el("span", { class: "sheet-meta" });
      meta.appendChild(el("span", { class: "sheet-code" }, sheet.code));
      meta.appendChild(el("span", { class: "sheet-page" }, `Page ${sheet.page} / 13`));
      card.appendChild(meta);
      card.appendChild(el("span", { class: "sheet-desc" }, sheet.desc));
      card.addEventListener("click", () => openLightbox(idx + 1));
      grid.appendChild(card);
    });
  }

  // ==================== PERSON ARCHIVE DOSSIER DRAWER ====================

  function openPersonDialog(personId) {
    const p = personsById.get(personId);
    if (!p) return;
    const b = branchesById.get(p.branch);
    const dialog = $("#person-dialog");

    $("#dialog-accent-bar").style.background = b.color;
    const portraitSlot = $("#dialog-portrait-slot");
    if (portraitSlot) {
      portraitSlot.innerHTML = "";
      if (p.id === "nicole-moreau") {
        const pBtn = el("button", {
          type: "button",
          class: "dialog-portrait-btn",
          "aria-label": "Agrandir le portrait de Nicole Moreau",
        });
        pBtn.appendChild(buildNicolePortraitPicture({ className: "dialog-portrait-img" }));
        pBtn.addEventListener("click", () =>
          openSingleLightbox({
            kicker: "Portrait · 80ᵉ anniversaire",
            title: "Nicole Moreau",
            src: NICOLE_PORTRAIT.jpg,
            caption: "Nicole Moreau — Née le 31 décembre 1946 à Villers-Cotterêts (Aisne).",
          })
        );
        portraitSlot.appendChild(pBtn);
        portraitSlot.hidden = false;
      } else {
        portraitSlot.hidden = true;
      }
    }

    const metaHost = $("#dialog-folio-meta");
    metaHost.innerHTML = "";
    const metaTextWrap = el("span", { class: "dialog-folio-meta-main" });
    metaTextWrap.appendChild(el("span", { style: `color:${b.color};` }, p.relation_to_nicole || p.relation_short || ""));
    if (p.years_before_nicole && p.generation > 1) {
      metaTextWrap.appendChild(el("span", { class: "dialog-meta-dot", "aria-hidden": "true" }, "·"));
      metaTextWrap.appendChild(el("span", {}, cleanDisplayText(p.years_before_nicole)));
    }
    metaHost.appendChild(metaTextWrap);
    if (p.sosa) {
      metaHost.appendChild(createTermTipButton(`Sosa\u00a0${p.sosa}`, "sosa", "dialog-sosa-pill"));
    } else {
      metaHost.appendChild(el("span", { class: "dialog-sosa-pill" }, "Collatéral"));
    }

    $("#dialog-person-name").textContent = p.full_name;
    const altEl = $("#dialog-alt-spelling");
    if (p.alt_spelling) {
      altEl.textContent = p.alt_spelling;
      altEl.hidden = false;
    } else {
      altEl.hidden = true;
    }

    const body = $("#dialog-body");
    body.innerHTML = "";
    const seenDossierTerms = new Set();

    const banner = el("div", { class: "cert-banner" });
    const stamp = el("span", { class: "cert-banner-stamp" });
    stamp.appendChild(el("span", { class: "cert-banner-seal", "aria-hidden": "true" }, "◆"));
    stamp.appendChild(document.createTextNode("Acte original consulté"));
    banner.appendChild(stamp);
    banner.appendChild(el("span", { class: "cert-banner-side" }, cleanDisplayText(p.lineage_side || b.short_label)));
    body.appendChild(banner);

    const dl = el("dl", { class: "facts-grid" });
    const factEntries = [];
    const addFact = (label, value, full = false, annotate = false) => {
      if (!value) return;
      factEntries.push({ label, value: cleanDisplayText(value), full, annotate });
    };

    const birthMain = [p.birth_date, p.birth_place].filter(Boolean).join(" — ");
    const birthText =
      p.birth_detail && !p.birth_detail.includes(p.birth_date || "___")
        ? `${p.birth_date ? p.birth_date + " · " : ""}${p.birth_detail}`
        : p.birth_detail || birthMain;
    addFact("Naissance", birthText, false, true);

    if (p.death_date || p.death_place) {
      const deathMain = [p.death_date, p.death_place].filter(Boolean).join(" — ");
      const deathText =
        p.death_detail && !p.death_detail.includes(p.death_date || "___")
          ? `${p.death_date ? p.death_date + " · " : ""}${p.death_detail}`
          : p.death_detail || deathMain;
      addFact("Décès", deathText, false, true);
    }
    if (p.occupation) addFact("Métier", p.occupation, false, true);
    // Privacy care on public site: omit Nicole's current living address while keeping 1946 birth record
    if (p.residence && p.id !== "nicole-moreau") addFact("Domicile", p.residence, false, true);
    // If an odd number of 2-column facts exists, span the last one across both columns (zero empty right hole!)
    if (factEntries.length % 2 === 1) factEntries[factEntries.length - 1].full = true;
    for (const fe of factEntries) {
      const box = el("div", { class: `fact-item${fe.full ? " is-full" : ""}` });
      box.appendChild(el("dt", {}, fe.label));
      const dd = el("dd");
      if (fe.annotate) {
        appendGlossaryText(dd, fe.value, seenDossierTerms);
      } else {
        dd.textContent = fe.value;
      }
      box.appendChild(dd);
      dl.appendChild(box);
    }
    if (p.marriages && p.marriages.length && p.id !== "nicole-moreau") {
      const box = el("div", { class: "fact-item is-full" });
      box.appendChild(el("dt", {}, p.marriages.length > 1 ? "Unions" : "Union"));
      const dd = el("dd");
      if (p.marriages.length === 1) {
        appendGlossaryText(dd, cleanDisplayText(p.marriages[0]), seenDossierTerms);
      } else {
        const ul = el("ul");
        for (const m of p.marriages) {
          const li = el("li");
          appendGlossaryText(li, cleanDisplayText(m), seenDossierTerms);
          ul.appendChild(li);
        }
        dd.appendChild(ul);
      }
      box.appendChild(dd);
      dl.appendChild(box);
    }
    body.appendChild(dl);

    if (p.editorial_callout) {
      const coEl = buildEditorialCalloutEl(p.editorial_callout);
      if (coEl) body.appendChild(coEl);
    }

    if (p.notes) {
      const sec = el("section", { class: "fiche-section" });
      sec.appendChild(el("h2", {}, "Notice biographique"));
      const notesP = el("p", { class: "fiche-notes" });
      appendGlossaryText(notesP, cleanDisplayText(p.notes), seenDossierTerms);
      sec.appendChild(notesP);
      body.appendChild(sec);
    }

    const relChips = [];
    const fmtRel = (prefix, rel) => {
      const r = rel.relation_short || "";
      if (r && r.toLowerCase().includes(prefix.toLowerCase())) return `${r} · ${rel.short_name}`;
      return `${prefix} · ${rel.short_name}`;
    };
    if (p.father_id && personsById.has(p.father_id)) relChips.push({ label: fmtRel("Père", personsById.get(p.father_id)), id: p.father_id });
    if (p.mother_id && personsById.has(p.mother_id)) relChips.push({ label: fmtRel("Mère", personsById.get(p.mother_id)), id: p.mother_id });
    for (const sid of p.spouse_ids || []) {
      if (personsById.has(sid)) relChips.push({ label: `Conjoint(e) · ${personsById.get(sid).short_name}`, id: sid });
    }
    for (const ch of childrenByParent.get(p.id) || []) {
      relChips.push({ label: `Enfant · ${ch.short_name}`, id: ch.id });
    }
    if (relChips.length) {
      const sec = el("section", { class: "fiche-section" });
      sec.appendChild(el("h2", {}, "Liens directs dans la famille"));
      const row = el("div", { class: "relatives-row" });
      for (const r of relChips) {
        const btn = el("button", { type: "button", class: "person-chip" }, r.label);
        btn.addEventListener("click", () => openPersonDialog(r.id));
        row.appendChild(btn);
      }
      sec.appendChild(row);
      body.appendChild(sec);
    }

    if (p.siblings && p.siblings.length) {
      const sec = el("section", { class: "fiche-section" });
      sec.appendChild(el("h2", {}, "Fratrie attestée"));
      const ul = el("ul", { class: "archive-list" });
      for (const sib of p.siblings) {
        const li = el("li", { class: "archive-entry" });
        li.appendChild(el("strong", {}, sib.name));
        li.appendChild(el("span", {}, cleanDisplayText(sib.detail)));
        if (sib.person_id && personsById.has(sib.person_id)) {
          const btn = el("button", { type: "button", class: "person-chip", style: "margin-top:0.35rem;align-self:flex-start;" }, "Ouvrir le dossier");
          btn.addEventListener("click", () => openPersonDialog(sib.person_id));
          li.appendChild(btn);
        }
        ul.appendChild(li);
      }
      sec.appendChild(ul);
      body.appendChild(sec);
    }

    if (p.story_ids && p.story_ids.length) {
      const sec = el("section", { class: "fiche-section" });
      sec.appendChild(el("h2", {}, "Histoires associées"));
      const row = el("div", { class: "relatives-row" });
      for (const sid of p.story_ids) {
        const idx = DATA.stories.findIndex((st) => st.id === sid);
        if (idx === -1) continue;
        const btn = el("button", { type: "button", class: "person-chip" }, `Lire : ${cleanDisplayText(DATA.stories[idx].title)}`);
        btn.addEventListener("click", () => {
          dialog.close();
          openStoryReader(idx);
        });
        row.appendChild(btn);
      }
      sec.appendChild(row);
      body.appendChild(sec);
    }

    const archSec = el("section", { class: "fiche-section" });
    archSec.appendChild(el("h2", {}, "Actes originaux et transcriptions"));
    const cardsHost = el("div", { class: "act-cards" });

    for (const a of p.archives || []) {
      const hasScan = a.scan_status === "available" && Boolean(a.scan_file);
      const card = el("article", { class: `act-card${hasScan ? " has-scan" : " is-index-only"}` });

      const mediaCol = el("div", { class: "act-media-col" });
      if (hasScan) {
        const scanBtn = el("button", {
          type: "button",
          class: "act-scan-btn",
          "aria-label": `Agrandir et zoomer : ${a.type} — ${p.full_name}`,
        });
        scanBtn.appendChild(
          el("img", {
            src: a.scan_file,
            alt: a.scan_caption || `${a.type} — ${p.full_name}`,
            class: "act-scan-img",
            loading: "eager",
          })
        );
        const zoomBadge = el("span", { class: "act-scan-zoom-badge", "aria-hidden": "true" });
        zoomBadge.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>';
        scanBtn.appendChild(zoomBadge);
        scanBtn.addEventListener("click", () =>
          openSingleLightbox({
            kicker: `${p.full_name} · ${a.type}`,
            title: a.reference,
            src: a.scan_file,
            caption: a.scan_caption || a.reference,
          })
        );
        mediaCol.appendChild(scanBtn);
      } else {
        const statusBox = el("div", { class: "act-no-scan" });
        statusBox.appendChild(
          el("strong", {}, a.scan_status === "verified_online" ? "Acte lu sur le portail d’archives" : "Source officielle vérifiée")
        );
        statusBox.appendChild(el("span", {}, "Cote exacte et transcription consignées ci-contre."));
        mediaCol.appendChild(statusBox);
      }
      card.appendChild(mediaCol);

      const textCol = el("div", { class: "act-text-col" });
      const head = el("div", { class: "act-text-head" });
      head.appendChild(el("strong", { class: "act-type" }, a.type));
      const refLine = el("div", { class: "act-ref-line" });
      const refSpan = el("span", { class: "act-ref" });
      appendSafeArchiveText(refSpan, a.reference || "", seenDossierTerms);
      refLine.appendChild(refSpan);
      if (a.url) {
        refLine.appendChild(createArchiveLinkEl(a.url, a.url_label || "Consulter l’acte", "act-ext-link"));
      }
      head.appendChild(refLine);
      textCol.appendChild(head);

      const transWrap = el("div", { class: "act-transcription" });
      transWrap.appendChild(el("span", { class: "act-transcription-label" }, "Transcription et éléments vérifiés"));
      const transText = a.transcription || `Cote d’archive consignée : ${a.reference}.`;
      for (const para of transText.split("\n").filter(Boolean)) {
        const pEl = el("p");
        appendSafeArchiveText(pEl, cleanDisplayText(para), seenDossierTerms);
        transWrap.appendChild(pEl);
      }
      textCol.appendChild(transWrap);
      card.appendChild(textCol);

      cardsHost.appendChild(card);
    }

    archSec.appendChild(cardsHost);
    body.appendChild(archSec);

    if (!dialog.open) dialog.showModal();
    body.scrollTop = 0;
  }

  // ==================== LIGHTBOX ====================

  function renderLightboxItem() {
    const item = lightboxMode === "single" ? singleLightboxItem : LIGHTBOX_ITEMS[lightboxIndex];
    if (!item) return;
    $("#lightbox-kicker").textContent = item.kicker;
    $("#lightbox-title").textContent = item.title;
    const img = $("#lightbox-img");
    img.src = item.src;
    img.alt = item.title;
    $("#lightbox-caption").textContent = item.caption;

    const isSingle = lightboxMode === "single";
    $("#btn-lb-prev").hidden = isSingle;
    $("#btn-lb-next").hidden = isSingle;
    if (!isSingle) {
      $("#btn-lb-prev").disabled = lightboxIndex <= 0;
      $("#btn-lb-next").disabled = lightboxIndex >= LIGHTBOX_ITEMS.length - 1;
    }

    const vp = $("#lightbox-viewport");
    vp.classList.remove("is-zoomed");
    $("#btn-lb-zoom").setAttribute("aria-pressed", "false");
    $("#btn-lb-zoom").textContent = "Zoom 200 %";
    vp.scrollTo(0, 0);
  }

  function openLightbox(index) {
    lightboxMode = "poster";
    singleLightboxItem = null;
    lightboxIndex = Math.max(0, Math.min(LIGHTBOX_ITEMS.length - 1, index));
    renderLightboxItem();
    const dlg = $("#lightbox-dialog");
    if (dlg && !dlg.open) dlg.showModal();
  }

  function openSingleLightbox(item) {
    lightboxMode = "single";
    singleLightboxItem = item;
    renderLightboxItem();
    const dlg = $("#lightbox-dialog");
    if (dlg && !dlg.open) dlg.showModal();
  }

  // ==================== NAVIGATION, SCROLLSPY & CARTE LIFECYCLE ====================

  function ensureCarteInitialized() {
    if (carteInitialized || !window.NOUS_CARTE) return Promise.resolve();
    if (!carteInitPromise) {
      carteInitPromise = Promise.resolve(
        window.NOUS_CARTE.init({
          data: DATA,
          personsById,
          openPersonDialog,
        })
      ).then(() => {
        carteInitialized = true;
      });
    }
    return carteInitPromise;
  }

  const supportsScrollTargetGroup =
    typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("scroll-target-group: auto");

  function setActiveNavLink(sectionId) {
    for (const link of $$(".nav-link")) {
      const isCurrent = Boolean(sectionId) && link.dataset.section === sectionId;
      link.classList.toggle("target-current", isCurrent);
      link.setAttribute("aria-current", isCurrent ? "true" : "false");
    }
    for (const item of $$(".drawer-nav-item")) {
      item.classList.toggle("is-active", Boolean(sectionId) && item.dataset.drawerSection === sectionId);
    }
  }

  function scrollToSection(key, opts = {}) {
    if (key === "registre") {
      openRegistreModal();
      return;
    }
    const sectionId = VUE_TO_SECTION[key] || key;
    const target = document.getElementById(sectionId);
    if (!target) return;

    if (sectionId !== "film") {
      const video = $("#film-player");
      if (video && !video.paused) video.pause();
    }

    setActiveNavLink(sectionId);
    target.scrollIntoView({ behavior: opts.scrollInstant ? "instant" : "smooth", block: "start" });

    if (sectionId === "arbre") {
      requestAnimationFrame(() => {
        if (treeMode === "step") drawStepConnectors();
        else focusOverviewOnNicole();
      });
    }
    if (sectionId === "carte" && window.NOUS_CARTE) {
      ensureCarteInitialized().then(() => {
        window.NOUS_CARTE.onShow(opts.act, Boolean(opts.finale), opts);
      });
    }
  }

  function detectVisibleSectionId() {
    const ids = ["film", "carte", "histoires", "arbre", "imprimer", "finale"];
    let bestId = "film";
    let bestScore = -Infinity;
    const anchorY = Math.min(220, window.innerHeight * 0.34);
    for (const id of ids) {
      const sec = document.getElementById(id);
      if (!sec) continue;
      const r = sec.getBoundingClientRect();
      const visibleH = Math.max(0, Math.min(window.innerHeight, r.bottom) - Math.max(0, r.top));
      if (visibleH <= 0) continue;
      const score = (r.top <= anchorY && r.bottom >= anchorY ? 10000 : 0) + visibleH - Math.abs(r.top - anchorY) * 0.35;
      if (score > bestScore) {
        bestScore = score;
        bestId = id;
      }
    }
    return bestId === "finale" ? "" : bestId;
  }

  function syncActiveSectionFromScroll() {
    setActiveNavLink(detectVisibleSectionId());
  }

  function setupScrollspyAndCarteLifecycle() {
    const sections = ["film", "carte", "histoires", "arbre", "imprimer"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    // Always keep mobile drawer & aria-current synced with actual viewport position (even when #site-nav is display:none on mobile!)
    let spyRaf = null;
    const scheduleSync = () => {
      if (spyRaf !== null) return;
      spyRaf = requestAnimationFrame(() => {
        spyRaf = null;
        syncActiveSectionFromScroll();
      });
    };
    window.addEventListener("scroll", scheduleSync, { passive: true });
    if (typeof IntersectionObserver !== "undefined" && sections.length) {
      const spy = new IntersectionObserver(scheduleSync, { threshold: [0, 0.15, 0.45, 0.75] });
      for (const sec of sections) spy.observe(sec);
    }
    syncActiveSectionFromScroll();

    // Observe #carte-viewport directly:
    // Keep cold initial load at y=0 completely network-silent (offline heritage SVG preview),
    // and initialize MapLibre 2.5D real tiles as soon as #carte-viewport is substantially in view (>= 40%)
    // or upon user interaction with the map section.
    const carteVp = document.getElementById("carte-viewport");
    if (carteVp && typeof IntersectionObserver !== "undefined") {
      ensureCarteInitialized().then(() => {
        if (window.NOUS_CARTE) window.NOUS_CARTE.prepareStaticPreview();
      });

      let carteInView = false;
      const activateCarteIfReady = () => {
        if (!carteInView) return;
        ensureCarteInitialized().then(() => {
          if (window.NOUS_CARTE) window.NOUS_CARTE.onEnterViewport();
        });
      };

      const playObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
              carteInView = true;
              if (window.scrollY > 16) activateCarteIfReady();
            } else if (!entry.isIntersecting || entry.intersectionRatio < 0.06) {
              carteInView = false;
              if (carteInitialized && window.NOUS_CARTE) {
                window.NOUS_CARTE.onLeaveViewport();
              }
            }
          }
        },
        { threshold: [0, 0.06, 0.35, 0.7] }
      );
      playObserver.observe(carteVp);

      window.addEventListener(
        "scroll",
        () => {
          if (carteInView && window.scrollY > 16) activateCarteIfReady();
        },
        { passive: true }
      );
      carteVp.addEventListener("pointerdown", () => {
        carteInView = true;
        activateCarteIfReady();
      }, { once: true });
    }
  }

  // ==================== PAN & ZOOM + DIALOG FALLBACKS ====================

  function setupPanAndZoom() {
    const stage = $("#tree-stage");
    if (!stage) return;
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let origTx = 0;
    let origTy = 0;

    stage.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      dragging = true;
      moved = false;
      stageDraggedRecently = false;
      startX = e.clientX;
      startY = e.clientY;
      origTx = tx;
      origTy = ty;
    });

    stage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 6) {
        moved = true;
        stage.classList.add("is-dragging");
        try {
          stage.setPointerCapture(e.pointerId);
        } catch (_err) {
          // ignore if pointer already released
        }
      }
      if (!moved) return;
      tx = origTx + dx;
      ty = origTy + dy;
      applyTransform();
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove("is-dragging");
      if (moved) {
        stageDraggedRecently = true;
        setTimeout(() => {
          stageDraggedRecently = false;
        }, 120);
      }
    };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    stage.addEventListener(
      "wheel",
      (e) => {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        zoomAroundCenter(e.deltaY < 0 ? 1.12 : 1 / 1.12);
      },
      { passive: false }
    );

    $("#btn-zoom-in")?.addEventListener("click", () => zoomAroundCenter(1.25));
    $("#btn-zoom-out")?.addEventListener("click", () => zoomAroundCenter(1 / 1.25));
    $("#btn-zoom-fit")?.addEventListener("click", () => {
      activeBranch = "all";
      applyOverviewBranchFilter(false);
      fitToOverview();
    });
    $("#btn-zoom-nicole")?.addEventListener("click", () => {
      selectOverviewPerson("nicole-moreau");
      focusOverviewOnNicole();
    });
  }

  function setupDialogFallbacks() {
    if ("closedBy" in HTMLDialogElement.prototype) return;
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = outside(e, dialog);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && outside(e, dialog)) dialog.close();
      });
    }
  }

  // ==================== INIT ====================

  async function init() {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const data = await loadData();
    indexData(data);

    renderFilmView();
    renderStories();
    renderOverviewCanvas();
    renderStepTree();
    renderRegistreKpis();
    renderRegistreTable();
    renderResearchLeads();
    renderPosterGallery();

    // Header & Mobile Navigation Drawer
    const navDrawer = $("#nav-drawer");
    const menuBtn = $("#btn-nav-drawer");
    menuBtn?.addEventListener("click", () => {
      syncActiveSectionFromScroll();
      if (navDrawer && !navDrawer.open) {
        navDrawer.showModal();
        menuBtn.setAttribute("aria-expanded", "true");
      }
    });
    navDrawer?.addEventListener("close", () => {
      menuBtn?.setAttribute("aria-expanded", "false");
    });
    for (const a of $$("[data-drawer-section]")) {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        navDrawer?.close();
        scrollToSection(a.dataset.drawerSection);
      });
    }
    $("#btn-drawer-explorer")?.addEventListener("click", () => {
      navDrawer?.close();
      setTreeMode("step");
      scrollToSection("arbre");
    });
    $("#btn-drawer-registre")?.addEventListener("click", () => {
      navDrawer?.close();
      openRegistreModal();
    });

    $("#brand-home-link")?.addEventListener("click", (e) => {
      e.preventDefault();
      scrollToSection("film");
    });

    for (const link of $$(".nav-link")) {
      link.addEventListener("click", (e) => {
        const sec = link.dataset.section;
        if (!sec) return;
        e.preventDefault();
        scrollToSection(sec);
      });
    }

    // Hero portrait & chapters modal
    $("#btn-hero-portrait")?.addEventListener("click", () => openPersonDialog("nicole-moreau"));
    $("#btn-open-chapters")?.addEventListener("click", () => {
      const dlg = $("#chapters-dialog");
      if (dlg && !dlg.open) dlg.showModal();
    });

    // Carte details modal
    $("#btn-carte-details")?.addEventListener("click", () => {
      ensureCarteInitialized().then(() => {
        const dlg = $("#carte-details-dialog");
        if (dlg && !dlg.open) dlg.showModal();
      });
    });

    // Story reader prev/next
    $("#btn-reader-prev")?.addEventListener("click", () => {
      if (activeStoryIndex > 0) openStoryReader(activeStoryIndex - 1);
    });
    $("#btn-reader-next")?.addEventListener("click", () => {
      if (activeStoryIndex < DATA.stories.length - 1) openStoryReader(activeStoryIndex + 1);
    });

    // Chapter IV — Unified Tree Controls (Pas à pas | Vue d'ensemble | Search | Lineages)
    const viewTabs = $$(".tree-view-tab[data-tree-mode]");
    viewTabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => setTreeMode(tab.dataset.treeMode));
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const nextIdx = (idx + (e.key === "ArrowRight" ? 1 : viewTabs.length - 1)) % viewTabs.length;
        viewTabs[nextIdx].focus();
        setTreeMode(viewTabs[nextIdx].dataset.treeMode);
      });
    });

    $("#btn-step-back-one")?.addEventListener("click", () => {
      const targetId = $("#btn-step-back-one")?.dataset.backTarget;
      if (targetId) setStepFocus(targetId);
    });
    $("#btn-step-reset-nicole")?.addEventListener("click", () => {
      activeBranch = "all";
      setStepFocus("nicole-moreau");
    });

    const mobileToolsBtn = $("#btn-tree-mobile-tools");
    const treeToolbarEl = $("#tree-toolbar");
    mobileToolsBtn?.addEventListener("click", () => {
      const open = treeToolbarEl?.classList.toggle("is-tools-open");
      mobileToolsBtn.setAttribute("aria-expanded", String(Boolean(open)));
    });

    $("#term-tip-close")?.addEventListener("click", () => closeTermTip());
    $("#term-tip-popover")?.addEventListener("toggle", (e) => {
      if (e.newState === "closed" && activeTermTrigger) {
        activeTermTrigger.setAttribute("aria-expanded", "false");
        activeTermTrigger = null;
      }
    });
    document.addEventListener("pointerdown", (e) => {
      const pop = $("#term-tip-popover");
      if (!pop || !activeTermTrigger) return;
      if (pop.contains(e.target) || activeTermTrigger.contains(e.target)) return;
      if (pop.classList.contains("is-open-fallback")) closeTermTip();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && activeTermTrigger) closeTermTip();
    });

    for (const pill of $$("#tree-shell .tree-branch-filters .filter-pill")) {
      pill.addEventListener("click", () => {
        const br = pill.dataset.branch || "all";
        activeBranch = br;
        if (treeMode === "step") {
          const targetId = LINEAGE_ENTRY_POINTS[br] || "nicole-moreau";
          setStepFocus(targetId);
        } else {
          applyOverviewBranchFilter(true);
        }
      });
    }

    const searchInput = $("#tree-search");
    const searchWrap = $("#tree-search-wrap");
    searchInput?.addEventListener("input", (e) => {
      treeQuery = e.target.value;
      renderSearchResults();
    });
    searchInput?.addEventListener("focus", () => {
      if (treeQuery.trim()) renderSearchResults();
    });
    searchInput?.addEventListener("keydown", (e) => {
      const box = $("#tree-search-results");
      if (!box || box.hidden) return;
      const items = Array.from(box.querySelectorAll(".tree-search-item"));
      if (e.key === "Escape") {
        closeSearchDropdown();
        return;
      }
      if (!items.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        searchHighlightIndex = (searchHighlightIndex + 1) % items.length;
        items.forEach((it, i) => it.setAttribute("aria-selected", String(i === searchHighlightIndex)));
        items[searchHighlightIndex].scrollIntoView({ block: "nearest" });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        searchHighlightIndex = searchHighlightIndex <= 0 ? items.length - 1 : searchHighlightIndex - 1;
        items.forEach((it, i) => it.setAttribute("aria-selected", String(i === searchHighlightIndex)));
        items[searchHighlightIndex].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") {
        e.preventDefault();
        const pick = items[searchHighlightIndex >= 0 ? searchHighlightIndex : 0];
        pick?.click();
      }
    });
    document.addEventListener("pointerdown", (e) => {
      if (searchWrap && !searchWrap.contains(e.target)) closeSearchDropdown();
    });

    $("#btn-overview-explore")?.addEventListener("click", () => {
      setStepFocus(overviewSelectedId || "nicole-moreau", { switchToStep: true });
    });
    $("#btn-overview-dossier")?.addEventListener("click", () => {
      openPersonDialog(overviewSelectedId || "nicole-moreau");
    });

    $("#btn-tree-fullscreen")?.addEventListener("click", () => setTreeFullscreen(!isTreeFullscreen));
    $("#btn-tree-exit-fs")?.addEventListener("click", () => setTreeFullscreen(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isTreeFullscreen && !document.querySelector("dialog[open]")) {
        setTreeFullscreen(false);
      }
    });

    // Registre triggers & filters
    $("#btn-open-registre")?.addEventListener("click", openRegistreModal);
    $("#btn-footer-registre")?.addEventListener("click", openRegistreModal);
    $("#registre-search")?.addEventListener("input", (e) => {
      registreQuery = e.target.value;
      renderRegistreTable();
    });
    for (const pill of $$("#registre-dialog .filter-pill")) {
      pill.addEventListener("click", () => {
        registreCertFilter = pill.dataset.certFilter;
        for (const p of $$("#registre-dialog .filter-pill")) {
          p.classList.toggle("is-active", p.dataset.certFilter === registreCertFilter);
        }
        renderRegistreTable();
      });
    }

    // Poster showcase & 12 plates gallery modal + Lightbox
    $("#btn-master-image")?.addEventListener("click", () => openLightbox(0));
    $("#btn-open-sheets")?.addEventListener("click", () => {
      const dlg = $("#sheets-dialog");
      if (dlg && !dlg.open) dlg.showModal();
    });
    $("#btn-lb-prev")?.addEventListener("click", () => {
      if (lightboxIndex > 0) {
        lightboxIndex -= 1;
        renderLightboxItem();
      }
    });
    $("#btn-lb-next")?.addEventListener("click", () => {
      if (lightboxIndex < LIGHTBOX_ITEMS.length - 1) {
        lightboxIndex += 1;
        renderLightboxItem();
      }
    });
    $("#btn-lb-zoom")?.addEventListener("click", () => {
      const vp = $("#lightbox-viewport");
      const zoomed = vp.classList.toggle("is-zoomed");
      $("#btn-lb-zoom").setAttribute("aria-pressed", String(zoomed));
      $("#btn-lb-zoom").textContent = zoomed ? "Ajuster" : "Zoom 200 %";
    });
    $("#lightbox-dialog")?.addEventListener("keydown", (e) => {
      if (lightboxMode !== "poster") return;
      if (e.key === "ArrowLeft" && lightboxIndex > 0) {
        lightboxIndex -= 1;
        renderLightboxItem();
      } else if (e.key === "ArrowRight" && lightboxIndex < LIGHTBOX_ITEMS.length - 1) {
        lightboxIndex += 1;
        renderLightboxItem();
      }
    });

    setupPanAndZoom();
    setupDialogFallbacks();
    setupScrollspyAndCarteLifecycle();

    if (typeof ResizeObserver !== "undefined") {
      const stepStageEl = $("#step-stage");
      if (stepStageEl) {
        stepResizeObserver = new ResizeObserver(() => {
          const nextLayout = getStepLayoutMode();
          if (nextLayout !== lastStepLayoutMode) {
            renderStepTree();
          } else {
            drawStepConnectors();
          }
        });
        stepResizeObserver.observe(stepStageEl);
      }
    }
    window.addEventListener("resize", () => {
      if (treeMode === "step") {
        const nextLayout = getStepLayoutMode();
        if (nextLayout !== lastStepLayoutMode) renderStepTree();
        else drawStepConnectors();
      } else {
        focusOverviewOnNicole();
      }
    });

    // Deep-link compatibility (?vue=..., ?ancetre=..., ?planche=..., ?acte=...)
    const params = new URLSearchParams(window.location.search);
    const vueParam = params.get("vue");
    const ancetreParam = params.get("ancetre");
    const plancheParam = params.get("planche");
    const acteParam = params.get("acte");
    const finaleParam = params.get("finale") === "1";

    if (vueParam) {
      if (vueParam === "registre") {
        openRegistreModal();
      } else {
        scrollToSection(vueParam, {
          scrollInstant: true,
          act: acteParam ? Number(acteParam) : undefined,
          finale: finaleParam,
          explicitAct: Boolean(acteParam),
        });
      }
    } else if (acteParam) {
      scrollToSection("carte", {
        scrollInstant: true,
        act: Number(acteParam),
        finale: finaleParam,
        explicitAct: true,
      });
    } else if (!window.location.hash) {
      window.scrollTo(0, 0);
    }

    if (ancetreParam && personsById.has(ancetreParam)) {
      openPersonDialog(ancetreParam);
    }
    if (plancheParam) {
      const idx = LIGHTBOX_ITEMS.findIndex((it) => it.id === plancheParam);
      if (idx >= 0) openLightbox(idx);
    }

    // Public inspection hook for verification scripts
    window.NOUS_APP = {
      openStoryReader,
      openRegistreModal,
      openPersonDialog,
      openLightbox,
      scrollToSection,
      setTreeMode,
      setStepFocus,
      getTreeState: () => ({
        mode: treeMode,
        focusId: stepFocusId,
        overviewSelectedId,
        overviewLayout,
      }),
    };
  }

  document.addEventListener("DOMContentLoaded", () => {
    init().catch((err) => {
      console.error("Erreur d’initialisation :", err);
    });
  });
})();
