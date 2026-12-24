/* Atlas Généalogique Progressif — « La Carte des origines » (G1 -> G5–G7)
 * MapLibre GL JS vector+relief cartography (local vendor/maplibre-gl.js, free keyless OpenFreeMap + Esri Shaded Relief)
 * with seamless offline Natural Earth SVG vector fallback (data/carte-geo.js).
 * 5 continuous zoom-out steps starting from Nicole Moreau at Villers-Cotterêts (1946),
 * branching Father (blue) / Mother (carmine red) generation by generation back to c. 1695.
 * Single source of truth: data/arbre-nicole.json — zero invented facts, zero blinking, fixed stable city labels.
 */

(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const EARTH_RADIUS_KM = 6371.0;

  // Universal color code: Gold = Nicole (1946), Blue = Father / paternal branch, Red = Mother / maternal branch
  const ROLE_COLORS = {
    nicole: {
      color: "#b88424",
      fill: "#d89f2c",
      glow: "#e5bc5b",
      stroke: "#5a3f12",
      tint: "#fdf6e3",
      border: "#cfa450",
    },
    father: {
      color: "#1e4f8a",
      fill: "#1e4f8a",
      glow: "#4d84c7",
      stroke: "#13355e",
      tint: "#edf3fa",
      border: "#7da4d1",
    },
    mother: {
      color: "#a82832",
      fill: "#a82832",
      glow: "#d85560",
      stroke: "#6d171f",
      tint: "#fbeff0",
      border: "#d68c92",
    },
    both: {
      color: "#7b5a28",
      fill: "#7b5a28",
      glow: "#c99f54",
      stroke: "#4f3816",
      tint: "#faf5e8",
      border: "#bfa370",
    },
  };

  // Verified ancestral places with fixed deterministic label anchor directions (zero jumping or flipping)
  const PLACES = [
    {
      id: "villers-cotterets",
      name: "Villers-Cotterêts",
      shortName: "Villers-Cotterêts",
      region: "Aisne (02) · Point de départ",
      lon: 3.0906,
      lat: 49.2533,
      role: "nicole",
      cluster: "valois",
      anchorDir: "e",
      isNicole: true,
      summary:
        "Point de départ de la carte : tu y nais le 31 décembre 1946 à 12 h 45, 32 rue du 18 Juillet, fille de Jean André Louis Moreau et de Louise Serfati.",
      personIds: ["nicole-moreau", "jean-andre-louis-moreau", "louise-serfati"],
    },
    {
      id: "silly-la-poterie",
      name: "Silly-la-Poterie",
      shortName: "Silly-la-Poterie",
      region: "Aisne (02) · Valois",
      lon: 3.1497,
      lat: 49.1964,
      role: "father",
      cluster: "valois",
      anchorDir: "se",
      summary:
        "Commune de l’Aisne où naît ton père Jean André Louis Moreau le 26 août 1913, fils de Louis Désiré Moreau et d’Hortense Delabre.",
      personIds: [
        "jean-andre-louis-moreau",
        "louis-desire-moreau",
        "hortense-delabre",
        "sergent-louis-moreau",
      ],
    },
    {
      id: "varennes-les-nevers",
      name: "Varennes-lès-Nevers",
      shortName: "Varennes-lès-Nevers",
      region: "Nièvre (58) · Cité ouvrière (aujourd’hui Varennes-Vauzelles)",
      lon: 3.1478,
      lat: 47.0128,
      role: "mother",
      cluster: null,
      anchorDir: "e",
      summary:
        "Cité ouvrière (Nièvre) où naît ta mère Louise Serfati le 10 avril 1925 (1 avenue des Pruniers), deux ans après ton oncle Léon Serfati (1923), enfants d’Élie Serfati et de Djohar Bentata venus d’Oran.",
      personIds: ["louise-serfati", "leon-serfati", "elie-serfati", "djohar-bentata"],
    },
    {
      id: "eragny",
      name: "Éragny-sur-Oise",
      shortName: "Éragny-sur-Oise",
      region: "Val-d’Oise (95) · Boucle de l’Oise",
      lon: 2.0914,
      lat: 49.0178,
      role: "father",
      cluster: "vdo",
      anchorDir: "w",
      summary:
        "Ville natale de ton grand-père paternel Louis Désiré Moreau (1862) et de tes arrière-grands-parents Louis Moreau (1835) et Marie Zoé Trou (1838, Neuville). Berceau des vignerons Moreau, Valleran, Trou, Davion, Mathière et Maillot dès le XVIIIᵉ siècle.",
      personIds: [
        "louis-desire-moreau",
        "louis-moreau-1835",
        "marie-zoe-trou",
        "antoine-hubert-moreau",
        "marie-therese-pincebourde",
        "jean-francois-trou-1797",
        "louis-moreau-1781",
        "honorine-valleran",
        "jean-francois-trou-1769",
        "marie-marguerite-davion",
        "christophe-moreau",
        "germain-valleran",
        "marie-jeanne-leroux",
        "pierre-trou",
        "genevieve-mathiere",
        "philippe-davion",
        "marie-marguerite-genevieve-maillot",
      ],
    },
    {
      id: "ellezelles",
      name: "Ellezelles",
      shortName: "Ellezelles",
      region: "Hainaut, Belgique · Pays des Collines",
      lon: 3.6819,
      lat: 50.7347,
      role: "mother",
      cluster: "hainaut",
      anchorDir: "nw",
      summary:
        "Village belge du Hainaut où naissent ta grand-mère paternelle Hortense Delabre (1871) et tes arrière-grands-parents Vénérand Delabre (1821) et Adèle Hardy (1834). Les actes originaux AGATHA y attestent les familles Delabre, Cornil (dès vers 1695), Lagneau, Carlier, Hardy et Taverne.",
      personIds: [
        "hortense-delabre",
        "venerand-delabre",
        "adele-hardy",
        "charles-francois-delabre",
        "jeanne-catherine-cornil",
        "marie-augustine-hardy",
        "elisabeth-lagneau",
        "jean-baptiste-cornil",
        "jeanne-catherine-carlier",
        "nicolas-hardy",
        "eleonore-taverne",
        "philippe-lagneau",
        "marie-anne-hanselin",
        "jean-baptiste-cornil-pere",
        "marie-joseph-mansart",
        "alexis-carlier",
        "marie-francoise-homnoi",
      ],
    },
    {
      id: "oran",
      name: "Oran",
      shortName: "Oran",
      region: "Algérie · Rive méditerranéenne",
      lon: -0.6331,
      lat: 35.6969,
      role: "both",
      cluster: null,
      anchorDir: "e",
      summary:
        "Ville natale de tes grands-parents maternels Élie Serfati (13 novembre 1884) et Djohar Bentata (21 novembre 1885), ainsi que de tes arrière-grands-parents Abraham Serfati, Messaouda Consani et Ricca Cohen. Élie et Djohar s’y marient le 30 juin 1920 avant de traverser la Méditerranée.",
      personIds: [
        "elie-serfati",
        "djohar-bentata",
        "abraham-serfati",
        "messaouda-consani",
        "ricca-cohen",
        "judas-bentata",
      ],
    },
    {
      id: "tlemcen",
      name: "Tlemcen",
      shortName: "Tlemcen",
      region: "Algérie · Département d’Oran",
      lon: -1.315,
      lat: 34.8783,
      role: "father",
      cluster: null,
      anchorDir: "w",
      summary:
        "Ville natale de ton arrière-grand-père maternel Judas Bentata (né vers 1857, père de Djohar Bentata), établi ensuite comme commerçant à Oran.",
      personIds: ["judas-bentata"],
    },
    {
      id: "cergy",
      name: "Cergy",
      shortName: "Cergy",
      region: "Val-d’Oise (95) · Boucle de l’Oise",
      lon: 2.0631,
      lat: 49.0361,
      role: "father",
      cluster: "vdo",
      anchorDir: "nw",
      summary:
        "Village vigneron de la lignée Pincebourde : naissance de Michel Mellon Pincebourde (1784), fils de Charles François Mellon Pincebourde et de Geneviève Simon ; mariage de Jean-Louis Petit et Marie-Jeanne Naftel en 1799.",
      personIds: [
        "michel-mellon-pincebourde",
        "charles-francois-mellon-pincebourde",
        "genevieve-simon",
        "jean-louis-petit",
        "marie-jeanne-naftel",
      ],
    },
    {
      id: "pontoise",
      name: "Pontoise",
      shortName: "Pontoise",
      region: "Val-d’Oise (95) · Vallée de l’Oise",
      lon: 2.1008,
      lat: 49.051,
      role: "mother",
      cluster: "vdo",
      anchorDir: "ne",
      summary:
        "Ville natale de Marie Thérèse Delaisse (1783), fille du maître tailleur d’habits Louis Delaisse (signataire du Cahier de doléances de 1789) et de Marie Louise Lastier.",
      personIds: [
        "marie-therese-delaisse",
        "louis-delaisse",
        "marie-louise-lastier",
        "charles-francois-mellon-pincebourde",
      ],
    },
    {
      id: "jouy-le-moutier",
      name: "Jouy-le-Moutier",
      shortName: "Jouy-le-Moutier",
      region: "Val-d’Oise (95) · Hameaux de Vincourt & Glatigny",
      lon: 2.038,
      lat: 49.011,
      role: "both",
      cluster: "vdo",
      anchorDir: "sw",
      summary:
        "Hameaux de Vincourt et Glatigny : vignerons Naftel (dès vers 1732 avec Philippe Naftel et Marie-Marthe Robert) et Petit (Jean Petit, Marie-Jeanne Allain, Jean-Louis Petit, Marie Jeanne Petit). Louis Désiré Moreau et Hortense Delabre s’y marient le 9 juin 1894.",
      personIds: [
        "marie-jeanne-petit",
        "jean-louis-petit",
        "marie-jeanne-naftel",
        "philippe-naftel",
        "marie-marthe-robert",
        "jean-petit",
        "marie-jeanne-allain",
        "marie-anne-crosnier",
        "louis-desire-moreau",
        "hortense-delabre",
      ],
    },
    {
      id: "lahamaide",
      name: "Lahamaide",
      shortName: "Lahamaide",
      region: "Hainaut, Belgique · Section d’Ellezelles",
      lon: 3.7267,
      lat: 50.6928,
      role: "father",
      cluster: "hainaut",
      anchorDir: "se",
      summary:
        "Village voisin d’Ellezelles dans le Hainaut belge, berceau des plus anciens Delabre attestés : Nicolas François Delabre (né vers 1734), fils de Pierre Delabre et de Marie Françoise Donfour (vers 1705–1710).",
      personIds: [
        "nicolas-francois-delabre",
        "pierre-delabre",
        "marie-francoise-donfour",
      ],
    },
  ];

  // Outward genealogical branches: every split goes Father (blue) / Mother (carmine red) from Nicole back to G7
  const BRANCHES = [
    // Step 2 (G2): Villers-Cotterêts -> Father (Silly-la-Poterie, blue) & Mother (Varennes-lès-Nevers, red)
    {
      id: "g2-father-silly",
      from: "villers-cotterets",
      to: "silly-la-poterie",
      role: "father",
      step: 2,
      waypoints: [
        [3.0906, 49.2533],
        [3.21, 49.26],
        [3.24, 49.21],
        [3.1497, 49.1964],
      ],
    },
    {
      id: "g2-mother-varennes",
      from: "villers-cotterets",
      to: "varennes-les-nevers",
      role: "mother",
      step: 2,
      waypoints: [
        [3.0906, 49.2533],
        [2.94, 48.62],
        [2.91, 47.88],
        [3.01, 47.34],
        [3.1478, 47.0128],
      ],
    },
    // Step 3 (G3): Silly -> Éragny (blue) & Ellezelles (red); Varennes -> Oran (twin blue & red across the Mediterranean)
    {
      id: "g3-pat-father-eragny",
      from: "silly-la-poterie",
      to: "eragny",
      role: "father",
      step: 3,
      waypoints: [
        [3.1497, 49.1964],
        [2.82, 49.21],
        [2.44, 49.13],
        [2.0914, 49.0178],
      ],
    },
    {
      id: "g3-pat-mother-ellezelles",
      from: "silly-la-poterie",
      to: "ellezelles",
      role: "mother",
      step: 3,
      waypoints: [
        [3.1497, 49.1964],
        [3.34, 49.68],
        [3.54, 50.22],
        [3.6819, 50.7347],
      ],
    },
    {
      id: "g3-mat-father-oran",
      from: "varennes-les-nevers",
      to: "oran",
      role: "father",
      step: 3,
      maritime: true,
      waypoints: [
        [3.1478, 47.0128],
        [3.42, 45.80],
        [3.78, 44.28],
        [3.92, 42.65],
        [3.08, 40.58],
        [1.72, 38.52],
        [0.32, 36.88],
        [-0.6331, 35.6969],
      ],
    },
    {
      id: "g3-mat-mother-oran",
      from: "varennes-les-nevers",
      to: "oran",
      role: "mother",
      step: 3,
      maritime: true,
      waypoints: [
        [3.1478, 47.0128],
        [4.02, 45.72],
        [4.56, 44.12],
        [4.74, 42.45],
        [3.88, 40.32],
        [2.48, 38.22],
        [1.02, 36.58],
        [-0.6331, 35.6969],
      ],
    },
    // Step 4 (G4): Oran -> Tlemcen (blue, Judas Bentata) + calm bi-color hearths at Oran, Ellezelles, Éragny
    {
      id: "g4-oran-tlemcen",
      from: "oran",
      to: "tlemcen",
      role: "father",
      step: 4,
      waypoints: [
        [-0.6331, 35.6969],
        [-0.86, 35.47],
        [-1.10, 35.19],
        [-1.315, 34.8783],
      ],
    },
    // Step 5 (G5–G7): Deep roots in the Oise loop (Cergy, Pontoise, Jouy-le-Moutier) & Hainaut (Lahamaide)
    {
      id: "g5-eragny-cergy",
      from: "eragny",
      to: "cergy",
      role: "father",
      step: 5,
      localRoot: true,
      curve: 0.22,
    },
    {
      id: "g5-eragny-pontoise",
      from: "eragny",
      to: "pontoise",
      role: "mother",
      step: 5,
      localRoot: true,
      curve: -0.22,
    },
    {
      id: "g5-eragny-jouy",
      from: "eragny",
      to: "jouy-le-moutier",
      role: "mother",
      step: 5,
      localRoot: true,
      curve: 0.18,
    },
    {
      id: "g5-ellezelles-lahamaide",
      from: "ellezelles",
      to: "lahamaide",
      role: "father",
      step: 5,
      localRoot: true,
      curve: 0.2,
    },
  ];

  // 5 Continuous Zoom-Out Steps: G1 -> G2 -> G3 -> G4 -> G5–G7
  const STEPS = [
    {
      index: 1,
      code: "G1",
      eraLabel: "31 décembre 1946",
      odoYear: "1946",
      odoPlace: "Villers-Cotterêts",
      pillDesktopSub: "1946",
      pillMobileSub: "1946",
      accentRole: "nicole",
      title: "G1 · Nicole Moreau — Villers-Cotterêts (1946)",
      folioTitle: "Villers-Cotterêts : le point de départ",
      kinship: "Toi, Nicole Moreau — née le 31 décembre 1946 à Villers-Cotterêts (Aisne), au point d’origine de ce voyage à travers sept générations.",
      text: "La carte part de toi, à Villers-Cotterêts, le 31 décembre 1946 — dans le même sens que le film.\n\nÀ chaque étape, le regard prend de la hauteur et chaque point se divise en deux : en bleu vers la ville natale du père, en rouge vers la ville natale de la mère.",
      roster: [
        { role: "nicole", label: "Nicole Moreau", place: "Villers-Cotterêts · 1946", personId: "nicole-moreau" },
      ],
      visiblePlaces: ["villers-cotterets"],
      labeledPlaces: ["villers-cotterets"],
      pastBranches: [],
      activeLegs: [],
      hearthPlaces: [],
      deepRootPlaces: [],
      bounds: { minLon: 2.98, maxLon: 3.22, minLat: 49.18, maxLat: 49.33 },
      peopleIds: ["nicole-moreau"],
      durationMs: 3600,
    },
    {
      index: 2,
      code: "G2",
      eraLabel: "1913 & 1925",
      odoYear: "1913 & 1925",
      odoPlace: "Aisne · Nièvre",
      pillDesktopSub: "Parents",
      pillMobileSub: "Parents",
      accentRole: "father",
      title: "G2 · Tes parents (1913 & 1925)",
      folioTitle: "Tes parents : Aisne et Nièvre",
      kinship: "Depuis Villers-Cotterêts, deux branches s’ouvrent : en bleu vers ton père Jean Moreau (Silly-la-Poterie, 1913) et en rouge vers ta mère Louise Serfati (Varennes-lès-Nevers, 1925).",
      text: "En prenant une première hauteur sur la France, ton point de naissance à Villers-Cotterêts se divise en deux lignées.\n\nEn bleu, tout près dans le Valois, Silly-la-Poterie où naît ton père Jean André Louis Moreau le 26 août 1913. En rouge, à 245 km au sud dans la Nièvre, Varennes-lès-Nevers où naît ta mère Louise Serfati le 10 avril 1925.",
      roster: [
        { role: "father", label: "Jean Moreau", place: "Silly-la-Poterie · 1913", personId: "jean-andre-louis-moreau" },
        { role: "mother", label: "Louise Serfati", place: "Varennes-lès-Nevers · 1925", personId: "louise-serfati" },
      ],
      visiblePlaces: ["villers-cotterets", "silly-la-poterie", "varennes-les-nevers"],
      labeledPlaces: ["villers-cotterets", "silly-la-poterie", "varennes-les-nevers"],
      pastBranches: [],
      activeLegs: [
        { branchId: "g2-father-silly", startU: 0.08, endU: 0.44 },
        { branchId: "g2-mother-varennes", startU: 0.14, endU: 0.78 },
      ],
      hearthPlaces: [],
      deepRootPlaces: [],
      bounds: { minLon: 1.4, maxLon: 4.9, minLat: 46.55, maxLat: 49.75 },
      peopleIds: ["jean-andre-louis-moreau", "louise-serfati", "nicole-moreau"],
      durationMs: 6200,
    },
    {
      index: 3,
      code: "G3",
      eraLabel: "1862 – 1885",
      odoYear: "1862 – 1885",
      odoPlace: "Belgique · France · Oran",
      pillDesktopSub: "Grands-parents",
      pillMobileSub: "G.-parents",
      accentRole: "mother",
      title: "G3 · Tes quatre grands-parents (1862–1885)",
      folioTitle: "Tes quatre grands-parents : du Hainaut belge à Oran",
      kinship: "Silly-la-Poterie se divise vers Éragny-sur-Oise (bleu) et Ellezelles en Belgique (rouge) ; Varennes-lès-Nevers traverse la Méditerranée en bleu et rouge vers Oran.",
      text: "Le dézoom s’ouvre de la Belgique jusqu’à la rive algérienne. Chaque parent se divise à son tour en deux branches.\n\nDepuis Silly-la-Poterie : en bleu vers Éragny-sur-Oise où naît ton grand-père paternel Louis Désiré Moreau (1862), et en rouge vers Ellezelles dans le Hainaut belge où naît ta grand-mère Hortense Delabre (1871).\n\nDepuis Varennes-lès-Nevers : deux courbes jumelles bleu et rouge traversent la Méditerranée jusqu’à Oran, où naissent tes grands-parents maternels Élie Serfati (1884) et Djohar Bentata (1885).",
      roster: [
        { role: "father", label: "Louis Désiré Moreau", place: "Éragny", personId: "louis-desire-moreau" },
        { role: "mother", label: "Hortense Delabre", place: "Ellezelles", personId: "hortense-delabre" },
        { role: "father", label: "Élie Serfati", place: "Oran", personId: "elie-serfati" },
        { role: "mother", label: "Djohar Bentata", place: "Oran", personId: "djohar-bentata" },
      ],
      visiblePlaces: ["villers-cotterets", "silly-la-poterie", "varennes-les-nevers", "eragny", "ellezelles", "oran"],
      labeledPlaces: ["villers-cotterets", "varennes-les-nevers", "eragny", "ellezelles", "oran"],
      pastBranches: ["g2-father-silly", "g2-mother-varennes"],
      activeLegs: [
        { branchId: "g3-pat-father-eragny", startU: 0.10, endU: 0.56 },
        { branchId: "g3-pat-mother-ellezelles", startU: 0.14, endU: 0.64 },
        { branchId: "g3-mat-father-oran", startU: 0.16, endU: 0.78 },
        { branchId: "g3-mat-mother-oran", startU: 0.16, endU: 0.78 },
      ],
      hearthPlaces: [],
      deepRootPlaces: [],
      bounds: { minLon: -2.6, maxLon: 6.2, minLat: 34.4, maxLat: 51.8 },
      peopleIds: ["louis-desire-moreau", "hortense-delabre", "elie-serfati", "djohar-bentata"],
      durationMs: 7200,
    },
    {
      index: 4,
      code: "G4",
      eraLabel: "1821 – 1862",
      odoYear: "1821 – 1862",
      odoPlace: "Tlemcen · Oran · Hainaut · Oise",
      pillDesktopSub: "Arrière-G.-P.",
      pillMobileSub: "Arr.-G.-P.",
      accentRole: "father",
      title: "G4 · Tes huit arrière-grands-parents (1821–1862)",
      folioTitle: "Tes huit arrière-grands-parents",
      kinship: "D’Oran la branche bleue rejoint Tlemcen (Judas Bentata), tandis que les foyers d’Oran, d’Ellezelles et d’Éragny se dédoublent en père (bleu) et mère (rouge).",
      text: "À la quatrième génération, trois grands foyers se déploient sans quitter l’horizon des trois pays.\n\nEn Oranie, la branche paternelle de Djohar Bentata rejoint Tlemcen où naît Judas Bentata (vers 1857, bleu), tandis que Ricca Cohen (rouge) ainsi qu’Abraham Serfati (bleu) et Messaouda Consani (rouge) vivent à Oran.\n\nDans le Hainaut, Vénérand Delabre (1821, bleu) et Adèle Hardy (1834, rouge) sont établis à Ellezelles. Dans le Val-d’Oise, Louis Moreau (1835, bleu) et Marie Zoé Trou (1838, rouge) s’unissent entre Éragny et Neuville.",
      roster: [
        { role: "father", label: "Judas Bentata", place: "Tlemcen", personId: "judas-bentata" },
        { role: "mother", label: "Ricca Cohen · Serfati · Consani", place: "Oran", personId: "abraham-serfati" },
        { role: "father", label: "Vénérand Delabre & Adèle Hardy", place: "Ellezelles", personId: "venerand-delabre", desktopOnly: true },
        { role: "mother", label: "Louis Moreau & Marie Zoé Trou", place: "Éragny", personId: "louis-moreau-1835", desktopOnly: true },
      ],
      visiblePlaces: ["villers-cotterets", "silly-la-poterie", "varennes-les-nevers", "eragny", "ellezelles", "oran", "tlemcen"],
      labeledPlaces: ["villers-cotterets", "varennes-les-nevers", "eragny", "ellezelles", "oran", "tlemcen"],
      pastBranches: [
        "g2-father-silly",
        "g2-mother-varennes",
        "g3-pat-father-eragny",
        "g3-pat-mother-ellezelles",
        "g3-mat-father-oran",
        "g3-mat-mother-oran",
      ],
      activeLegs: [
        { branchId: "g4-oran-tlemcen", startU: 0.14, endU: 0.68 },
      ],
      hearthPlaces: ["oran", "ellezelles", "eragny"],
      deepRootPlaces: [],
      bounds: { minLon: -3.0, maxLon: 6.2, minLat: 33.8, maxLat: 51.8 },
      peopleIds: [
        "louis-moreau-1835",
        "marie-zoe-trou",
        "venerand-delabre",
        "adele-hardy",
        "abraham-serfati",
        "messaouda-consani",
        "judas-bentata",
        "ricca-cohen",
      ],
      durationMs: 6400,
    },
    {
      index: 5,
      code: "G5–G7",
      eraLabel: "jusque vers 1695",
      odoYear: "jusque vers 1695",
      odoPlace: "3 pays · 7 générations",
      pillDesktopSub: "Racines ~1695",
      pillMobileSub: "~1695",
      accentRole: "nicole",
      title: "G5–G7 · Les racines profondes (jusque vers 1695)",
      folioTitle: "Les racines profondes : boucle de l’Oise et Hainaut belge",
      kinship: "Déploiement dans la boucle de l’Oise (Éragny, Cergy, Pontoise, Jouy-le-Moutier) et le Hainaut (Ellezelles, Lahamaide), puis vue panoramique reliant Villers-Cotterêts aux trois pays.",
      text: "Des cinquième à septième générations, l’arbre s’enracine profondément dans deux terroirs documentés sur actes originaux.\n\nDans la boucle de l’Oise (16 ancêtres sur 16 en 7ᵉ génération, dès vers 1732), les branches rayonnent depuis Éragny vers Cergy (Pincebourde, bleu), Pontoise (Delaisse, rouge) et Jouy-le-Moutier (Petit et Naftel).\n\nDans le Hainaut belge, les actes AGATHA remontent d’Ellezelles jusqu’à Lahamaide (Delabre dès vers 1705, bleu) et au doyen Jean-Baptiste Cornil (vers 1695–1700). La vue panoramique relie enfin Villers-Cotterêts aux trois pays : Belgique, France et Algérie.",
      roster: [
        { role: "father", label: "Boucle de l’Oise", place: "Éragny, Cergy, Pontoise, Jouy", placeId: "eragny" },
        { role: "mother", label: "Hainaut belge", place: "Ellezelles, Lahamaide", placeId: "ellezelles" },
        { role: "nicole", label: "3 pays reliés à Villers-Cotterêts", place: "Belgique · France · Algérie", placeId: "villers-cotterets", desktopOnly: true },
      ],
      visiblePlaces: [
        "villers-cotterets",
        "silly-la-poterie",
        "varennes-les-nevers",
        "eragny",
        "cergy",
        "pontoise",
        "jouy-le-moutier",
        "ellezelles",
        "lahamaide",
        "oran",
        "tlemcen",
      ],
      labeledPlaces: ["villers-cotterets", "varennes-les-nevers", "eragny", "ellezelles", "oran", "tlemcen"],
      pastBranches: [
        "g2-father-silly",
        "g2-mother-varennes",
        "g3-pat-father-eragny",
        "g3-pat-mother-ellezelles",
        "g3-mat-father-oran",
        "g3-mat-mother-oran",
        "g4-oran-tlemcen",
      ],
      activeLegs: [
        { branchId: "g5-eragny-cergy", startU: 0.10, endU: 0.56 },
        { branchId: "g5-eragny-pontoise", startU: 0.14, endU: 0.60 },
        { branchId: "g5-eragny-jouy", startU: 0.18, endU: 0.64 },
        { branchId: "g5-ellezelles-lahamaide", startU: 0.14, endU: 0.62 },
      ],
      hearthPlaces: ["oran", "ellezelles", "eragny"],
      deepRootPlaces: ["eragny", "ellezelles"],
      bounds: { minLon: -3.1, maxLon: 6.4, minLat: 33.7, maxLat: 51.9 },
      peopleIds: [
        "antoine-hubert-moreau",
        "marie-therese-pincebourde",
        "michel-mellon-pincebourde",
        "marie-therese-delaisse",
        "louis-delaisse",
        "germain-valleran",
        "philippe-naftel",
        "jean-petit",
        "charles-francois-delabre",
        "nicolas-francois-delabre",
        "jean-baptiste-cornil",
        "jean-baptiste-cornil-pere",
      ],
      durationMs: 6200,
    },
  ];

  // Runtime state
  let GEO = null;
  let DATA = null;
  let personsById = new Map();
  let openPersonDialogFn = null;
  let placesById = new Map();
  let branchesById = new Map();

  let initialized = false;
  let isVisible = false;
  let hasAutoStartedOnce = false;
  let userPausedManually = false;
  let showGraceUntil = 0;
  let onShowRafId = null;
  let useMapLibre = false;
  let map = null;
  let mapStyleReady = false;
  let mapInitStarted = false;

  let currentStepIdx = 0; // 0..4 (G1..G5-G7)
  let isPlaying = false;
  let isFreeExplore = false;
  let isCinemaMode = false;
  let isFolioHiddenInCinema = false;
  let selectedCityId = null;

  // Timeline & camera animation state
  let viewW = 900;
  let viewH = 500;
  let stepProgress = 1; // 0..1 within active step
  let lastFrameTs = 0;
  let rafId = null;

  // MapLibre camera state
  let mlPose = { lon: 3.0906, lat: 49.2533, zoom: 10.8, pitch: 22, bearing: 0 };
  let crossStepTransition = null; // { fromPose, startTs, durMs }

  // Offline SVG Mercator fallback camera state
  let svgCam = { cx: 740, cy: 420, scale: 12 };
  let svgCamAnim = null;

  const prefersReducedMotion = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOutSine(t) {
    const x = clamp(t, 0, 1);
    return -(Math.cos(Math.PI * x) - 1) / 2;
  }

  function easeOutCubic(t) {
    const x = clamp(t, 0, 1);
    return 1 - Math.pow(1 - x, 3);
  }

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined) continue;
      node.setAttribute(k, String(v));
    }
    return node;
  }

  // ==================== SPLINE & GEOMETRY ENGINE ====================

  function catmullRomPoint(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return [
      0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
      0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
    ];
  }

  function buildBranchPolyline(branch) {
    const fromPl = placesById.get(branch.from);
    const toPl = placesById.get(branch.to);
    if (!fromPl || !toPl) return [];

    const raw = [];
    if (branch.waypoints && branch.waypoints.length >= 2) {
      const pts = branch.waypoints;
      const segSamples = 18;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        for (let s = 0; s < segSamples; s++) {
          raw.push(catmullRomPoint(p0, p1, p2, p3, s / segSamples));
        }
      }
      raw.push(pts[pts.length - 1]);
    } else {
      const p0 = [fromPl.lon, fromPl.lat];
      const p1 = [toPl.lon, toPl.lat];
      const mx = (p0[0] + p1[0]) / 2;
      const my = (p0[1] + p1[1]) / 2;
      const dx = p1[0] - p0[0];
      const dy = p1[1] - p0[1];
      const c = branch.curve || 0;
      const cp = [mx - dy * c, my + dx * c * 0.65];
      const N = 40;
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const mt = 1 - t;
        raw.push([
          mt * mt * p0[0] + 2 * mt * t * cp[0] + t * t * p1[0],
          mt * mt * p0[1] + 2 * mt * t * cp[1] + t * t * p1[1],
        ]);
      }
    }

    const cum = [0];
    let total = 0;
    for (let i = 1; i < raw.length; i++) {
      const cosLat = Math.cos(((raw[i][1] + raw[i - 1][1]) * 0.5 * Math.PI) / 180);
      const d = Math.hypot((raw[i][0] - raw[i - 1][0]) * cosLat, raw[i][1] - raw[i - 1][1]);
      total += d;
      cum.push(total);
    }
    if (total <= 1e-9) return raw;

    const uniform = [];
    const M = 84;
    let idx = 0;
    for (let k = 0; k <= M; k++) {
      const target = (k / M) * total;
      while (idx < cum.length - 2 && cum[idx + 1] < target) idx++;
      const span = Math.max(1e-9, cum[idx + 1] - cum[idx]);
      const localT = clamp((target - cum[idx]) / span, 0, 1);
      uniform.push([
        lerp(raw[idx][0], raw[idx + 1][0], localT),
        lerp(raw[idx][1], raw[idx + 1][1], localT),
      ]);
    }
    return uniform;
  }

  function sampleBranchAtT(branch, t) {
    const coords = branch.coords;
    if (!coords || coords.length === 0) return { lon: 3.0906, lat: 49.2533 };
    const u = clamp(t, 0, 1);
    const fIdx = u * (coords.length - 1);
    const i0 = Math.min(coords.length - 2, Math.floor(fIdx));
    const frac = fIdx - i0;
    return {
      lon: lerp(coords[i0][0], coords[i0 + 1][0], frac),
      lat: lerp(coords[i0][1], coords[i0 + 1][1], frac),
    };
  }

  function sliceBranchCoords(branch, tStart, tEnd) {
    const coords = branch.coords;
    if (!coords || coords.length < 2) return [];
    const a = clamp(tStart, 0, 1);
    const b = clamp(tEnd, 0, 1);
    if (b <= a + 0.001) return [];
    const out = [];
    const sPt = sampleBranchAtT(branch, a);
    out.push([sPt.lon, sPt.lat]);
    const iStart = Math.floor(a * (coords.length - 1)) + 1;
    const iEnd = Math.floor(b * (coords.length - 1));
    for (let i = iStart; i <= iEnd; i++) {
      out.push(coords[i]);
    }
    const ePt = sampleBranchAtT(branch, b);
    out.push([ePt.lon, ePt.lat]);
    return out;
  }

  // ==================== MERCATOR FALLBACK PROJECTION ====================

  function mercY(latDeg) {
    const rad = (latDeg * Math.PI) / 180;
    return Math.log(Math.tan(Math.PI / 4 + rad / 2));
  }

  function projectLonLatToMerc(lon, lat) {
    const p = GEO.projection;
    const x = ((lon * Math.PI) / 180 - p.merc_x_min) * p.scale;
    const y = (p.merc_y_max - mercY(lat)) * p.scale;
    return { x, y };
  }

  function unprojectYToLat(my) {
    const p = GEO.projection;
    const m = p.merc_y_max - my / p.scale;
    return ((2 * Math.atan(Math.exp(m)) - Math.PI / 2) * 180) / Math.PI;
  }

  function mercToScreen(mx, my) {
    return {
      x: (mx - svgCam.cx) * svgCam.scale + viewW / 2,
      y: (my - svgCam.cy) * svgCam.scale + viewH / 2,
    };
  }

  function projectGeoToScreen(lon, lat) {
    if (useMapLibre && map) {
      const pt = map.project([lon, lat]);
      return { x: pt.x, y: pt.y };
    }
    const m = projectLonLatToMerc(lon, lat);
    return mercToScreen(m.x, m.y);
  }

  // ==================== MAPLIBRE HERITAGE STYLE (CLEAN, CALM, ZERO BLINKING) ====================

  function buildHeritageStyle() {
    const excludedBasemapNames = [
      "Éragny",
      "Éragny-sur-Oise",
      "Cergy",
      "Pontoise",
      "Jouy-le-Moutier",
      "Ellezelles",
      "Lahamaide",
      "Tlemcen",
      "Oran",
      "Silly-la-Poterie",
      "Varennes-Vauzelles",
      "Varennes-lès-Nevers",
      "Villers-Cotterêts",
    ];
    const frName = ["coalesce", ["get", "name:fr"], ["get", "name:latin"], ["get", "name"]];
    const emptyFc = { type: "FeatureCollection", features: [] };

    return {
      version: 8,
      name: "NOUS Atlas Patrimonial — De Nicole aux origines",
      glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
      sources: {
        esri_relief: {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          maxzoom: 13,
          attribution: "Relief © Esri",
        },
        openmaptiles: {
          type: "vector",
          url: "https://tiles.openfreemap.org/planet",
          attribution: "© OpenFreeMap · © OpenStreetMap",
        },
        "nous-past-branches": { type: "geojson", data: emptyFc },
        "nous-active-wake": { type: "geojson", data: emptyFc },
        "nous-active-branches": { type: "geojson", data: emptyFc },
      },
      layers: [
        {
          id: "background",
          type: "background",
          paint: { "background-color": "#f4ede0" },
        },
        {
          id: "esri-shaded-relief",
          type: "raster",
          source: "esri_relief",
          paint: {
            "raster-opacity": ["interpolate", ["linear"], ["zoom"], 3, 0.54, 8, 0.48, 12, 0.42],
            "raster-saturation": -0.36,
            "raster-contrast": 0.30,
            "raster-brightness-min": 0.08,
          },
        },
        {
          id: "landcover-wood",
          type: "fill",
          source: "openmaptiles",
          "source-layer": "landcover",
          minzoom: 7,
          filter: [
            "all",
            ["match", ["geometry-type"], ["MultiPolygon", "Polygon"], true, false],
            ["match", ["get", "class"], ["wood", "grass"], true, false],
          ],
          paint: {
            "fill-color": ["match", ["get", "class"], "wood", "#dde2cc", "#e9ebd9"],
            "fill-opacity": ["interpolate", ["linear"], ["zoom"], 7, 0.30, 11, 0.52],
          },
        },
        {
          id: "park-fill",
          type: "fill",
          source: "openmaptiles",
          "source-layer": "park",
          minzoom: 8,
          filter: ["match", ["geometry-type"], ["MultiPolygon", "Polygon"], true, false],
          paint: {
            "fill-color": "#e3e6d3",
            "fill-opacity": 0.45,
          },
        },
        {
          id: "landuse-residential",
          type: "fill",
          source: "openmaptiles",
          "source-layer": "landuse",
          minzoom: 9,
          maxzoom: 16,
          filter: [
            "all",
            ["match", ["geometry-type"], ["MultiPolygon", "Polygon"], true, false],
            ["==", ["get", "class"], "residential"],
          ],
          paint: {
            "fill-color": "#eae0cf",
            "fill-opacity": ["interpolate", ["linear"], ["zoom"], 9, 0.28, 12, 0.58],
          },
        },
        {
          id: "water-fill",
          type: "fill",
          source: "openmaptiles",
          "source-layer": "water",
          filter: [
            "all",
            ["match", ["geometry-type"], ["MultiPolygon", "Polygon"], true, false],
            ["!=", ["get", "brunnel"], "tunnel"],
          ],
          paint: {
            "fill-antialias": true,
            "fill-color": "#c9dce4",
          },
        },
        {
          id: "water-shoreline",
          type: "line",
          source: "openmaptiles",
          "source-layer": "water",
          filter: [
            "all",
            ["match", ["geometry-type"], ["MultiPolygon", "Polygon"], true, false],
            ["!=", ["get", "brunnel"], "tunnel"],
          ],
          paint: {
            "line-color": "#8baabf",
            "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.7, 11, 1.3],
            "line-opacity": 0.72,
          },
        },
        {
          id: "waterway-rivers",
          type: "line",
          source: "openmaptiles",
          "source-layer": "waterway",
          filter: ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#6b96ae",
            "line-width": ["interpolate", ["linear"], ["zoom"], 5, 0.85, 9, 1.5, 13, 2.6],
            "line-opacity": 0.84,
          },
        },
        {
          id: "road-major",
          type: "line",
          source: "openmaptiles",
          "source-layer": "transportation",
          minzoom: 8.5,
          filter: [
            "all",
            ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false],
            ["match", ["get", "class"], ["primary", "secondary", "tertiary", "trunk"], true, false],
          ],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#d4c5aa",
            "line-width": ["interpolate", ["linear"], ["zoom"], 8.5, 0.5, 12, 1.6, 14, 2.5],
            "line-opacity": 0.72,
          },
        },
        {
          id: "road-motorway",
          type: "line",
          source: "openmaptiles",
          "source-layer": "transportation",
          minzoom: 6.5,
          filter: [
            "all",
            ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false],
            ["==", ["get", "class"], "motorway"],
          ],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#cbb99c",
            "line-width": ["interpolate", ["linear"], ["zoom"], 6.5, 0.6, 11, 1.8],
            "line-opacity": 0.6,
          },
        },
        {
          id: "boundary-region",
          type: "line",
          source: "openmaptiles",
          "source-layer": "boundary",
          minzoom: 6,
          filter: [
            "all",
            ["==", ["typeof", ["get", "admin_level"]], "number"],
            [">=", ["get", "admin_level"], 3],
            ["<=", ["get", "admin_level"], 6],
            ["!=", ["get", "maritime"], 1],
            ["!=", ["get", "disputed"], 1],
          ],
          paint: {
            "line-color": "#b2a188",
            "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.6, 10, 1.1],
            "line-dasharray": [4, 3],
            "line-opacity": 0.55,
          },
        },
        {
          id: "boundary-country",
          type: "line",
          source: "openmaptiles",
          "source-layer": "boundary",
          filter: [
            "all",
            ["==", ["get", "admin_level"], 2],
            ["!=", ["get", "maritime"], 1],
            ["!=", ["get", "disputed"], 1],
          ],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#7c6a53",
            "line-width": ["interpolate", ["linear"], ["zoom"], 3, 1.1, 8, 2.2],
            "line-opacity": 0.78,
          },
        },
        {
          id: "water-name-point",
          type: "symbol",
          source: "openmaptiles",
          "source-layer": "water_name",
          filter: ["match", ["geometry-type"], ["MultiPoint", "Point"], true, false],
          layout: {
            "text-field": frName,
            "text-font": ["Noto Sans Italic"],
            "text-letter-spacing": 0.16,
            "text-max-width": 8,
            "text-size": ["interpolate", ["linear"], ["zoom"], 3, 11, 8, 13.5],
          },
          paint: {
            "text-color": "#3d667c",
            "text-halo-color": "rgba(201, 220, 228, 0.82)",
            "text-halo-width": 1.4,
          },
        },
        {
          id: "place-country",
          type: "symbol",
          source: "openmaptiles",
          "source-layer": "place",
          maxzoom: 7.5,
          filter: ["all", ["==", ["get", "class"], "country"], ["<=", ["get", "rank"], 2]],
          layout: {
            "text-field": ["upcase", frName],
            "text-font": ["Noto Sans Bold"],
            "text-letter-spacing": 0.2,
            "text-max-width": 8,
            "text-size": ["interpolate", ["linear"], ["zoom"], 3, 10, 6, 13],
          },
          paint: {
            "text-color": "#6f604e",
            "text-opacity": 0.58,
            "text-halo-color": "rgba(244, 237, 224, 0.84)",
            "text-halo-width": 1.6,
          },
        },
        {
          id: "place-city-ref",
          type: "symbol",
          source: "openmaptiles",
          "source-layer": "place",
          minzoom: 6.5,
          maxzoom: 11.4,
          filter: [
            "all",
            ["==", ["get", "class"], "city"],
            ["<=", ["coalesce", ["get", "rank"], 10], 4],
            ["!", ["in", ["get", "name"], ["literal", excludedBasemapNames]]],
          ],
          layout: {
            "text-field": frName,
            "text-font": ["Noto Sans Regular"],
            "text-size": ["interpolate", ["linear"], ["zoom"], 6.5, 10, 9, 11.5, 11, 12.5],
            "text-max-width": 8,
          },
          paint: {
            "text-color": "#7c6f60",
            "text-opacity": 0.38,
            "text-halo-color": "rgba(248, 243, 233, 0.88)",
            "text-halo-width": 1.4,
          },
        },
        // ===== NOUS FATHER (BLUE) / MOTHER (RED) BRANCH LAYERS =====
        {
          id: "nous-past-branches-layer",
          type: "line",
          source: "nous-past-branches",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": ["get", "color"],
            "line-width": ["get", "width"],
            "line-opacity": ["get", "opacity"],
          },
        },
        {
          id: "nous-active-wake-layer",
          type: "line",
          source: "nous-active-wake",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": ["get", "color"],
            "line-width": ["get", "width"],
            "line-blur": 3.5,
            "line-opacity": ["get", "opacity"],
          },
        },
        {
          id: "nous-active-branches-layer",
          type: "line",
          source: "nous-active-branches",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": ["get", "color"],
            "line-width": ["get", "width"],
            "line-opacity": ["get", "opacity"],
          },
        },
      ],
    };
  }

  // ==================== CONTINUOUS MONOTONIC ZOOM-OUT CAMERA TRACKS ====================

  function getStepRestPose(stepIdx) {
    const isMobile = viewW < 520;
    const isShort = viewH < 465;
    const zShort = isShort ? -0.22 : 0;

    if (stepIdx === 0) {
      // G1 (1946): serene close-up on Villers-Cotterêts
      return {
        lon: 3.0906,
        lat: 49.2533,
        zoom: (isMobile ? 10.2 : 10.9) + zShort,
        pitch: 18,
        bearing: 0,
      };
    }
    if (stepIdx === 1) {
      // G2 (1913 & 1925): soft zoom-out framing Aisne (Villers-Cotterêts & Silly) -> Nièvre (Varennes-lès-Nevers)
      // Shifted slightly north/east on mobile so Villers-Cotterêts sits well below the top HUD and left of the zoom stack
      return {
        lon: isMobile ? 3.55 : 3.05,
        lat: isMobile ? 48.35 : 48.20,
        zoom: (isMobile ? 5.75 : 6.18) + zShort,
        pitch: 14,
        bearing: 0,
      };
    }
    if (stepIdx === 2) {
      // G3 (1862–1885): grand continuous zoom-out framing Belgium (Ellezelles) -> France -> Oran
      return {
        lon: isMobile ? 2.15 : 1.85,
        lat: isMobile ? 44.55 : 43.95,
        zoom: (isMobile ? 3.30 : 3.74) + zShort,
        pitch: 10,
        bearing: 0,
      };
    }
    if (stepIdx === 3) {
      // G4 (1821–1862): subtle widening westwards to frame Tlemcen alongside Oran, Éragny & Ellezelles
      return {
        lon: isMobile ? 1.85 : 1.50,
        lat: isMobile ? 44.25 : 43.65,
        zoom: (isMobile ? 3.22 : 3.64) + zShort,
        pitch: 8,
        bearing: 0,
      };
    }
    // G5–G7 (jusque vers 1695): calm stabilized panoramic view across all 3 countries
    return {
      lon: isMobile ? 1.80 : 1.45,
      lat: isMobile ? 44.20 : 43.65,
      zoom: (isMobile ? 3.18 : 3.58) + zShort,
      pitch: 8,
      bearing: 0,
    };
  }

  function evaluateStepCamera(stepIdx, u) {
    const rest = getStepRestPose(stepIdx);
    if (stepIdx === 0) {
      // Gentle calm zoom-out breath within G1
      const e = easeInOutSine(u);
      return {
        lon: rest.lon,
        lat: rest.lat,
        zoom: lerp(rest.zoom + 0.35, rest.zoom, e),
        pitch: lerp(22, rest.pitch, e),
        bearing: 0,
      };
    }
    if (stepIdx === 1) {
      // Continuous zoom-out from Valois close-up (where blue split to Silly is crystal clear) down to Aisne-Nièvre!
      const p0 = getStepRestPose(0);
      const t = easeInOutSine(clamp(u / 0.72, 0, 1));
      return {
        lon: lerp(p0.lon, rest.lon, t),
        lat: lerp(p0.lat, rest.lat, t),
        zoom: lerp(p0.zoom - 1.2, rest.zoom, t),
        pitch: lerp(p0.pitch, rest.pitch, t),
        bearing: 0,
      };
    }
    if (stepIdx === 2) {
      // Continuous smooth zoom-out from Aisne-Nièvre to Belgium -> Oran (zero jump!)
      const p1 = getStepRestPose(1);
      const t = easeInOutSine(clamp(u / 0.74, 0, 1));
      return {
        lon: lerp(p1.lon, rest.lon, t),
        lat: lerp(p1.lat, rest.lat, t),
        zoom: lerp(p1.zoom, rest.zoom, t),
        pitch: lerp(p1.pitch, rest.pitch, t),
        bearing: 0,
      };
    }
    if (stepIdx === 3) {
      const p2 = getStepRestPose(2);
      const t = easeInOutSine(clamp(u / 0.62, 0, 1));
      return {
        lon: lerp(p2.lon, rest.lon, t),
        lat: lerp(p2.lat, rest.lat, t),
        zoom: lerp(p2.zoom, rest.zoom, t),
        pitch: lerp(p2.pitch, rest.pitch, t),
        bearing: 0,
      };
    }
    const p3 = getStepRestPose(3);
    const t = easeInOutSine(clamp(u / 0.58, 0, 1));
    return {
      lon: lerp(p3.lon, rest.lon, t),
      lat: lerp(p3.lat, rest.lat, t),
      zoom: lerp(p3.zoom, rest.zoom, t),
      pitch: lerp(p3.pitch, rest.pitch, t),
      bearing: 0,
    };
  }

  // ==================== UPDATE MAPLIBRE GEOJSON SOURCES ====================

  function updateMapLibreGeoSources() {
    if (!useMapLibre || !map || !mapStyleReady) return;

    const step = STEPS[currentStepIdx];
    const reduced = prefersReducedMotion();

    const pastFeatures = [];
    const activeWake = [];
    const activeFeatures = [];

    const pastIds = isFreeExplore ? BRANCHES.map((b) => b.id) : step.pastBranches || [];
    for (const bid of pastIds) {
      const br = branchesById.get(bid);
      if (!br || !br.coords || br.coords.length < 2) continue;
      const col = ROLE_COLORS[br.role] || ROLE_COLORS.father;
      pastFeatures.push({
        type: "Feature",
        properties: {
          color: col.color,
          width: br.localRoot ? 2.6 : 3.2,
          opacity: 0.86,
        },
        geometry: { type: "LineString", coordinates: br.coords },
      });
    }

    const activeLegs = isFreeExplore ? [] : step.activeLegs || [];
    for (const leg of activeLegs) {
      const br = branchesById.get(leg.branchId);
      if (!br || !br.coords || br.coords.length < 2) continue;
      const col = ROLE_COLORS[br.role] || ROLE_COLORS.father;
      const rawT = reduced ? 1 : clamp((stepProgress - leg.startU) / Math.max(0.01, leg.endU - leg.startU), 0, 1);
      const legT = reduced ? 1 : easeInOutSine(rawT);
      if (legT <= 0.005) continue;

      const sliced = sliceBranchCoords(br, 0, legT);
      if (sliced.length < 2) continue;

      activeWake.push({
        type: "Feature",
        properties: {
          color: col.glow,
          width: br.localRoot ? 7.5 : 9.5,
          opacity: 0.30,
        },
        geometry: { type: "LineString", coordinates: sliced },
      });

      activeFeatures.push({
        type: "Feature",
        properties: {
          color: col.color,
          width: br.localRoot ? 3.0 : 3.8,
          opacity: 0.96,
        },
        geometry: { type: "LineString", coordinates: sliced },
      });
    }

    const setSrc = (id, features) => {
      const src = map.getSource(id);
      if (src) src.setData({ type: "FeatureCollection", features });
    };
    setSrc("nous-past-branches", pastFeatures);
    setSrc("nous-active-wake", activeWake);
    setSrc("nous-active-branches", activeFeatures);
  }

  // ==================== SVG SKELETON & OFFLINE FALLBACK ENGINE ====================

  function buildSvgSkeleton() {
    const svg = $("#carte-svg");
    svg.innerHTML = "";

    const defs = svgEl("defs");

    const seaGrad = svgEl("linearGradient", { id: "carte-sea-grad", x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
    seaGrad.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#e7eef1" }));
    seaGrad.appendChild(svgEl("stop", { offset: "55%", "stop-color": "#dce6ea" }));
    seaGrad.appendChild(svgEl("stop", { offset: "100%", "stop-color": "#d3dfe4" }));
    defs.appendChild(seaGrad);

    svg.appendChild(defs);

    // Offline fallback vector basemap (hidden when MapLibre WebGL is active)
    const fallbackRoot = svgEl("g", { id: "carte-fallback-root" });
    fallbackRoot.appendChild(
      svgEl("rect", { id: "carte-sea-rect", class: "carte-sea", x: "0", y: "0", width: "100%", height: "100%" })
    );

    const geoLayer = svgEl("g", { id: "carte-geo-layer" });
    const gratGroup = svgEl("g", { id: "carte-graticule" });
    for (const m of GEO.graticule.meridians) {
      gratGroup.appendChild(
        svgEl("line", {
          class: "carte-graticule-line",
          x1: m.x,
          y1: -200,
          x2: m.x,
          y2: GEO.projection.height + 200,
        })
      );
    }
    for (const p of GEO.graticule.parallels) {
      gratGroup.appendChild(
        svgEl("line", {
          class: "carte-graticule-line",
          x1: -200,
          y1: p.y,
          x2: GEO.projection.width + 200,
          y2: p.y,
        })
      );
    }
    geoLayer.appendChild(gratGroup);

    const haloGroup = svgEl("g", { id: "carte-coast-halos" });
    for (const c of GEO.countries) {
      if (c.role !== "focus") continue;
      haloGroup.appendChild(svgEl("path", { class: "carte-coast-halo", d: c.d }));
    }
    geoLayer.appendChild(haloGroup);

    const countriesGroup = svgEl("g", { id: "carte-countries" });
    for (const c of GEO.countries) {
      countriesGroup.appendChild(
        svgEl("path", {
          class: c.role === "focus" ? "carte-country-focus" : "carte-country-context",
          d: c.d,
          "data-iso": c.iso,
        })
      );
    }
    geoLayer.appendChild(countriesGroup);

    const riversGroup = svgEl("g", { id: "carte-rivers" });
    for (const r of GEO.rivers) {
      riversGroup.appendChild(
        svgEl("path", {
          class: `carte-river is-${r.tier}`,
          d: r.d,
          "data-river": r.id,
        })
      );
    }
    geoLayer.appendChild(riversGroup);
    fallbackRoot.appendChild(geoLayer);
    fallbackRoot.appendChild(svgEl("g", { id: "carte-geo-labels-layer" }));
    fallbackRoot.appendChild(svgEl("g", { id: "carte-arcs-layer" }));
    svg.appendChild(fallbackRoot);

    // Unified crisp 1:1 screen-space overlay layers (active in BOTH MapLibre & offline SVG modes)
    svg.appendChild(svgEl("g", { id: "carte-waves-layer" }));
    svg.appendChild(svgEl("g", { id: "carte-cities-layer" }));
    svg.appendChild(svgEl("g", { id: "carte-tips-layer" }));
  }

  function computeSvgCameraForBounds(bounds) {
    const nw = projectLonLatToMerc(bounds.minLon, bounds.maxLat);
    const se = projectLonLatToMerc(bounds.maxLon, bounds.minLat);
    const bw = Math.max(1.2, Math.abs(se.x - nw.x));
    const bh = Math.max(1.2, Math.abs(se.y - nw.y));

    const isMobile = viewW < 520;
    const padLeft = isMobile ? 28 : 56;
    const padRight = isMobile ? 28 : 56;
    const padTop = isMobile ? 74 : 68;
    const padBottom = isMobile ? 42 : 48;

    const availW = Math.max(120, viewW - padLeft - padRight);
    const availH = Math.max(120, viewH - padTop - padBottom);
    const scale = Math.max(0.24, Math.min(95, Math.min(availW / bw, availH / bh)));

    const centerOffsetX = (padLeft - padRight) / (2 * scale);
    const centerOffsetY = (padTop - padBottom) / (2 * scale);

    return {
      cx: (nw.x + se.x) / 2 - centerOffsetX,
      cy: (nw.y + se.y) / 2 - centerOffsetY,
      scale,
    };
  }

  function renderFallbackGeoAndBranches() {
    const fallbackRoot = $("#carte-fallback-root");
    if (!fallbackRoot) return;
    if (useMapLibre) {
      fallbackRoot.setAttribute("display", "none");
      return;
    }
    fallbackRoot.removeAttribute("display");

    const geoLayer = $("#carte-geo-layer");
    if (geoLayer) {
      const tx = viewW / 2 - svgCam.cx * svgCam.scale;
      const ty = viewH / 2 - svgCam.cy * svgCam.scale;
      geoLayer.setAttribute("transform", `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${svgCam.scale.toFixed(5)})`);
    }

    const labelsHost = $("#carte-geo-labels-layer");
    if (labelsHost) {
      labelsHost.innerHTML = "";
      const k = svgCam.scale;
      for (const gl of GEO.geo_labels) {
        if (gl.kind === "country" && (k < 0.25 || k > 4.2)) continue;
        if (gl.kind === "sea" && (k < 0.25 || k > 3.6)) continue;
        if (gl.kind === "river" || gl.kind === "ref") continue;

        const sp = mercToScreen(gl.x, gl.y);
        if (sp.x < -60 || sp.x > viewW + 60 || sp.y < -30 || sp.y > viewH + 30) continue;
        const txt = svgEl("text", {
          class: `carte-geo-label is-${gl.kind}`,
          x: sp.x.toFixed(1),
          y: sp.y.toFixed(1),
          "text-anchor": "middle",
        });
        txt.textContent = gl.text;
        labelsHost.appendChild(txt);
      }
    }

    const arcsHost = $("#carte-arcs-layer");
    if (!arcsHost) return;
    arcsHost.innerHTML = "";

    const step = STEPS[currentStepIdx];
    const reduced = prefersReducedMotion();

    const coordsToPathD = (coords) => {
      if (!coords || coords.length < 2) return "";
      const pts = coords.map(([lon, lat]) => {
        const sp = projectGeoToScreen(lon, lat);
        return `${sp.x.toFixed(1)},${sp.y.toFixed(1)}`;
      });
      return `M${pts.join(" L")}`;
    };

    const pastIds = isFreeExplore ? BRANCHES.map((b) => b.id) : step.pastBranches || [];
    for (const bid of pastIds) {
      const br = branchesById.get(bid);
      if (!br) continue;
      const d = coordsToPathD(br.coords);
      if (!d) continue;
      const col = ROLE_COLORS[br.role] || ROLE_COLORS.father;
      arcsHost.appendChild(
        svgEl("path", {
          class: "carte-arc-ink",
          d,
          stroke: col.color,
          "stroke-width": br.localRoot ? "2.4" : "3.1",
          opacity: "0.86",
        })
      );
    }

    for (const leg of isFreeExplore ? [] : step.activeLegs || []) {
      const br = branchesById.get(leg.branchId);
      if (!br) continue;
      const col = ROLE_COLORS[br.role] || ROLE_COLORS.father;
      const rawT = reduced ? 1 : clamp((stepProgress - leg.startU) / Math.max(0.01, leg.endU - leg.startU), 0, 1);
      const legT = reduced ? 1 : easeInOutSine(rawT);
      if (legT <= 0.005) continue;
      const d = coordsToPathD(sliceBranchCoords(br, 0, legT));
      if (!d) continue;
      arcsHost.appendChild(
        svgEl("path", {
          class: "carte-arc-ink",
          d,
          stroke: col.color,
          "stroke-width": br.localRoot ? "2.8" : "3.6",
          opacity: "0.96",
        })
      );
    }
  }

  // ==================== DISCREET ONE-SHOT ARRIVAL WAVE & QUIET LEADING TIPS (ZERO BLINKING, ZERO FLOATING TEXT) ====================

  function renderWavesAndLeadingTips() {
    const wavesHost = $("#carte-waves-layer");
    const tipsHost = $("#carte-tips-layer");
    if (!wavesHost || !tipsHost) return;
    wavesHost.innerHTML = "";
    tipsHost.innerHTML = "";

    const step = STEPS[currentStepIdx];
    const reduced = prefersReducedMotion();
    if (isFreeExplore) return;

    // 1. Calm bi-color (blue/red) local hearth rings for Step 4 & Step 5 (static, zero pulsing)
    const hearthProgress =
      step.index === 4 ? (reduced ? 1 : easeOutCubic(clamp((stepProgress - 0.20) / 0.45, 0, 1))) : step.index === 5 ? 1 : 0;
    if (hearthProgress > 0.02 && step.hearthPlaces && step.hearthPlaces.length) {
      for (const pid of step.hearthPlaces) {
        const pl = placesById.get(pid);
        if (!pl) continue;
        const sp = projectGeoToScreen(pl.lon, pl.lat);
        if (sp.x < -25 || sp.x > viewW + 25 || sp.y < -25 || sp.y > viewH + 25) continue;
        const r = lerp(8, 13.5, hearthProgress);
        const op = (0.82 * hearthProgress).toFixed(2);
        // Left semicircle: Father (blue)
        wavesHost.appendChild(
          svgEl("path", {
            d: `M ${sp.x.toFixed(1)},${(sp.y - r).toFixed(1)} A ${r.toFixed(1)},${r.toFixed(1)} 0 0 0 ${sp.x.toFixed(1)},${(sp.y + r).toFixed(1)}`,
            fill: "none",
            stroke: ROLE_COLORS.father.color,
            "stroke-width": "2.4",
            "stroke-linecap": "round",
            opacity: op,
          })
        );
        // Right semicircle: Mother (red)
        wavesHost.appendChild(
          svgEl("path", {
            d: `M ${sp.x.toFixed(1)},${(sp.y - r).toFixed(1)} A ${r.toFixed(1)},${r.toFixed(1)} 0 0 1 ${sp.x.toFixed(1)},${(sp.y + r).toFixed(1)}`,
            fill: "none",
            stroke: ROLE_COLORS.mother.color,
            "stroke-width": "2.4",
            "stroke-linecap": "round",
            opacity: op,
          })
        );
      }
    }

    // 2. Subtle calm deep-root fan around Éragny (Oise loop) & Ellezelles (Hainaut) in Step 5
    if (step.index === 5 && step.deepRootPlaces && step.deepRootPlaces.length) {
      const rootT = reduced ? 1 : easeOutCubic(clamp((stepProgress - 0.14) / 0.50, 0, 1));
      if (rootT > 0.02) {
        const eragnyPt = projectGeoToScreen(placesById.get("eragny").lon, placesById.get("eragny").lat);
        const cergyPt = projectGeoToScreen(placesById.get("cergy").lon, placesById.get("cergy").lat);
        const vdoSpread = Math.hypot(eragnyPt.x - cergyPt.x, eragnyPt.y - cergyPt.y);

        // At panoramic zoom, draw crisp miniature root rays extending cleanly outside the hearth ring
        if (vdoSpread < 16) {
          const er = placesById.get("eragny");
          const esp = projectGeoToScreen(er.lon, er.lat);
          const rays = [
            { dx: -21, dy: -14, col: ROLE_COLORS.father.color }, // Cergy (bleu)
            { dx: 12, dy: -21, col: ROLE_COLORS.mother.color }, // Pontoise (rouge)
            { dx: -20, dy: 15, col: ROLE_COLORS.mother.color }, // Jouy-le-Moutier (rouge)
          ];
          for (const ray of rays) {
            const tx = esp.x + ray.dx * rootT;
            const ty = esp.y + ray.dy * rootT;
            wavesHost.appendChild(
              svgEl("line", {
                x1: esp.x.toFixed(1),
                y1: esp.y.toFixed(1),
                x2: tx.toFixed(1),
                y2: ty.toFixed(1),
                stroke: ray.col,
                "stroke-width": "2.2",
                "stroke-linecap": "round",
                opacity: (0.92 * rootT).toFixed(2),
              })
            );
            wavesHost.appendChild(
              svgEl("circle", {
                cx: tx.toFixed(1),
                cy: ty.toFixed(1),
                r: "3.2",
                fill: ray.col,
                stroke: "#fffdf9",
                "stroke-width": "1.3",
                opacity: rootT.toFixed(2),
              })
            );
          }

          const el = placesById.get("ellezelles");
          const elsp = projectGeoToScreen(el.lon, el.lat);
          const htx = elsp.x + 20 * rootT;
          const hty = elsp.y + 13 * rootT;
          wavesHost.appendChild(
            svgEl("line", {
              x1: elsp.x.toFixed(1),
              y1: elsp.y.toFixed(1),
              x2: htx.toFixed(1),
              y2: hty.toFixed(1),
              stroke: ROLE_COLORS.father.color,
              "stroke-width": "2.2",
              "stroke-linecap": "round",
              opacity: (0.92 * rootT).toFixed(2),
            })
          );
          wavesHost.appendChild(
            svgEl("circle", {
              cx: htx.toFixed(1),
              cy: hty.toFixed(1),
              r: "3.2",
              fill: ROLE_COLORS.father.color,
              stroke: "#fffdf9",
              "stroke-width": "1.3",
              opacity: rootT.toFixed(2),
            })
          );
        }
      }
    }

    if (reduced) return;

    // 3. Quiet leading tip while a branch is actively drawing + AT MOST ONE single discreet arrival wave upon reaching destination
    const arrivedTargets = new Set();
    for (const leg of step.activeLegs || []) {
      const br = branchesById.get(leg.branchId);
      if (!br || !br.coords) continue;
      const col = ROLE_COLORS[br.role] || ROLE_COLORS.father;

      const rawT = (stepProgress - leg.startU) / Math.max(0.01, leg.endU - leg.startU);
      if (rawT > 0 && rawT < 1) {
        const pt = sampleBranchAtT(br, easeInOutSine(rawT));
        const sp = projectGeoToScreen(pt.lon, pt.lat);
        if (sp.x >= -16 && sp.x <= viewW + 16 && sp.y >= -16 && sp.y <= viewH + 16) {
          tipsHost.appendChild(
            svgEl("circle", {
              class: "carte-branch-tip",
              cx: sp.x.toFixed(1),
              cy: sp.y.toFixed(1),
              r: "5.2",
              fill: col.color,
              stroke: "#fffdf9",
              "stroke-width": "2.2",
            })
          );
        }
      } else if (isPlaying && rawT >= 1) {
        // Single one-shot discreet wave over 0.14 of timeline, then completely gone (never loops!)
        const waveT = (stepProgress - leg.endU) / 0.14;
        if (waveT >= 0 && waveT <= 1 && !arrivedTargets.has(br.to)) {
          arrivedTargets.add(br.to);
          const toPl = placesById.get(br.to);
          if (toPl) {
            const sp = projectGeoToScreen(toPl.lon, toPl.lat);
            const r = lerp(7, 22, easeOutCubic(waveT));
            const op = Math.max(0, (1 - waveT) * 0.55);
            wavesHost.appendChild(
              svgEl("circle", {
                class: "carte-arrival-wave",
                cx: sp.x.toFixed(1),
                cy: sp.y.toFixed(1),
                r: r.toFixed(1),
                stroke: col.color,
                "stroke-width": "2.0",
                opacity: op.toFixed(2),
              })
            );
          }
        }
      }
    }
  }

  // ==================== FIXED, STABLE, NON-OVERLAPPING CITIES & LABELS ====================

  function starPath(cx, cy, outerR, innerR) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return `M${pts.join(" L")} Z`;
  }

  function boxesOverlap(a, b, pad = 4) {
    return !(
      a.x2 + pad <= b.x1 ||
      b.x2 + pad <= a.x1 ||
      a.y2 + pad <= b.y1 ||
      b.y2 + pad <= a.y1
    );
  }

  function getHudExclusionZones() {
    const isMobile = viewW < 520;
    return isMobile
      ? [
          { x1: 4, y1: 4, x2: 168, y2: 64 },
          { x1: viewW - 188, y1: 4, x2: viewW - 4, y2: 76 },
        ]
      : [
          { x1: 4, y1: 4, x2: 224, y2: 78 },
          { x1: viewW - 310, y1: 4, x2: viewW - 4, y2: 84 },
          { x1: 4, y1: viewH - 46, x2: 132, y2: viewH - 4 },
        ];
  }

  function computeFixedLabelRect(sx, sy, boxW, boxH, dir, offset) {
    let x1;
    let y1;
    if (dir === "ne") {
      x1 = sx + offset;
      y1 = sy - offset - boxH + 4;
    } else if (dir === "nw") {
      x1 = sx - offset - boxW;
      y1 = sy - offset - boxH + 4;
    } else if (dir === "se") {
      x1 = sx + offset;
      y1 = sy + offset - 4;
    } else if (dir === "sw") {
      x1 = sx - offset - boxW;
      y1 = sy + offset - 4;
    } else if (dir === "e") {
      x1 = sx + offset;
      y1 = sy - boxH / 2;
    } else if (dir === "w") {
      x1 = sx - offset - boxW;
      y1 = sy - boxH / 2;
    } else if (dir === "n") {
      x1 = sx - boxW / 2;
      y1 = sy - offset - boxH;
    } else {
      x1 = sx - boxW / 2;
      y1 = sy + offset;
    }
    // Gentle clamp strictly inside map frame (never flips side!)
    x1 = clamp(x1, 8, Math.max(8, viewW - boxW - 8));
    y1 = clamp(y1, 8, Math.max(8, viewH - boxH - 8));
    return { x1, y1, x2: x1 + boxW, y2: y1 + boxH };
  }

  function renderCities() {
    const host = $("#carte-cities-layer");
    if (!host) return;
    host.innerHTML = "";

    const step = STEPS[currentStepIdx];
    const reduced = prefersReducedMotion();
    const compactMode = viewW < 520;

    // Determine which destination cities have arrived during the current step
    const arrivedByStep = new Set();
    for (const leg of step.activeLegs || []) {
      const br = branchesById.get(leg.branchId);
      if (!br) continue;
      if (reduced || stepProgress >= leg.endU - 0.04) {
        arrivedByStep.add(br.to);
      }
    }
    const activeTargetSet = new Set((step.activeLegs || []).map((l) => branchesById.get(l.branchId)?.to).filter(Boolean));

    const visibleIds = new Set(isFreeExplore ? PLACES.map((p) => p.id) : step.visiblePlaces || []);
    const labeledIds = new Set(isFreeExplore ? PLACES.map((p) => p.id) : step.labeledPlaces || []);

    // Measure local cluster pixel spreads (used only to reveal dense cluster villages when zoomed in)
    const villersPt = projectGeoToScreen(placesById.get("villers-cotterets").lon, placesById.get("villers-cotterets").lat);
    const sillyPt = projectGeoToScreen(placesById.get("silly-la-poterie").lon, placesById.get("silly-la-poterie").lat);
    const valoisSpreadPx = Math.hypot(villersPt.x - sillyPt.x, villersPt.y - sillyPt.y);

    const eragnyPt = projectGeoToScreen(placesById.get("eragny").lon, placesById.get("eragny").lat);
    const pontoisePt = projectGeoToScreen(placesById.get("pontoise").lon, placesById.get("pontoise").lat);
    const vdoSpreadPx = Math.hypot(eragnyPt.x - pontoisePt.x, eragnyPt.y - pontoisePt.y);

    const ellezPt = projectGeoToScreen(placesById.get("ellezelles").lon, placesById.get("ellezelles").lat);
    const lahaPt = projectGeoToScreen(placesById.get("lahamaide").lon, placesById.get("lahamaide").lat);
    const hainautSpreadPx = Math.hypot(ellezPt.x - lahaPt.x, ellezPt.y - lahaPt.y);

    const visibleItems = [];
    for (const pl of PLACES) {
      if (!visibleIds.has(pl.id)) continue;
      if (!isFreeExplore && activeTargetSet.has(pl.id) && !arrivedByStep.has(pl.id)) continue;
      const sp = projectGeoToScreen(pl.lon, pl.lat);
      if (sp.x < -14 || sp.x > viewW + 14 || sp.y < -14 || sp.y > viewH + 14) continue;
      visibleItems.push({ pl, sx: sp.x, sy: sp.y });
    }

    // 1. Render clickable city dots / Nicole gold star
    for (const { pl, sx, sy } of visibleItems) {
      // Hide sub-cluster dots when they are stacked within < 6px of their hub at panoramic zoom
      if (!isFreeExplore) {
        if ((pl.id === "cergy" || pl.id === "pontoise" || pl.id === "jouy-le-moutier") && vdoSpreadPx < 16) continue;
        if (pl.id === "lahamaide" && hainautSpreadPx < 14) continue;
      }

      const roleCol = ROLE_COLORS[pl.role] || ROLE_COLORS.father;

      const g = svgEl("g", {
        class: "carte-city-node",
        role: "button",
        tabindex: "0",
        "data-place-id": pl.id,
        "aria-label": `${pl.name} (${pl.region}) — ouvrir les ancêtres liés`,
      });

      g.appendChild(
        svgEl("circle", {
          class: "carte-city-hit",
          cx: sx.toFixed(1),
          cy: sy.toFixed(1),
          r: "16",
          fill: "transparent",
        })
      );

      if (pl.isNicole) {
        // Calm golden medallion star for Nicole (1946) — ZERO pulsing!
        g.appendChild(
          svgEl("circle", {
            cx: sx.toFixed(1),
            cy: sy.toFixed(1),
            r: "12.5",
            fill: "rgba(216, 159, 44, 0.22)",
          })
        );
        g.appendChild(
          svgEl("path", {
            d: starPath(sx, sy, 10.6, 4.8),
            fill: ROLE_COLORS.nicole.fill,
            stroke: ROLE_COLORS.nicole.stroke,
            "stroke-width": "1.4",
          })
        );
      } else if (pl.id === "oran") {
        // Bi-color blue/red split dot for Oran (Élie Serfati + Djohar Bentata)
        const r = 6.2;
        g.appendChild(
          svgEl("circle", {
            cx: sx.toFixed(1),
            cy: sy.toFixed(1),
            r: String(r + 1.8),
            fill: "#fffdf9",
          })
        );
        g.appendChild(
          svgEl("path", {
            d: `M ${sx.toFixed(1)},${(sy - r).toFixed(1)} A ${r},${r} 0 0 0 ${sx.toFixed(1)},${(sy + r).toFixed(1)} Z`,
            fill: selectedCityId === pl.id ? "#181411" : ROLE_COLORS.father.color,
          })
        );
        g.appendChild(
          svgEl("path", {
            d: `M ${sx.toFixed(1)},${(sy - r).toFixed(1)} A ${r},${r} 0 0 1 ${sx.toFixed(1)},${(sy + r).toFixed(1)} Z`,
            fill: selectedCityId === pl.id ? "#181411" : ROLE_COLORS.mother.color,
          })
        );
      } else {
        g.appendChild(
          svgEl("circle", {
            class: "carte-city-dot",
            cx: sx.toFixed(1),
            cy: sy.toFixed(1),
            r: "6.0",
            fill: selectedCityId === pl.id ? "#181411" : roleCol.color,
            stroke: "#fffdf9",
            "stroke-width": "2.3",
          })
        );
      }

      const openCity = (e) => {
        e.stopPropagation();
        openCityCard(pl.id);
      };
      g.addEventListener("click", openCity);
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openCity(e);
        }
      });

      host.appendChild(g);
    }

    // 2. Render clean, FIXED, non-overlapping city name labels (ZERO date ranges, ZERO dynamic side-flipping)
    const placedBoxes = [...getHudExclusionZones()];

    // Priority order: Nicole first, then key landmarks
    const orderedItems = [...visibleItems].sort((a, b) => {
      if (a.pl.isNicole !== b.pl.isNicole) return a.pl.isNicole ? -1 : 1;
      const prio = ["villers-cotterets", "oran", "ellezelles", "eragny", "varennes-les-nevers", "tlemcen", "silly-la-poterie"];
      const ia = prio.indexOf(a.pl.id);
      const ib = prio.indexOf(b.pl.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    for (const { pl, sx, sy } of orderedItems) {
      let shouldLabel = labeledIds.has(pl.id);
      if (isFreeExplore) {
        if ((pl.id === "cergy" || pl.id === "pontoise" || pl.id === "jouy-le-moutier") && vdoSpreadPx < 30) {
          shouldLabel = false;
        }
        if (pl.id === "lahamaide" && hainautSpreadPx < 28) shouldLabel = false;
        if (pl.id === "silly-la-poterie" && valoisSpreadPx < 24) shouldLabel = false;
      } else {
        // In Step 5, reveal local cluster village names only if the user zoomed in enough
        if ((pl.id === "cergy" || pl.id === "pontoise" || pl.id === "jouy-le-moutier") && vdoSpreadPx >= 36) {
          shouldLabel = true;
        }
        if (pl.id === "lahamaide" && hainautSpreadPx >= 34) shouldLabel = true;
      }
      if (!shouldLabel) continue;

      const title = pl.shortName;
      const fontSize = pl.isNicole ? (compactMode ? 12.2 : 13.5) : compactMode ? 11.4 : 12.6;
      const charW = fontSize * 0.60;
      const boxW = Math.ceil(title.length * charW + 15);
      const boxH = compactMode ? 22 : 24;
      const offset = pl.isNicole ? 15 : 11;

      const rect = computeFixedLabelRect(sx, sy, boxW, boxH, pl.anchorDir || "e", offset);
      if (placedBoxes.some((b) => boxesOverlap(rect, b, 3))) {
        // Skip only non-primary secondary label if strictly impossible; never flip side or overlap!
        if (!pl.isNicole && pl.id !== "oran" && pl.id !== "ellezelles" && pl.id !== "eragny" && pl.id !== "varennes-les-nevers" && pl.id !== "tlemcen" && pl.id !== "silly-la-poterie") {
          continue;
        }
      }
      placedBoxes.push(rect);

      const labelG = svgEl("g", {
        class: "carte-city-label-group",
        "data-label-place": pl.id,
        "data-anchor-dir": pl.anchorDir || "e",
        style: "cursor:pointer;",
      });

      labelG.appendChild(
        svgEl("rect", {
          class: `carte-city-label-bg${pl.isNicole ? " is-nicole" : ""}`,
          x: rect.x1.toFixed(1),
          y: rect.y1.toFixed(1),
          width: boxW.toFixed(1),
          height: boxH.toFixed(1),
        })
      );

      const tNode = svgEl("text", {
        class: `carte-city-label-text${pl.isNicole ? " is-nicole" : ""}`,
        x: (rect.x1 + 7.5).toFixed(1),
        y: (rect.y1 + (compactMode ? 14.8 : 16.2)).toFixed(1),
        "font-size": String(fontSize),
      });
      tNode.textContent = title;
      labelG.appendChild(tNode);

      labelG.addEventListener("click", (e) => {
        e.stopPropagation();
        openCityCard(pl.id);
      });

      host.appendChild(labelG);
    }
  }

  // ==================== HUD: ODOMETER & SCALE BAR ====================

  function updateOdometer() {
    const step = STEPS[currentStepIdx];
    const yearEl = $("#carte-odo-year");
    const actEl = $("#carte-odo-act");
    const distEl = $("#carte-odo-dist");
    if (!yearEl || !actEl || !distEl) return;

    const isCompact = viewW < 520;
    actEl.textContent = isCompact ? `${step.code} · ${step.index} / 5` : `${step.code} · Étape ${step.index} / 5`;
    distEl.textContent = step.odoPlace;
    yearEl.textContent = step.odoYear;
  }

  function updateScaleBar() {
    const labelEl = $("#carte-scale-label");
    const trackEl = $("#carte-scale-track");
    if (!labelEl || !trackEl) return;
    let kmPerPx = 1;

    if (useMapLibre && map) {
      const center = map.getCenter();
      const zoom = map.getZoom();
      const cosLat = Math.max(0.25, Math.cos((center.lat * Math.PI) / 180));
      kmPerPx = (78.27151696 * cosLat) / Math.pow(2, zoom);
    } else if (GEO) {
      const latDeg = unprojectYToLat(svgCam.cy);
      const cosLat = Math.max(0.25, Math.cos((latDeg * Math.PI) / 180));
      kmPerPx = (EARTH_RADIUS_KM * cosLat) / (GEO.projection.scale * svgCam.scale);
    }

    const targetPx = viewW < 520 ? 54 : 78;
    const rawKm = kmPerPx * targetPx;
    const niceSteps = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 300, 500];
    let chosenKm = niceSteps[niceSteps.length - 1];
    for (const s of niceSteps) {
      if (s >= rawKm * 0.72) {
        chosenKm = s;
        break;
      }
    }
    const barPx = Math.max(34, Math.min(115, Math.round(chosenKm / Math.max(1e-6, kmPerPx))));
    trackEl.style.width = `${barPx}px`;
    labelEl.textContent = chosenKm < 1 ? `${Math.round(chosenKm * 1000)} m` : `${chosenKm} km`;
  }

  // ==================== 60FPS SMOOTH CHOREOGRAPHY LOOP ====================

  function applyMapLibreCameraPose(pose) {
    mlPose = { ...pose };
    if (useMapLibre && map) {
      map.jumpTo({
        center: [pose.lon, pose.lat],
        zoom: pose.zoom,
        pitch: pose.pitch,
        bearing: pose.bearing,
      });
    }
  }

  function renderAllLayers() {
    if (useMapLibre) {
      updateMapLibreGeoSources();
    }
    renderFallbackGeoAndBranches();
    renderWavesAndLeadingTips();
    renderCities();
    updateScaleBar();
    updateOdometer();
  }

  function tickFrame(nowTs) {
    if (!isVisible) {
      rafId = null;
      return;
    }

    const dt = lastFrameTs > 0 ? Math.min(64, Math.max(0, nowTs - lastFrameTs)) : 16;
    lastFrameTs = nowTs;

    const step = STEPS[currentStepIdx];
    const reduced = prefersReducedMotion();

    // 1. Advance continuous zoom-out timeline when playing
    if (!isFreeExplore && !reduced) {
      if (isPlaying) {
        if (crossStepTransition) {
          const transT = clamp((nowTs - crossStepTransition.startTs) / crossStepTransition.durMs, 0, 1);
          if (transT >= 1) crossStepTransition = null;
        } else {
          stepProgress = Math.min(1, stepProgress + dt / (step.durationMs || 6000));
          if (stepProgress >= 1) {
            if (currentStepIdx < STEPS.length - 1) {
              goToStep(currentStepIdx + 2, { instant: false, fromAutoAdvance: true });
            } else {
              // Stabilize calmly on panoramic view linking Villers-Cotterêts to the 3 countries
              setPlaying(false);
            }
          }
        }
      } else if (crossStepTransition) {
        const transT = clamp((nowTs - crossStepTransition.startTs) / crossStepTransition.durMs, 0, 1);
        if (transT >= 1) crossStepTransition = null;
      }
    }

    // 2. Drive MapLibre or offline SVG camera smoothly (strict monotonic glide, zero whiplash)
    if (!isFreeExplore) {
      if (useMapLibre && map) {
        const targetPose = evaluateStepCamera(currentStepIdx, stepProgress);
        if (crossStepTransition && !reduced) {
          const rawT = clamp((nowTs - crossStepTransition.startTs) / crossStepTransition.durMs, 0, 1);
          const e = easeInOutSine(rawT);
          const fp = crossStepTransition.fromPose;
          applyMapLibreCameraPose({
            lon: lerp(fp.lon, targetPose.lon, e),
            lat: lerp(fp.lat, targetPose.lat, e),
            zoom: lerp(fp.zoom, targetPose.zoom, e),
            pitch: lerp(fp.pitch, targetPose.pitch, e),
            bearing: 0,
          });
        } else {
          applyMapLibreCameraPose(targetPose);
        }
      } else if (svgCamAnim) {
        const tRaw = (nowTs - svgCamAnim.startTs) / svgCamAnim.durMs;
        if (tRaw >= 1) {
          svgCam = { ...svgCamAnim.to };
          svgCamAnim = null;
        } else {
          const e = easeInOutSine(clamp(tRaw, 0, 1));
          svgCam.scale = Math.exp(lerp(Math.log(svgCamAnim.from.scale), Math.log(svgCamAnim.to.scale), e));
          svgCam.cx = lerp(svgCamAnim.from.cx, svgCamAnim.to.cx, e);
          svgCam.cy = lerp(svgCamAnim.from.cy, svgCamAnim.to.cy, e);
        }
      }
    }

    renderAllLayers();

    const keepRunning = !reduced && (isPlaying || Boolean(crossStepTransition) || Boolean(svgCamAnim));
    if (keepRunning && isVisible) {
      rafId = requestAnimationFrame(tickFrame);
    } else {
      rafId = null;
    }
  }

  function ensureLoop() {
    if (!isVisible) return;
    if (rafId === null) {
      lastFrameTs = performance.now();
      rafId = requestAnimationFrame(tickFrame);
    }
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  // ==================== STEP CARTOUCHE, FOLIO MODAL & CONTROLS ====================

  function syncSlider() {
    const slider = $("#carte-scrubber");
    if (!slider) return;
    const step = STEPS[currentStepIdx];
    slider.value = String(step.index);
    slider.style.setProperty("--attr-min", slider.min || "1");
    slider.style.setProperty("--attr-max", slider.max || "5");
    slider.style.setProperty("--control-value", slider.value);
    slider.setAttribute("aria-valuetext", `Étape ${step.index} sur 5 (${step.code}) : ${step.title}`);
  }

  function fmtTypo(s) {
    return String(s || "")
      .replace(/'/g, "’")
      .replace(/\b7e\b/g, "7ᵉ")
      .replace(/\b6e\b/g, "6ᵉ")
      .replace(/Val-d’Oise/g, "Val\u2011d’Oise")
      .replace(/Villers-Cotterêts/g, "Villers\u2011Cotterêts")
      .replace(/Éragny-sur-Oise/g, "Éragny\u2011sur\u2011Oise");
  }

  function renderNarrativeFolio() {
    const step = STEPS[currentStepIdx];
    const accent = (ROLE_COLORS[step.accentRole] || ROLE_COLORS.nicole).color;

    const accentEl = $("#carte-folio-accent");
    if (accentEl) accentEl.style.background = accent;
    const actEl = $("#carte-folio-act");
    if (actEl) actEl.textContent = `ÉTAPE ${step.index} / 5 · ${step.code}`;
    const eraEl = $("#carte-folio-era");
    if (eraEl) eraEl.textContent = fmtTypo(step.eraLabel);
    const titleEl = $("#carte-folio-title");
    if (titleEl) titleEl.textContent = fmtTypo(step.folioTitle);
    const kinEl = $("#carte-folio-kinship");
    if (kinEl) kinEl.textContent = fmtTypo(step.kinship);

    const textHost = $("#carte-folio-text");
    if (textHost) {
      textHost.innerHTML = "";
      const paras = String(step.text || "").split("\n\n").filter(Boolean);
      paras.forEach((paraText, idx) => {
        const sp = document.createElement("span");
        sp.className = `carte-folio-para${idx === 0 ? " is-active-para" : ""}`;
        sp.textContent = fmtTypo(paraText);
        textHost.appendChild(sp);
      });
    }

    const noteEl = $("#carte-folio-note");
    if (noteEl) noteEl.hidden = true;

    // Dedicated calm step cartouche below the map (all active step names/kinship live here, NEVER floating on the map!)
    const dockTitle = $("#carte-mobile-digest-title");
    if (dockTitle) dockTitle.textContent = fmtTypo(step.title);

    const rosterHost = $("#carte-mobile-digest-kinship");
    if (rosterHost) {
      rosterHost.innerHTML = "";
      for (const item of step.roster || []) {
        const tag = document.createElement("button");
        tag.type = "button";
        tag.className = `carte-roster-tag is-${item.role}${item.desktopOnly ? " is-desktop-only" : ""}`;
        const sw = document.createElement("i");
        sw.className = `swatch swatch-${item.role}`;
        sw.setAttribute("aria-hidden", "true");
        tag.appendChild(sw);

        const lbl = document.createElement("span");
        lbl.textContent = fmtTypo(item.label);
        tag.appendChild(lbl);

        if (item.place) {
          const pl = document.createElement("span");
          pl.className = "carte-roster-place";
          pl.textContent = `· ${fmtTypo(item.place)}`;
          tag.appendChild(pl);
        }

        tag.addEventListener("click", () => {
          if (item.personId && openPersonDialogFn) {
            openPersonDialogFn(item.personId);
          } else if (item.placeId) {
            openCityCard(item.placeId);
          }
        });
        rosterHost.appendChild(tag);
      }
    }

    // People chips inside Details modal
    const peopleHost = $("#carte-people-chips");
    if (peopleHost) {
      peopleHost.innerHTML = "";
      for (const pid of step.peopleIds || []) {
        const p = personsById.get(pid);
        if (!p) continue;
        const isNicole = p.id === "nicole-moreau";
        const isFather = typeof p.sosa === "number" && p.sosa > 1 && p.sosa % 2 === 0;
        const roleCol = isNicole ? ROLE_COLORS.nicole : isFather ? ROLE_COLORS.father : ROLE_COLORS.mother;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "carte-person-chip";
        btn.style.setProperty("--chip-color", roleCol.color);
        btn.style.setProperty("--chip-border", roleCol.border);
        const kin = document.createElement("span");
        kin.className = "carte-person-chip-kin";
        kin.textContent = p.relation_short || p.relation_to_nicole;
        const name = document.createElement("span");
        name.className = "carte-person-chip-name";
        name.textContent = p.short_name;
        btn.appendChild(kin);
        btn.appendChild(name);
        btn.addEventListener("click", () => {
          if (openPersonDialogFn) openPersonDialogFn(p.id);
        });
        peopleHost.appendChild(btn);
      }
    }

    // Places chips inside Details modal
    const placesHost = $("#carte-places-chips");
    if (placesHost) {
      placesHost.innerHTML = "";
      for (const plId of step.visiblePlaces || []) {
        const pl = placesById.get(plId);
        if (!pl) continue;
        const roleCol = ROLE_COLORS[pl.role] || ROLE_COLORS.father;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "carte-place-chip";
        const dot = document.createElement("span");
        dot.className = "carte-place-dot";
        dot.style.background = roleCol.color;
        btn.appendChild(dot);
        btn.appendChild(document.createTextNode(pl.name));
        btn.addEventListener("click", () => {
          const detailsDlg = document.getElementById("carte-details-dialog");
          if (detailsDlg && detailsDlg.open) detailsDlg.close();
          openCityCard(pl.id);
        });
        placesHost.appendChild(btn);
      }
    }

    for (const pill of $$(".carte-act-pill")) {
      const isActive = Number(pill.dataset.actIndex) === step.index;
      pill.classList.toggle("is-active", isActive);
      pill.setAttribute("aria-current", isActive ? "step" : "false");
    }
    const prevBtn = $("#carte-btn-prev");
    const nextBtn = $("#carte-btn-next");
    if (prevBtn) prevBtn.disabled = currentStepIdx <= 0;
    if (nextBtn) nextBtn.disabled = currentStepIdx >= STEPS.length - 1;
    syncSlider();
  }

  function renderStepsStrip() {
    const strip = $("#carte-acts-strip");
    if (!strip) return;
    strip.innerHTML = "";
    for (const step of STEPS) {
      const col = (ROLE_COLORS[step.accentRole] || ROLE_COLORS.nicole).color;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "carte-act-pill";
      btn.dataset.actIndex = String(step.index);
      btn.style.setProperty("--act-color", col);

      const n = document.createElement("span");
      n.className = "carte-act-pill-num";
      n.textContent = step.code;

      const y = document.createElement("span");
      y.className = "carte-act-pill-year";
      y.innerHTML = `<span class="carte-label-desktop">${step.pillDesktopSub}</span><span class="carte-label-mobile">${step.pillMobileSub}</span>`;

      btn.appendChild(n);
      btn.appendChild(y);
      btn.addEventListener("click", () => {
        isVisible = true;
        initMapLibreIfPossible();
        goToStep(step.index, { instant: false, autoplay: false });
      });
      strip.appendChild(btn);
    }
  }

  function syncMapScrollZoom() {
    if (!useMapLibre || !map || !map.scrollZoom) return;
    if (isFreeExplore || isCinemaMode) {
      map.scrollZoom.enable();
    } else {
      map.scrollZoom.disable();
    }
  }

  function updateExploreUi() {
    const btnExplore = $("#carte-btn-explore");
    const btnRefocus = $("#carte-btn-refocus");
    if (btnExplore) {
      btnExplore.classList.toggle("is-active", isFreeExplore);
      const desk = btnExplore.querySelector(".carte-label-desktop");
      const mob = btnExplore.querySelector(".carte-label-mobile");
      if (desk) desk.textContent = isFreeExplore ? "Libre" : "Explorer";
      if (mob) mob.textContent = isFreeExplore ? "Libre" : "Explorer";
    }
    if (btnRefocus) {
      btnRefocus.hidden = !isFreeExplore;
    }
    syncMapScrollZoom();
  }

  function setPlaying(play, opts = {}) {
    if (onShowRafId !== null) {
      cancelAnimationFrame(onShowRafId);
      onShowRafId = null;
    }
    isPlaying = Boolean(play);
    if (opts.userAction) {
      userPausedManually = !isPlaying;
    }
    const label = $("#carte-play-label");
    const icon = $("#carte-play-icon");
    if (label) label.textContent = isPlaying ? "Pause" : "Lecture";
    if (icon) icon.textContent = isPlaying ? "⏸" : "▶";

    if (isPlaying) {
      isFreeExplore = false;
      updateExploreUi();
      closeCityCard();
      if (currentStepIdx === STEPS.length - 1 && stepProgress >= 0.99) {
        goToStep(1, { instant: false, autoplay: true });
      } else {
        if (stepProgress >= 0.95) stepProgress = 0;
        ensureLoop();
      }
    }
  }

  function setCinemaMode(enable) {
    isCinemaMode = Boolean(enable);
    const panel = $("#panel-carte");
    const btn = $("#carte-btn-cinema");
    const desk = $("#carte-cinema-desktop");
    const mob = $("#carte-cinema-mobile");

    if (panel) {
      panel.classList.toggle("is-cinema", isCinemaMode);
    }
    if (btn) btn.classList.toggle("is-active", isCinemaMode);
    if (desk) desk.textContent = isCinemaMode ? "Quitter plein écran" : "Plein écran";
    if (mob) mob.textContent = isCinemaMode ? "Quitter" : "Plein écran";

    if (isCinemaMode && panel && panel.requestFullscreen && !document.fullscreenElement) {
      panel.requestFullscreen().catch(() => {});
    } else if (!isCinemaMode && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }

    syncMapScrollZoom();
    requestAnimationFrame(() => {
      measureViewport();
      if (useMapLibre && map) map.resize();
      renderAllLayers();
    });
  }

  function goToStep(stepNumber, opts = {}) {
    if (onShowRafId !== null) {
      cancelAnimationFrame(onShowRafId);
      onShowRafId = null;
    }
    const idx = clamp(Number(stepNumber) - 1, 0, STEPS.length - 1);
    const instant = Boolean(opts.instant);
    const hasExplicitProgress = typeof opts.progress === "number" && Number.isFinite(opts.progress);
    const fromAutoAdvance = Boolean(opts.fromAutoAdvance);
    const autoplay = Boolean(opts.autoplay);

    const prevPose = { ...mlPose };
    const prevIdx = currentStepIdx;
    closeCityCard();
    currentStepIdx = idx;
    isFreeExplore = false;
    updateExploreUi();

    const step = STEPS[currentStepIdx];
    const reduced = prefersReducedMotion();

    if (hasExplicitProgress) {
      stepProgress = clamp(opts.progress, 0, 1);
    } else if (instant || reduced) {
      stepProgress = 1;
    } else if (autoplay || fromAutoAdvance) {
      stepProgress = 0;
    } else {
      // Manual click on a step pill: show that generation cleanly with smooth camera glide!
      stepProgress = 1;
    }

    if (autoplay && !reduced) {
      isPlaying = true;
      userPausedManually = false;
      const label = $("#carte-play-label");
      const icon = $("#carte-play-icon");
      if (label) label.textContent = "Pause";
      if (icon) icon.textContent = "⏸";
    } else if (!fromAutoAdvance && !autoplay) {
      isPlaying = false;
      const label = $("#carte-play-label");
      const icon = $("#carte-play-icon");
      if (label) label.textContent = "Lecture";
      if (icon) icon.textContent = "▶";
    }

    if (useMapLibre && map) {
      const targetPose = evaluateStepCamera(currentStepIdx, stepProgress);
      const isSeamlessAdjacentAuto = fromAutoAdvance && idx === prevIdx + 1;
      const distDeg = Math.hypot(targetPose.lon - prevPose.lon, targetPose.lat - prevPose.lat);
      const dZoom = Math.abs(targetPose.zoom - prevPose.zoom);
      if (instant || reduced || hasExplicitProgress || isSeamlessAdjacentAuto || (distDeg < 0.05 && dZoom < 0.15)) {
        crossStepTransition = null;
        applyMapLibreCameraPose(targetPose);
      } else {
        const durMs = clamp(Math.round(850 + dZoom * 180 + distDeg * 55), 900, 1800);
        crossStepTransition = {
          fromPose: prevPose,
          startTs: performance.now(),
          durMs,
        };
      }
    } else {
      const targetCam = computeSvgCameraForBounds(step.bounds);
      if (instant || reduced || hasExplicitProgress) {
        svgCam = { ...targetCam };
        svgCamAnim = null;
      } else {
        svgCamAnim = {
          from: { ...svgCam },
          to: { ...targetCam },
          startTs: performance.now(),
          durMs: 950,
        };
      }
    }

    renderNarrativeFolio();
    renderAllLayers();
    if (isPlaying || crossStepTransition || svgCamAnim) ensureLoop();
  }

  function openCityCard(placeId) {
    const pl = placesById.get(placeId);
    if (!pl) return;
    selectedCityId = placeId;
    const card = $("#carte-city-card");
    const col = ROLE_COLORS[pl.role] || ROLE_COLORS.father;
    card.style.borderLeftColor = col.color;
    $("#carte-city-region").textContent = pl.region;
    $("#carte-city-name").textContent = pl.name;
    $("#carte-city-summary").textContent = pl.summary;

    const peopleHost = $("#carte-city-people");
    peopleHost.innerHTML = "";
    for (const pid of pl.personIds) {
      const p = personsById.get(pid);
      if (!p) continue;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "person-chip";
      chip.textContent = `${p.relation_short || p.relation_to_nicole} · ${p.short_name}`;
      chip.addEventListener("click", () => {
        if (openPersonDialogFn) openPersonDialogFn(p.id);
      });
      peopleHost.appendChild(chip);
    }
    card.hidden = false;
    renderAllLayers();
  }

  function closeCityCard() {
    selectedCityId = null;
    const card = $("#carte-city-card");
    if (card) card.hidden = true;
  }

  function enterFreeExplore() {
    if (!isFreeExplore) {
      isFreeExplore = true;
      setPlaying(false);
      crossStepTransition = null;
      svgCamAnim = null;
      updateExploreUi();
    }
  }

  function zoomMap(factor, anchorX = viewW / 2, anchorY = viewH / 2) {
    enterFreeExplore();
    if (useMapLibre && map) {
      const delta = factor > 1 ? 0.85 : -0.85;
      map.easeTo({ zoom: clamp(map.getZoom() + delta, 3.0, 15.0), duration: 260 });
      return;
    }
    const nextScale = clamp(svgCam.scale * factor, 0.24, 95);
    const worldX = (anchorX - viewW / 2) / svgCam.scale + svgCam.cx;
    const worldY = (anchorY - viewH / 2) / svgCam.scale + svgCam.cy;
    svgCam.scale = nextScale;
    svgCam.cx = worldX - (anchorX - viewW / 2) / svgCam.scale;
    svgCam.cy = worldY - (anchorY - viewH / 2) / svgCam.scale;
    renderAllLayers();
  }

  // ==================== MAPLIBRE INITIALIZATION & FALLBACK ====================

  function checkWebGLSupport() {
    if (window.location.protocol === "file:" || window.__CARTE_FORCE_SVG__) return false;
    if (typeof window.maplibregl === "undefined") return false;
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
        canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
      return Boolean(gl);
    } catch {
      return false;
    }
  }

  function activateFallbackSvg() {
    useMapLibre = false;
    mapStyleReady = false;
    const host = $("#carte-maplibre");
    const vp = $("#carte-viewport");
    if (host) host.hidden = true;
    if (vp) {
      vp.classList.remove("is-maplibre");
      vp.classList.remove("is-static-poster");
    }
    svgCam = computeSvgCameraForBounds(STEPS[currentStepIdx].bounds);
    renderAllLayers();
  }

  function initMapLibreIfPossible() {
    if (mapInitStarted) return;
    mapInitStarted = true;

    const host = $("#carte-maplibre");
    const vp = $("#carte-viewport");
    if (!host || !checkWebGLSupport()) {
      activateFallbackSvg();
      return;
    }

    try {
      useMapLibre = true;
      host.hidden = false;
      if (vp) vp.classList.add("is-maplibre");

      const initialPose = evaluateStepCamera(currentStepIdx, stepProgress);
      mlPose = { ...initialPose };

      map = new window.maplibregl.Map({
        container: host,
        style: buildHeritageStyle(),
        center: [initialPose.lon, initialPose.lat],
        zoom: initialPose.zoom,
        pitch: initialPose.pitch,
        bearing: initialPose.bearing,
        maxPitch: 45,
        minZoom: 3.0,
        maxZoom: 15.0,
        maxTileCacheSize: 240,
        maxTileCacheZoomLevels: 8,
        scrollZoom: false,
        attributionControl: { compact: true },
        preserveDrawingBuffer: true,
        fadeDuration: 150,
      });

      map.on("load", () => {
        mapStyleReady = true;
        if (vp) {
          vp.classList.remove("is-static-poster");
          vp.classList.add("is-maplibre-ready");
        }
        syncMapScrollZoom();
        const attrib = host.querySelector(".maplibregl-ctrl-attrib");
        if (attrib) attrib.classList.remove("maplibregl-compact-show");
        map.resize();
        renderAllLayers();
        if (isVisible && (isPlaying || crossStepTransition)) ensureLoop();
      });

      map.on("move", () => {
        if (isFreeExplore) {
          const c = map.getCenter();
          mlPose = {
            lon: c.lng,
            lat: c.lat,
            zoom: map.getZoom(),
            pitch: map.getPitch(),
            bearing: map.getBearing(),
          };
          renderAllLayers();
        }
      });

      map.on("dragstart", () => enterFreeExplore());
      map.on("wheel", () => {
        if (isFreeExplore || isCinemaMode) enterFreeExplore();
      });
      map.on("pitchstart", (e) => {
        if (e && e.originalEvent) enterFreeExplore();
      });
      map.on("rotatestart", (e) => {
        if (e && e.originalEvent) enterFreeExplore();
      });

      map.on("click", (e) => {
        if (e.originalEvent && e.originalEvent.target.closest(".carte-city-node, .carte-city-label-group")) return;
        if (selectedCityId) {
          closeCityCard();
          renderAllLayers();
        }
      });

      let fatalErrors = 0;
      map.on("error", (ev) => {
        const msg = String(ev?.error?.message || "");
        if (!mapStyleReady && (msg.includes("Failed to fetch") || msg.includes("NetworkError") || ++fatalErrors >= 4)) {
          try {
            map.remove();
          } catch {}
          map = null;
          activateFallbackSvg();
        }
      });
    } catch {
      map = null;
      activateFallbackSvg();
    }
  }

  // ==================== INTERACTIONS ====================

  function setupInteractions() {
    const vp = $("#carte-viewport");

    let dragging = false;
    let dragMoved = false;
    let startX = 0;
    let startY = 0;
    let startCx = 0;
    let startCy = 0;

    vp.addEventListener("pointerdown", (e) => {
      if (useMapLibre) return;
      if (e.target.closest("button, aside, .carte-city-node, .carte-city-label-group")) return;
      dragging = true;
      dragMoved = false;
      startX = e.clientX;
      startY = e.clientY;
      startCx = svgCam.cx;
      startCy = svgCam.cy;
      vp.classList.add("is-dragging");
      vp.setPointerCapture(e.pointerId);
    });

    vp.addEventListener("pointermove", (e) => {
      if (useMapLibre || !dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragMoved && Math.hypot(dx, dy) > 4) {
        dragMoved = true;
        enterFreeExplore();
      }
      if (dragMoved) {
        svgCam.cx = startCx - dx / svgCam.scale;
        svgCam.cy = startCy - dy / svgCam.scale;
        renderAllLayers();
      }
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      vp.classList.remove("is-dragging");
    };
    vp.addEventListener("pointerup", endDrag);
    vp.addEventListener("pointercancel", endDrag);

    vp.addEventListener("click", (e) => {
      if (useMapLibre) return;
      if (!dragMoved && !e.target.closest(".carte-city-card, .carte-city-node, .carte-city-label-group, button")) {
        closeCityCard();
        renderAllLayers();
      }
    });

    vp.addEventListener(
      "wheel",
      (e) => {
        if (useMapLibre) return;
        if (!isFreeExplore && !e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        const rect = vp.getBoundingClientRect();
        zoomMap(e.deltaY < 0 ? 1.18 : 1 / 1.18, e.clientX - rect.left, e.clientY - rect.top);
      },
      { passive: false }
    );

    $("#carte-zoom-in")?.addEventListener("click", () => zoomMap(1.4));
    $("#carte-zoom-out")?.addEventListener("click", () => zoomMap(1 / 1.4));
    $("#carte-btn-cinema")?.addEventListener("click", () => setCinemaMode(!isCinemaMode));

    document.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement && isCinemaMode) setCinemaMode(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isCinemaMode && !document.querySelector("dialog[open]")) {
        setCinemaMode(false);
      }
    });

    $("#carte-btn-explore")?.addEventListener("click", () => {
      isVisible = true;
      initMapLibreIfPossible();
      if (isFreeExplore) {
        goToStep(currentStepIdx + 1, { instant: false });
      } else {
        enterFreeExplore();
        if (useMapLibre && map) {
          if (map.getZoom() > 9.5) {
            map.easeTo({ center: [2.2, 46.8], zoom: 5.2, pitch: 12, bearing: 0, duration: 800 });
          } else {
            renderAllLayers();
          }
        } else {
          renderAllLayers();
        }
      }
    });

    $("#carte-btn-refocus")?.addEventListener("click", () => {
      goToStep(currentStepIdx + 1, { instant: false });
    });

    $("#carte-city-close")?.addEventListener("click", () => {
      closeCityCard();
      renderAllLayers();
    });

    $("#carte-btn-play")?.addEventListener("click", () => {
      isVisible = true;
      initMapLibreIfPossible();
      setPlaying(!isPlaying, { userAction: true });
    });

    $("#carte-btn-prev")?.addEventListener("click", () => {
      isVisible = true;
      initMapLibreIfPossible();
      if (currentStepIdx > 0) goToStep(currentStepIdx, { instant: false, autoplay: false });
    });

    $("#carte-btn-next")?.addEventListener("click", () => {
      isVisible = true;
      initMapLibreIfPossible();
      if (currentStepIdx < STEPS.length - 1) goToStep(currentStepIdx + 2, { instant: false, autoplay: false });
    });

    const slider = $("#carte-scrubber");
    slider?.addEventListener("input", () => {
      isVisible = true;
      initMapLibreIfPossible();
      setPlaying(false, { userAction: true });
      goToStep(Number(slider.value), { instant: true });
    });

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => {
        if (!isVisible) return;
        measureViewport();
        if (useMapLibre && map) {
          map.resize();
          if (!isFreeExplore && !crossStepTransition) {
            applyMapLibreCameraPose(evaluateStepCamera(currentStepIdx, stepProgress));
          }
        } else if (!isFreeExplore && !svgCamAnim) {
          svgCam = computeSvgCameraForBounds(STEPS[currentStepIdx].bounds);
        }
        renderAllLayers();
      });
      ro.observe(vp);
    }
  }

  function measureViewport() {
    const vp = $("#carte-viewport");
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      viewW = Math.round(rect.width);
      viewH = Math.round(rect.height);
      const svg = $("#carte-svg");
      svg.setAttribute("viewBox", `0 0 ${viewW} ${viewH}`);
    }
  }

  async function loadGeo() {
    if (window.CARTE_GEO_DATA) return window.CARTE_GEO_DATA;
    const resp = await fetch("data/carte-geo.json", { cache: "no-cache" });
    if (!resp.ok) throw new Error("Impossible de charger data/carte-geo.json");
    return resp.json();
  }

  async function init(ctx) {
    if (initialized) return;
    DATA = ctx.data;
    personsById = ctx.personsById;
    openPersonDialogFn = ctx.openPersonDialog;
    GEO = await loadGeo();

    placesById = new Map();
    for (const pl of PLACES) {
      const pt = projectLonLatToMerc(pl.lon, pl.lat);
      pl.mx = pt.x;
      pl.my = pt.y;
      placesById.set(pl.id, pl);
    }

    branchesById = new Map();
    for (const br of BRANCHES) {
      br.coords = buildBranchPolyline(br);
      branchesById.set(br.id, br);
    }

    buildSvgSkeleton();
    renderStepsStrip();
    renderNarrativeFolio();
    setupInteractions();
    syncSlider();
    measureViewport();
    initialized = true;
  }

  function preloadTiles() {
    if (!initialized || mapInitStarted) return;
    measureViewport();
    initMapLibreIfPossible();
  }

  function prepareStaticPreview() {
    if (!initialized || mapInitStarted) return;
    measureViewport();
    const vp = $("#carte-viewport");
    if (vp) vp.classList.add("is-static-poster");
    if (!hasAutoStartedOnce && !isPlaying) {
      stepProgress = 1;
      renderNarrativeFolio();
    }
  }

  function onEnterViewport() {
    if (!initialized) return;
    isVisible = true;
    measureViewport();
    initMapLibreIfPossible();
    if (useMapLibre && map) map.resize();
    if (!hasAutoStartedOnce && !userPausedManually && !isFreeExplore && !prefersReducedMotion()) {
      hasAutoStartedOnce = true;
      goToStep(1, { instant: false, autoplay: true });
    } else {
      renderAllLayers();
      if (isPlaying || crossStepTransition || svgCamAnim) ensureLoop();
    }
  }

  function onLeaveViewport() {
    if (isCinemaMode || performance.now() < showGraceUntil) return;
    isVisible = false;
    if (isPlaying) setPlaying(false);
    stopLoop();
  }

  function onShow(initialStep, initialFinale = false, opts = {}) {
    if (!initialized) return;
    isVisible = true;
    showGraceUntil = performance.now() + 1100;
    if (onShowRafId !== null) {
      cancelAnimationFrame(onShowRafId);
      onShowRafId = null;
    }
    onShowRafId = requestAnimationFrame(() => {
      onShowRafId = null;
      measureViewport();
      initMapLibreIfPossible();
      if (useMapLibre && map) map.resize();

      const targetStep = initialFinale ? 5 : initialStep || currentStepIdx + 1;
      const hasProgress = typeof opts.progress === "number" && Number.isFinite(opts.progress);
      const explicitInspect = Boolean(opts.explicitAct || initialFinale || hasProgress || opts.instant);
      const shouldAutoPlay = !explicitInspect && !prefersReducedMotion() && !userPausedManually;
      if (shouldAutoPlay) hasAutoStartedOnce = true;

      goToStep(targetStep, {
        instant: explicitInspect || prefersReducedMotion(),
        progress: hasProgress ? opts.progress : undefined,
        autoplay: shouldAutoPlay,
      });
      if (shouldAutoPlay || crossStepTransition || svgCamAnim) ensureLoop();
    });
  }

  function onHide() {
    isVisible = false;
    if (isCinemaMode) setCinemaMode(false);
    setPlaying(false);
    stopLoop();
  }

  window.NOUS_CARTE = {
    init,
    preloadTiles,
    prepareStaticPreview,
    onEnterViewport,
    onLeaveViewport,
    onShow,
    onHide,
    goToStep,
    goToAct: goToStep,
    setPlaying,
    setCinemaMode,
    openCityCard,
    getState: () => ({
      engine: useMapLibre ? "maplibre-2.5d" : "svg-fallback",
      mapStyleReady,
      currentStep: currentStepIdx + 1,
      currentAct: currentStepIdx + 1,
      stepCode: STEPS[currentStepIdx].code,
      stepProgress,
      totalSteps: STEPS.length,
      isPlaying,
      isVisible,
      isFreeExplore,
      isCinemaMode,
      viewW,
      viewH,
      pose: useMapLibre ? { ...mlPose } : { ...svgCam },
    }),
  };
})();
