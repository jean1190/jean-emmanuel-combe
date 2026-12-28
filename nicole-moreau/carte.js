/* Atlas Généalogique Progressif — « La Carte des origines » (G1 -> G5–G7)
 * MapLibre GL JS vector+relief cartography (local vendor/maplibre-gl.js, free keyless OpenFreeMap + Esri Shaded Relief)
 * with seamless offline Natural Earth SVG vector fallback (data/carte-geo.js).
 * 4 continuous zoom-out sequences with a 3-beat choreography (slow emergence -> brisk travel -> slow arrival reading),
 * showing ONLY the active sequence's arrival city labels (zero cross-generation label clutter)
 * and deterministic 2D anti-collision placement across all family viewports.
 * Single source of truth: data/arbre-nicole.json — zero invented facts, zero blinking.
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

  // Verified ancestral places (strictly from data/arbre-nicole.json)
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
      anchorDir: "n",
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
      anchorDir: "n",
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
      anchorDir: "sw",
      summary:
        "Ville natale de ton grand-père paternel Louis Désiré Moreau (1862), de Louis Moreau (1835), d’Antoine Hubert Moreau (1810) et de Marie Thérèse Pincebourde (1811). Berceau des vignerons Moreau et Valleran dès le XVIIIᵉ siècle.",
      personIds: [
        "louis-desire-moreau",
        "louis-moreau-1835",
        "marie-zoe-trou",
        "antoine-hubert-moreau",
        "marie-therese-pincebourde",
        "louis-moreau-1781",
        "honorine-valleran",
        "christophe-moreau",
        "marie-anne-crosnier",
        "germain-valleran",
        "marie-jeanne-leroux",
      ],
    },
    {
      id: "neuville-sur-oise",
      name: "Neuville-sur-Oise",
      shortName: "Neuville-sur-Oise",
      region: "Val-d’Oise (95) · Ancien hameau d’Éragny",
      lon: 2.0634,
      lat: 49.0172,
      role: "father",
      cluster: "vdo",
      anchorDir: "n",
      summary:
        "Ancien hameau d’Éragny blotti dans la boucle de l’Oise (devenu commune en 1869) : berceau des vignerons Trou, Davion, Mathière et Maillot (Marie Zoé Trou 1838, Jean François Trou 1797 et 1769, Marie Marguerite Davion 1778, Pierre Trou, Philippe Davion).",
      personIds: [
        "marie-zoe-trou",
        "jean-francois-trou-1797",
        "jean-francois-trou-1769",
        "marie-marguerite-davion",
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
      anchorDir: "n",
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
      lon: 2.0403,
      lat: 49.0107,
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
      lon: 3.7255,
      lat: 50.6949,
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

  // Outward genealogical branches: every split goes Father (blue) / Mother (carmine red) back to G7
  const BRANCHES = [
    // Sequence 1 (G1 -> G2): Villers-Cotterêts -> Father (Silly-la-Poterie, blue, ESE) & Mother (Varennes-lès-Nevers, red, SSW)
    {
      id: "g2-father-silly",
      from: "villers-cotterets",
      to: "silly-la-poterie",
      role: "father",
      step: 1,
      waypoints: [
        [3.0906, 49.2533],
        [3.165, 49.242],
        [3.195, 49.212],
        [3.1497, 49.1964],
      ],
    },
    {
      id: "g2-mother-varennes",
      from: "villers-cotterets",
      to: "varennes-les-nevers",
      role: "mother",
      step: 1,
      waypoints: [
        [3.0906, 49.2533],
        [2.84, 48.88],
        [2.84, 48.10],
        [2.98, 47.46],
        [3.1478, 47.0128],
      ],
    },
    // Sequence 2 (G2 -> G3): Silly -> Éragny (blue) & Ellezelles (red); Varennes -> Oran (twin blue & red across Mediterranean)
    {
      id: "g3-pat-father-eragny",
      from: "silly-la-poterie",
      to: "eragny",
      role: "father",
      step: 2,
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
      step: 2,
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
      step: 2,
      maritime: true,
      waypoints: [
        [3.1478, 47.0128],
        [2.58, 45.92],
        [3.08, 44.32],
        [3.48, 42.65],
        [2.88, 40.58],
        [1.62, 38.52],
        [0.30, 36.88],
        [-0.6331, 35.6969],
      ],
    },
    {
      id: "g3-mat-mother-oran",
      from: "varennes-les-nevers",
      to: "oran",
      role: "mother",
      step: 2,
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
    // Sequence 3 (G3 -> G4): Oran -> Tlemcen (blue, Judas Bentata) + calm bi-color hearths at Oran, Ellezelles, Éragny
    {
      id: "g4-oran-tlemcen",
      from: "oran",
      to: "tlemcen",
      role: "father",
      step: 3,
      waypoints: [
        [-0.6331, 35.6969],
        [-0.86, 35.47],
        [-1.10, 35.19],
        [-1.315, 34.8783],
      ],
    },
    // Sequence 3 (G4–G5, À la loupe): From Éragny -> Father Jean François Trou (blue, Neuville) & Mother Marie Jeanne Petit (red, Jouy-le-Moutier)
    {
      id: "g4-eragny-neuville",
      from: "eragny",
      to: "neuville-sur-oise",
      role: "father",
      step: 3,
      localRoot: true,
      waypoints: [
        [2.0914, 49.0178],
        [2.0782, 49.0205],
        [2.0634, 49.0172],
      ],
    },
    {
      id: "g5-eragny-jouy",
      from: "eragny",
      to: "jouy-le-moutier",
      role: "mother",
      step: 3,
      localRoot: true,
      waypoints: [
        [2.0914, 49.0178],
        [2.0755, 49.0110],
        [2.0568, 49.0092],
        [2.0403, 49.0107],
      ],
    },
    // Sequence 4 (G6–G7, À la loupe): Deep roots across the Oise (Cergy, Pontoise) & Hainaut hills (Lahamaide)
    {
      id: "g5-eragny-cergy",
      from: "eragny",
      to: "cergy",
      role: "father",
      step: 4,
      localRoot: true,
      waypoints: [
        [2.0914, 49.0178],
        [2.0788, 49.0298],
        [2.0631, 49.0361],
      ],
    },
    {
      id: "g5-eragny-pontoise",
      from: "eragny",
      to: "pontoise",
      role: "mother",
      step: 4,
      localRoot: true,
      waypoints: [
        [2.0914, 49.0178],
        [2.1012, 49.0342],
        [2.1008, 49.0510],
      ],
    },
    {
      id: "g5-ellezelles-lahamaide",
      from: "ellezelles",
      to: "lahamaide",
      role: "father",
      step: 4,
      localRoot: true,
      waypoints: [
        [3.6819, 50.7347],
        [3.7115, 50.7195],
        [3.7255, 50.6949],
      ],
    },
  ];

  // 4 Continuous Zoom-Out Sequences with 3-beat choreography:
  // Beat 1 (slow): origin / emerging red (mother) & blue (father) dots with names
  // Beat 2 (brisk): dots move to their birthplaces while camera smoothly zooms out
  // Beat 3 (slow): ONLY this sequence's arrival city names appear for comfortable reading
  const STEPS = [
    {
      index: 1,
      code: "1 · Tes parents",
      shortLabel: "1. Tes parents",
      eraLabel: "1946 → 1913 & 1925",
      odoYear: "1913 & 1925",
      odoYearIntro: "1946",
      odoPlace: "Villers-Cotterêts → Aisne · Nièvre",
      odoPlaceIntro: "Villers-Cotterêts",
      pillDesktopSub: "1913 – 1925",
      pillMobileSub: "1913 – 1925",
      accentRole: "nicole",
      title: "1 · De toi à tes parents",
      folioTitle: "De Villers-Cotterêts à tes parents : Aisne et Nièvre",
      kinship:
        "Tu nais le 31 décembre 1946 à Villers-Cotterêts ; deux points s’en détachent : en rouge ta mère Louise Serfati (Varennes-lès-Nevers, 1925) et en bleu ton père Jean Moreau (Silly-la-Poterie, 1913).",
      text: "La carte part de toi, Nicole Moreau, à Villers-Cotterêts, le 31 décembre 1946.\n\nDe ton point doré naissent deux branches : en rouge ta mère Louise Serfati, qui rejoint sa ville natale de Varennes-lès-Nevers (1925), et en bleu ton père Jean André Louis Moreau, qui rejoint Silly-la-Poterie tout près dans le Valois (1913).",
      roster: [
        { role: "nicole", label: "Nicole Moreau", place: "Villers-Cotterêts · 1946", personId: "nicole-moreau", desktopOnly: true },
        { role: "father", label: "Jean Moreau", place: "Silly-la-Poterie · 1913", mobilePlace: "Silly", personId: "jean-andre-louis-moreau" },
        { role: "mother", label: "Louise Serfati", place: "Varennes-lès-Nevers · 1925", mobilePlace: "Nevers", personId: "louise-serfati" },
      ],
      visiblePlaces: ["villers-cotterets", "silly-la-poterie", "varennes-les-nevers"],
      pastBranches: [],
      phases: { nicoleEnd: 0.04, introEnd: 0.36, moveStart: 0.36, moveEnd: 0.66, arriveStart: 0.66 },
      actors: [
        {
          id: "g2-mother",
          role: "mother",
          name: "Louise Serfati",
          shortName: "Louise Serfati",
          personId: "louise-serfati",
          fromPlace: "villers-cotterets",
          toPlace: "varennes-les-nevers",
          branchId: "g2-mother-varennes",
          emergePx: 30,
          emergeDir: "w",
          moveDir: "w",
          emergeStart: 0.04,
          emergeEnd: 0.11,
        },
        {
          id: "g2-father",
          role: "father",
          name: "Jean Moreau",
          shortName: "Jean Moreau",
          personId: "jean-andre-louis-moreau",
          fromPlace: "villers-cotterets",
          toPlace: "silly-la-poterie",
          branchId: "g2-father-silly",
          emergePx: 30,
          emergeDir: "e",
          moveDir: "e",
          emergeStart: 0.10,
          emergeEnd: 0.17,
        },
      ],
      foyerPairs: [],
      arrivalCities: [
        {
          placeId: "silly-la-poterie",
          title: "Silly-la-Poterie",
          sub: "Jean Moreau",
          role: "father",
          dir: "e",
          mobileDir: "e",
          fallbackDirs: ["e", "w", "ne", "se", "n", "nw", "sw", "s"],
        },
        {
          placeId: "varennes-les-nevers",
          title: "Varennes-lès-Nevers",
          sub: "Louise Serfati",
          role: "mother",
          dir: "w",
          mobileDir: "w",
        },
      ],
      hearthPlaces: [],
      deepRootPlaces: [],
      bounds: { minLon: 1.4, maxLon: 4.9, minLat: 46.55, maxLat: 49.75 },
      peopleIds: ["nicole-moreau", "jean-andre-louis-moreau", "louise-serfati"],
      durationMs: 11800,
    },
    {
      index: 2,
      code: "2 · Tes grands-parents",
      shortLabel: "2. Tes grands-parents",
      eraLabel: "1862 – 1885",
      odoYear: "1862 – 1885",
      odoPlace: "Belgique · Oise · Oran",
      pillDesktopSub: "1862 – 1885",
      pillMobileSub: "1862 – 1885",
      accentRole: "mother",
      title: "2 · Tes quatre grands-parents",
      folioTitle: "Tes quatre grands-parents : du Hainaut belge à Oran",
      kinship:
        "Depuis Silly-la-Poterie, Louis Désiré Moreau (bleu) rejoint Éragny-sur-Oise et Hortense Delabre (rouge) rejoint Ellezelles ; depuis Varennes-lès-Nevers, Élie Serfati (bleu) et Djohar Bentata (rouge) traversent la Méditerranée vers Oran.",
      text: "Le regard prend de la hauteur, de la Belgique jusqu’à la rive algérienne. Chaque parent se divise à son tour en deux branches.\n\nDepuis Silly-la-Poterie : en bleu vers Éragny-sur-Oise où naît ton grand-père paternel Louis Désiré Moreau (1862), et en rouge vers Ellezelles dans le Hainaut belge où naît ta grand-mère Hortense Delabre (1871).\n\nDepuis Varennes-lès-Nevers : deux courbes jumelles bleu et rouge traversent la Méditerranée jusqu’à Oran, où naissent tes grands-parents maternels Élie Serfati (1884) et Djohar Bentata (1885).",
      roster: [
        { role: "father", label: "Louis Désiré Moreau", mobileLabel: "Louis Moreau", place: "Éragny", personId: "louis-desire-moreau" },
        { role: "mother", label: "Hortense Delabre", mobileLabel: "Hortense", place: "Ellezelles", personId: "hortense-delabre" },
        { role: "father", label: "Élie Serfati", place: "Oran", personId: "elie-serfati" },
        { role: "mother", label: "Djohar Bentata", mobileLabel: "D. Bentata", place: "Oran", personId: "djohar-bentata" },
      ],
      visiblePlaces: ["villers-cotterets", "silly-la-poterie", "varennes-les-nevers", "eragny", "ellezelles", "oran"],
      pastBranches: ["g2-father-silly", "g2-mother-varennes"],
      phases: { introEnd: 0.40, moveStart: 0.40, moveEnd: 0.66, arriveStart: 0.66 },
      actors: [
        {
          id: "g3-pat-mother",
          role: "mother",
          name: "Hortense Delabre",
          shortName: "Hortense Delabre",
          personId: "hortense-delabre",
          fromPlace: "silly-la-poterie",
          toPlace: "ellezelles",
          branchId: "g3-pat-mother-ellezelles",
          emergePx: 24,
          emergeDir: "e",
          moveDir: "e",
          emergeStart: 0.04,
          emergeEnd: 0.11,
        },
        {
          id: "g3-pat-father",
          role: "father",
          name: "Louis Désiré Moreau",
          shortName: "Louis D. Moreau",
          personId: "louis-desire-moreau",
          fromPlace: "silly-la-poterie",
          toPlace: "eragny",
          branchId: "g3-pat-father-eragny",
          emergePx: 24,
          emergeDir: "w",
          moveDir: "w",
          emergeStart: 0.09,
          emergeEnd: 0.16,
        },
        {
          id: "g3-mat-mother",
          role: "mother",
          name: "Djohar Bentata",
          shortName: "Djohar Bentata",
          personId: "djohar-bentata",
          fromPlace: "varennes-les-nevers",
          toPlace: "oran",
          branchId: "g3-mat-mother-oran",
          emergePx: 24,
          emergeDir: "e",
          moveDir: "e",
          emergeStart: 0.14,
          emergeEnd: 0.21,
        },
        {
          id: "g3-mat-father",
          role: "father",
          name: "Élie Serfati",
          shortName: "Élie Serfati",
          personId: "elie-serfati",
          fromPlace: "varennes-les-nevers",
          toPlace: "oran",
          branchId: "g3-mat-father-oran",
          emergePx: 24,
          emergeDir: "w",
          moveDir: "w",
          emergeStart: 0.19,
          emergeEnd: 0.26,
        },
      ],
      foyerPairs: [],
      arrivalCities: [
        {
          placeId: "ellezelles",
          title: "Ellezelles",
          sub: "Hortense Delabre",
          role: "mother",
          dir: "n",
          mobileDir: "n",
        },
        {
          placeId: "eragny",
          title: "Éragny-sur-Oise",
          sub: "Louis Désiré Moreau",
          mobileSub: "Louis D. Moreau",
          role: "father",
          dir: "sw",
          mobileDir: "sw",
        },
        {
          placeId: "oran",
          title: "Oran",
          sub: "Élie Serfati & Djohar Bentata",
          mobileSub: "É. Serfati & D. Bentata",
          role: "both",
          dir: "e",
          mobileDir: "e",
        },
      ],
      hearthPlaces: [],
      deepRootPlaces: [],
      bounds: { minLon: -2.6, maxLon: 6.2, minLat: 34.4, maxLat: 51.8 },
      peopleIds: ["louis-desire-moreau", "hortense-delabre", "elie-serfati", "djohar-bentata"],
      durationMs: 11800,
    },
    {
      index: 3,
      code: "3 · Arrière-grands-parents",
      shortLabel: "3. Arrière-grands-parents",
      eraLabel: "1797 – 1862",
      odoYear: "1797 – 1862",
      odoPlace: "À la loupe · Oise & Hainaut",
      pillDesktopSub: "1797 – 1862",
      pillMobileSub: "1797 – 1862",
      accentRole: "father",
      splitMode: true,
      title: "3 · À la loupe : Val-d’Oise & Hainaut",
      folioTitle: "À la loupe : tes arrière-grands-parents et la 5ᵉ génération",
      kinship:
        "La carte zoome sur tes deux terroirs locaux : dans la boucle de l’Oise, la lignée s’étend d’Éragny vers Neuville-sur-Oise (Trou) et Jouy-le-Moutier (Petit) ; dans le Hainaut, Ellezelles (La Spilette) rassemble Delabre et Hardy ; en Algérie, Oran rejoint Tlemcen (Judas Bentata).",
      text: "Pour lire clairement ces générations très locales, la carte s’ouvre « à la loupe » sur deux bassins voisins de quelques kilomètres seulement.\n\nDans la boucle de l’Oise (Val-d’Oise), depuis Éragny-sur-Oise (Louis Moreau 1835, Antoine Hubert Moreau 1810, Marie Thérèse Pincebourde 1811), la branche s’étend à deux kilomètres vers le hameau de Neuville-sur-Oise (Marie Zoé Trou 1838, Jean François Trou 1797) puis traverse la rivière vers Jouy-le-Moutier (Marie Jeanne Petit 1799, à Glatigny).\n\nDans les collines du Hainaut belge, Vénérand Delabre (1821), Adèle Hardy (1834), Charles François Delabre, Jeanne Catherine Cornil et Marie Augustine Hardy (1806, au hameau de la Spilette) vivent tous à Ellezelles. Côté maternel, en Algérie (4ᵉ génération), Abraham Serfati, Messaouda Consani et Ricca Cohen sont à Oran, tandis que Judas Bentata naît à Tlemcen (vers 1857).",
      roster: [
        { role: "father", label: "Éragny & Neuville", mobileLabel: "Oise", place: "Moreau · Trou", mobilePlace: "Moreau & Trou", placeId: "neuville-sur-oise" },
        { role: "mother", label: "Jouy-le-Moutier", place: "Marie Jeanne Petit", placeId: "jouy-le-moutier", desktopOnly: true },
        { role: "both", label: "Ellezelles", mobileLabel: "Ellezelles", place: "Delabre · Hardy", mobilePlace: "Delabre", placeId: "ellezelles" },
        { role: "mother", label: "Oran & Tlemcen", place: "Serfati · Bentata", placeId: "tlemcen", desktopOnly: true },
      ],
      visiblePlaces: ["eragny", "neuville-sur-oise", "jouy-le-moutier", "ellezelles", "oran", "tlemcen"],
      pastBranches: [],
      phases: { introEnd: 0.14, moveStart: 0.14, moveEnd: 0.68, arriveStart: 0.68 },
      actors: [],
      foyerPairs: [],
      arrivalCities: [],
      hearthPlaces: [],
      deepRootPlaces: [],
      splitConfig: {
        oranieMode: "step3",
        sequencePhases: [
          {
            start: 0,
            end: 0.62,
            focus: "vdo",
            odoPlace: "Zoom 1 · Val-d’Oise (4ᵉ–5ᵉ gén.)",
            odoYear: "1797 – 1838",
            vdoBadge: "5ᵉ gén. · en cours",
            hainautBadge: "En attente",
          },
          {
            start: 0.62,
            end: 0.90,
            focus: "hainaut",
            odoPlace: "Zoom 2 · Belgique (4ᵉ–5ᵉ gén.)",
            odoYear: "1781 – 1834",
            vdoBadge: "5ᵉ gén. · établie",
            hainautBadge: "4ᵉ–5ᵉ gén. · en cours",
          },
          {
            start: 0.90,
            end: 1.01,
            focus: "both",
            odoPlace: "À la loupe · Oise & Belgique",
            odoYear: "1797 – 1862",
            vdoBadge: "4ᵉ–5ᵉ gén.",
            hainautBadge: "4ᵉ–5ᵉ gén.",
          },
        ],
        vdo: {
          pastBranches: [],
          hubPlaces: ["eragny"],
          hearthPlaces: [{ id: "eragny", startAt: 0 }],
          actors: [
            {
              id: "s3-vdo-neuville",
              role: "father",
              name: "Jean François Trou",
              shortName: "J.-F. Trou",
              personId: "jean-francois-trou-1797",
              branchId: "g4-eragny-neuville",
              toPlace: "neuville-sur-oise",
              emergeStart: 0.04,
              emergeEnd: 0.13,
              moveStart: 0.18,
              moveEnd: 0.46,
              preferredDir: "n",
              mobileDir: "n",
            },
            {
              id: "s3-vdo-jouy",
              role: "mother",
              name: "Marie Jeanne Petit",
              shortName: "M.-J. Petit",
              personId: "marie-jeanne-petit",
              branchId: "g5-eragny-jouy",
              toPlace: "jouy-le-moutier",
              emergeStart: 0.09,
              emergeEnd: 0.18,
              moveStart: 0.18,
              moveEnd: 0.48,
              preferredDir: "sw",
              mobileDir: "s",
            },
          ],
          labels: [
            {
              placeId: "eragny",
              title: "Éragny-sur-Oise",
              sub: "Moreau · Marie Zoé Trou",
              role: "both",
              dir: "e",
              mobileDir: "e",
              isNew: false,
              revealAfter: 0,
            },
            {
              placeId: "neuville-sur-oise",
              title: "Neuville-sur-Oise",
              sub: "Jean François Trou (1797)",
              role: "father",
              dir: "n",
              mobileDir: "n",
              isNew: true,
              revealAfter: 0.46,
            },
            {
              placeId: "jouy-le-moutier",
              title: "Jouy-le-Moutier",
              sub: "Marie Jeanne Petit (1799)",
              role: "mother",
              dir: "sw",
              mobileDir: "s",
              isNew: true,
              revealAfter: 0.48,
            },
          ],
        },
        hainaut: {
          pastBranches: [],
          hubPlaces: ["ellezelles"],
          hearthPlaces: [{ id: "ellezelles", startAt: 0.62, pulseWindow: [0.62, 0.86] }],
          actors: [],
          labels: [
            {
              placeId: "ellezelles",
              title: "Ellezelles",
              sub: "Delabre · Hardy · Cornil (4ᵉ–5ᵉ gén.)",
              role: "both",
              dir: "s",
              mobileDir: "e",
              isNew: false,
              revealAfter: 0,
            },
          ],
        },
      },
      bounds: { minLon: -3.0, maxLon: 6.2, minLat: 33.8, maxLat: 51.8 },
      peopleIds: [
        "louis-moreau-1835",
        "marie-zoe-trou",
        "antoine-hubert-moreau",
        "marie-therese-pincebourde",
        "jean-francois-trou-1797",
        "marie-jeanne-petit",
        "venerand-delabre",
        "adele-hardy",
        "charles-francois-delabre",
        "jeanne-catherine-cornil",
        "marie-augustine-hardy",
        "abraham-serfati",
        "messaouda-consani",
        "judas-bentata",
        "ricca-cohen",
      ],
      durationMs: 11200,
    },
    {
      index: 4,
      code: "4 · Les racines (1695)",
      shortLabel: "4. Les racines (1695)",
      eraLabel: "v. 1695 – 1784",
      odoYear: "v. 1695 – 1784",
      odoPlace: "À la loupe · 6ᵉ puis 7ᵉ gén.",
      pillDesktopSub: "v. 1695 – 1784",
      pillMobileSub: "vers 1695",
      accentRole: "nicole",
      splitMode: true,
      title: "4 · Les racines profondes",
      folioTitle: "Les racines profondes : 6ᵉ et 7ᵉ générations en Val-d’Oise et Belgique",
      kinship:
        "D’abord dans le Val-d’Oise (6ᵉ gén.) : Michel Pincebourde (bleu → Cergy) et Marie Thérèse Delaisse (rouge → Pontoise). Puis en Belgique (6ᵉ gén.) : Nicolas Delabre (bleu → Lahamaide) face à Élisabeth Lagneau (rouge à Ellezelles). Enfin, la 7ᵉ génération rassemble les 24 plus anciens ancêtres dès vers 1695.",
      text: "Pour lire clairement les 6ᵉ et 7ᵉ générations sans tout mélanger, les deux zooms s’animent l’un après l’autre, génération par génération.\n\n1. Zoom Val-d’Oise (6ᵉ génération, 1783–1784) : depuis Éragny-sur-Oise, deux branches franchissent l’Oise vers le nord — en bleu le père Michel Mellon Pincebourde vers Cergy (1784) et en rouge la mère Marie Thérèse Delaisse vers Pontoise (1783, fille du maître tailleur Louis Delaisse signataire du Cahier de doléances de 1789).\n\n2. Zoom Belgique (6ᵉ génération, v. 1725–1782) : depuis Ellezelles, la lignée paternelle bleue rejoint Lahamaide à 5 km au sud-est avec Nicolas François Delabre (v. 1734), tandis que les lignées maternelles Lagneau, Cornil, Carlier, Hardy et Taverne demeurent ancrées à Ellezelles.\n\n3. 7ᵉ génération (v. 1695–1760) : les foyers bleu et rouge s’illuminent sur les cinq villages de l’Oise (16 ancêtres sur 16 dès 1732) et les deux villages du Hainaut (8 ancêtres, dont Pierre Delabre & Marie Françoise Donfour à Lahamaide vers 1705 et le doyen Jean-Baptiste Cornil à Ellezelles vers 1695). Côté maternel, les archives d’Algérie s’arrêtent à la 4ᵉ génération (Oran & Tlemcen).",
      roster: [
        { role: "father", label: "Cergy & Pontoise", mobileLabel: "Oise", place: "Pincebourde · Delaisse", mobilePlace: "Cergy · Pontoise", placeId: "cergy" },
        { role: "father", label: "Lahamaide", mobileLabel: "Belgique", place: "Delabre · Donfour (v. 1705)", mobilePlace: "Lahamaide", placeId: "lahamaide" },
        { role: "mother", label: "Éragny · Neuville · Jouy", place: "16 ancêtres (7ᵉ gén.)", placeId: "eragny", desktopOnly: true },
        { role: "nicole", label: "Ellezelles", place: "Doyen Cornil (v. 1695)", placeId: "ellezelles", desktopOnly: true },
      ],
      visiblePlaces: [
        "eragny",
        "neuville-sur-oise",
        "jouy-le-moutier",
        "cergy",
        "pontoise",
        "ellezelles",
        "lahamaide",
        "oran",
        "tlemcen",
      ],
      pastBranches: [],
      phases: { introEnd: 0.16, moveStart: 0.16, moveEnd: 0.72, arriveStart: 0.72 },
      actors: [],
      deepRootBranches: [],
      foyerPairs: [],
      arrivalCities: [],
      hearthPlaces: [],
      deepRootPlaces: [],
      splitConfig: {
        oranieMode: "step4",
        sequencePhases: [
          {
            start: 0,
            end: 0.46,
            focus: "vdo",
            odoPlace: "Zoom 1 · Val-d’Oise (6ᵉ gén.)",
            odoYear: "1783 – 1784",
            vdoBadge: "6ᵉ gén. · en cours",
            hainautBadge: "Ensuite · 6ᵉ gén.",
          },
          {
            start: 0.46,
            end: 0.80,
            focus: "hainaut",
            odoPlace: "Zoom 2 · Belgique (6ᵉ gén.)",
            odoYear: "v. 1725 – 1782",
            vdoBadge: "6ᵉ gén. · établie",
            hainautBadge: "6ᵉ gén. · en cours",
          },
          {
            start: 0.80,
            end: 1.01,
            focus: "both",
            odoPlace: "7ᵉ gén. · 24 ancêtres (v. 1695)",
            odoYear: "v. 1695 – 1760",
            vdoBadge: "7ᵉ gén. · 16 ancêtres",
            hainautBadge: "7ᵉ gén. · dès v. 1695",
          },
        ],
        vdo: {
          pastBranches: ["g4-eragny-neuville", "g5-eragny-jouy"],
          hubPlaces: ["eragny", "neuville-sur-oise", "jouy-le-moutier"],
          hearthPlaces: [
            { id: "eragny", startAt: 0 },
            { id: "cergy", startAt: 0.80, pulseWindow: [0.80, 0.96] },
            { id: "pontoise", startAt: 0.80, pulseWindow: [0.80, 0.96] },
            { id: "neuville-sur-oise", startAt: 0.82 },
            { id: "jouy-le-moutier", startAt: 0.82 },
          ],
          actors: [
            {
              id: "s4-vdo-cergy",
              role: "father",
              name: "Michel Pincebourde",
              shortName: "M. Pincebourde",
              personId: "michel-mellon-pincebourde",
              branchId: "g5-eragny-cergy",
              toPlace: "cergy",
              emergeStart: 0.04,
              emergeEnd: 0.12,
              moveStart: 0.16,
              moveEnd: 0.34,
              preferredDir: "w",
              mobileDir: "w",
            },
            {
              id: "s4-vdo-pontoise",
              role: "mother",
              name: "M.-T. Delaisse",
              shortName: "M.-T. Delaisse",
              personId: "marie-therese-delaisse",
              branchId: "g5-eragny-pontoise",
              toPlace: "pontoise",
              emergeStart: 0.08,
              emergeEnd: 0.16,
              moveStart: 0.16,
              moveEnd: 0.34,
              preferredDir: "e",
              mobileDir: "e",
            },
          ],
          labels: [
            {
              placeId: "eragny",
              title: "Éragny-sur-Oise",
              sub: "Moreau · Valleran",
              role: "both",
              dir: "e",
              mobileDir: "e",
              isNew: false,
              revealAfter: 0,
            },
            {
              placeId: "cergy",
              title: "Cergy",
              sub: "Pincebourde · Simon",
              role: "father",
              dir: "w",
              mobileDir: "w",
              isNew: true,
              revealAfter: 0.34,
            },
            {
              placeId: "pontoise",
              title: "Pontoise",
              sub: "Delaisse (1789) · Lastier",
              role: "mother",
              dir: "e",
              mobileDir: "e",
              isNew: true,
              revealAfter: 0.34,
            },
          ],
        },
        hainaut: {
          pastBranches: [],
          hubPlaces: ["ellezelles"],
          hearthPlaces: [
            { id: "ellezelles", startAt: 0, pulseWindow: [0.48, 0.72] },
            { id: "lahamaide", startAt: 0.80, pulseWindow: [0.80, 0.96] },
          ],
          actors: [
            {
              id: "s4-hainaut-lahamaide",
              role: "father",
              name: "Nicolas Delabre",
              shortName: "N. Delabre",
              personId: "nicolas-francois-delabre",
              branchId: "g5-ellezelles-lahamaide",
              toPlace: "lahamaide",
              emergeStart: 0.48,
              emergeEnd: 0.56,
              moveStart: 0.58,
              moveEnd: 0.72,
              preferredDir: "e",
              mobileDir: "e",
            },
          ],
          labels: [
            {
              placeId: "ellezelles",
              title: "Ellezelles",
              sub: "Cornil (v. 1695) · Lagneau · Hardy",
              role: "both",
              dir: "n",
              mobileDir: "w",
              isNew: false,
              revealAfter: 0,
            },
            {
              placeId: "lahamaide",
              title: "Lahamaide",
              sub: "Delabre · Donfour (v. 1705)",
              role: "father",
              dir: "e",
              mobileDir: "e",
              isNew: true,
              revealAfter: 0.72,
            },
          ],
        },
      },
      bounds: { minLon: -3.1, maxLon: 6.4, minLat: 33.7, maxLat: 51.9 },
      peopleIds: [
        "michel-mellon-pincebourde",
        "marie-therese-delaisse",
        "louis-delaisse",
        "louis-moreau-1781",
        "honorine-valleran",
        "jean-francois-trou-1769",
        "marie-marguerite-davion",
        "jean-louis-petit",
        "marie-jeanne-naftel",
        "philippe-naftel",
        "jean-petit",
        "nicolas-francois-delabre",
        "pierre-delabre",
        "jean-baptiste-cornil",
        "jean-baptiste-cornil-pere",
      ],
      durationMs: 13600,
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

  // Synchronized Dual-Basin (« À la loupe ») state for Steps 3 & 4
  const LOCAL_BASINS = {
    vdo: {
      id: "vdo",
      panelSel: "#carte-panel-vdo",
      canvasSel: "#carte-canvas-vdo",
      mapHostSel: "#carte-maplibre-vdo",
      svgSel: "#carte-svg-vdo",
      scaleLabelSel: "#carte-scale-label-vdo",
      scaleTrackSel: "#carte-scale-track-vdo",
      bounds: { minLon: 2.032, maxLon: 2.114, minLat: 49.005, maxLat: 49.055 },
      oiseRiver: [
        [2.073, 48.995],
        [2.076, 49.004],
        [2.069, 49.011],
        [2.054, 49.012],
        [2.049, 49.019],
        [2.055, 49.027],
        [2.068, 49.031],
        [2.080, 49.026],
        [2.085, 49.020],
        [2.091, 49.028],
        [2.096, 49.039],
        [2.101, 49.048],
        [2.118, 49.059],
        [2.142, 49.067],
      ],
      seineRiver: [
        [1.995, 48.989],
        [2.032, 48.993],
        [2.073, 48.995],
        [2.106, 48.994],
        [2.145, 48.984],
      ],
      woods: [
        [[1.998, 49.004], [2.012, 49.000], [2.025, 49.006], [2.031, 49.015], [2.024, 49.024], [2.010, 49.026], [1.999, 49.017]],
        [[2.012, 49.039], [2.028, 49.038], [2.043, 49.043], [2.045, 49.052], [2.030, 49.056], [2.015, 49.051]],
        [[2.112, 49.031], [2.126, 49.028], [2.138, 49.035], [2.137, 49.045], [2.124, 49.049], [2.113, 49.042]],
      ],
      waterLabels: [
        { text: "L’Oise", lon: 2.074, lat: 49.0265, alwaysShow: true },
        { text: "La Seine", lon: 2.099, lat: 48.9915, alwaysShow: false },
      ],
      refLabels: [{ text: "Conflans", lon: 2.094, lat: 48.999 }],
    },
    hainaut: {
      id: "hainaut",
      panelSel: "#carte-panel-hainaut",
      canvasSel: "#carte-canvas-hainaut",
      mapHostSel: "#carte-maplibre-hainaut",
      svgSel: "#carte-svg-hainaut",
      scaleLabelSel: "#carte-scale-label-hainaut",
      scaleTrackSel: "#carte-scale-track-hainaut",
      bounds: { minLon: 3.638, maxLon: 3.772, minLat: 50.674, maxLat: 50.756 },
      hills: [
        { lon: 3.702, lat: 50.744, rLon: 0.036, rLat: 0.015 },
        { lon: 3.655, lat: 50.722, rLon: 0.028, rLat: 0.013 },
        { lon: 3.748, lat: 50.708, rLon: 0.032, rLat: 0.014 },
        { lon: 3.715, lat: 50.680, rLon: 0.030, rLat: 0.012 },
      ],
      woods: [
        [[3.694, 50.744], [3.708, 50.741], [3.722, 50.745], [3.725, 50.752], [3.712, 50.756], [3.698, 50.752]],
        [[3.642, 50.717], [3.654, 50.713], [3.664, 50.719], [3.663, 50.727], [3.650, 50.729], [3.641, 50.724]],
        [[3.738, 50.686], [3.751, 50.683], [3.761, 50.689], [3.760, 50.697], [3.747, 50.699], [3.737, 50.693]],
      ],
      borderLine: [
        [3.58, 50.748],
        [3.63, 50.749],
        [3.685, 50.751],
        [3.74, 50.753],
        [3.80, 50.750],
      ],
      streams: [
        [[3.722, 50.748], [3.705, 50.735], [3.688, 50.725], [3.662, 50.716], [3.635, 50.708]],
        [[3.712, 50.708], [3.728, 50.696], [3.746, 50.680], [3.768, 50.664]],
      ],
      refLabels: [
        { text: "Flobecq", lon: 3.756, lat: 50.736 },
        { text: "Flandre / Wallonie", lon: 3.748, lat: 50.753, isBorder: true },
      ],
    },
  };

  const splitPanels = {
    vdo: { id: "vdo", w: 460, h: 420, cam: null, map: null, mapInitStarted: false, mapReady: false },
    hainaut: { id: "hainaut", w: 460, h: 420, cam: null, map: null, mapInitStarted: false, mapReady: false },
  };
  const localVillageLayoutCache = new Map();
  const localActorDirCache = new Map();
  let splitRevealAnim = null; // { startTs, durMs } for smooth one-shot local reveal on manual click
  let lastOranieSig = "";

  let currentStepIdx = 0; // 0..3 (4 sequences)
  let isPlaying = false;
  let isFreeExplore = false;
  let isCinemaMode = false;
  let selectedCityId = null;

  // Timeline & camera animation state
  let viewW = 900;
  let viewH = 480;
  let stepProgress = 0; // 0..1 within active sequence (starts at 0: Nicole alone at Villers-Cotterêts)
  let lastFrameTs = 0;
  let rafId = null;

  // MapLibre camera state
  let mlPose = { lon: 3.0906, lat: 49.2533, zoom: 10.6, pitch: 18, bearing: 0 };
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

  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined) continue;
      node.setAttribute(k, String(v));
    }
    return node;
  }

  function getCurrentPhase(step = STEPS[currentStepIdx], u = stepProgress) {
    const ph = step.phases;
    if (prefersReducedMotion()) return "arrive";
    if (u < ph.introEnd) {
      if (step.index === 1 && u < ph.nicoleEnd) return "intro-nicole";
      return "intro-parents";
    }
    if (u < ph.moveEnd) return "move";
    return "arrive";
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
      const segSamples = 24;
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
      const N = 48;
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
    const M = 120;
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
    if (b <= a + 0.00005) return [];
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

  // ==================== MAPLIBRE HERITAGE STYLE ====================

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
            "text-opacity": 0.36,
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
  // Poses indexed 0..4:
  // 0 = Villers-Cotterêts close-up (start of Seq 1)
  // 1 = Aisne–Nièvre frame (end of Seq 1 / start of Seq 2)
  // 2 = Belgium–France–Oran frame (end of Seq 2 / start of Seq 3)
  // 3 = Belgium–France–Oran–Tlemcen frame (end of Seq 3 / start of Seq 4)
  // 4 = Grand panoramic 3-country frame (end of Seq 4)

  function getAnchorPose(anchorIdx) {
    const isMobile = viewW < 520;
    const isShort = viewH < 430;
    const zShort = isShort ? -0.22 : 0;

    if (anchorIdx === 0) {
      return {
        lon: 3.0906,
        lat: 49.2533,
        zoom: (isMobile ? 10.1 : 10.7) + zShort,
        pitch: 16,
        bearing: 0,
      };
    }
    if (anchorIdx === 1) {
      return {
        lon: isMobile ? 3.12 : 3.08,
        lat: isMobile ? 48.30 : 48.22,
        zoom: (isMobile ? 5.72 : 6.12) + zShort,
        pitch: 12,
        bearing: 0,
      };
    }
    if (anchorIdx === 2) {
      return {
        lon: isMobile ? 1.85 : 1.75,
        lat: isMobile ? 43.45 : 43.80,
        zoom: (isMobile ? 3.22 : 3.74) + zShort,
        pitch: 10,
        bearing: 0,
      };
    }
    if (anchorIdx === 3) {
      return {
        lon: isMobile ? 1.45 : 1.40,
        lat: isMobile ? 43.65 : 43.55,
        zoom: (isMobile ? 3.20 : 3.64) + zShort,
        pitch: 8,
        bearing: 0,
      };
    }
    return {
      lon: isMobile ? 1.42 : 1.38,
      lat: isMobile ? 43.65 : 43.55,
      zoom: (isMobile ? 3.16 : 3.58) + zShort,
      pitch: 8,
      bearing: 0,
    };
  }

  function interpolatePoseMercator(fromPose, toPose, f) {
    const t = clamp(f, 0, 1);
    const zoom = lerp(fromPose.zoom, toPose.zoom, t);
    const pitch = lerp(fromPose.pitch, toPose.pitch, t);
    const bearing = lerp(fromPose.bearing || 0, toPose.bearing || 0, t);

    // Weight geographic center by inverse scale (2^-zoom) so start anchors glide strictly
    // monotonically in screen space without ever flying off the top edge during zoom-out.
    const s0 = Math.pow(2, -fromPose.zoom);
    const s1 = Math.pow(2, -toPose.zoom);
    const s = Math.pow(2, -zoom);
    const centerT = Math.abs(s1 - s0) > 1e-7 ? clamp((s - s0) / (s1 - s0), 0, 1) : t;

    const lon = lerp(fromPose.lon, toPose.lon, centerT);
    const my = lerp(mercY(fromPose.lat), mercY(toPose.lat), centerT);
    const lat = ((2 * Math.atan(Math.exp(my)) - Math.PI / 2) * 180) / Math.PI;
    return { lon, lat, zoom, pitch, bearing };
  }

  function getMoveT(step, u) {
    if (prefersReducedMotion()) return 1;
    const ph = step.phases;
    if (u <= ph.moveStart) return 0;
    if (u >= ph.moveEnd) return 1;
    return easeInOutSine((u - ph.moveStart) / Math.max(0.01, ph.moveEnd - ph.moveStart));
  }

  function poseToSvgCam(pose) {
    if (!GEO || !GEO.projection) return { ...svgCam };
    const pt = projectLonLatToMerc(pose.lon, pose.lat);
    const pxPerRad = (512 * Math.pow(2, pose.zoom)) / (2 * Math.PI);
    const scale = clamp(pxPerRad / Math.max(1e-6, GEO.projection.scale), 0.24, 95);
    return { cx: pt.x, cy: pt.y, scale };
  }

  function evaluateStepCamera(stepIdx, u) {
    const step = STEPS[stepIdx];
    const startPose = getAnchorPose(stepIdx);
    const endPose = getAnchorPose(stepIdx + 1);
    const ph = step.phases;

    if (prefersReducedMotion() || u >= ph.moveEnd) {
      return { ...endPose };
    }
    if (u <= ph.moveStart) {
      // Calm, rock-steady reading frame during Beat 1 (slow emergence)
      return { ...startPose };
    }
    return interpolatePoseMercator(startPose, endPose, getMoveT(step, u));
  }

  function getActorEmergeBranchT(step, actor) {
    const br = branchesById.get(actor.branchId);
    if (!br || !br.coords || br.coords.length < 2) return 0.08;

    const compactMode = viewW < 520;
    const targetPx = (actor.emergePx || 26) * (compactMode ? 0.88 : 1.0);
    const startPose = getAnchorPose(step.index - 1);
    const endPose = getAnchorPose(step.index);

    const pxPerRad = (512 * Math.pow(2, startPose.zoom)) / (2 * Math.PI);
    const origin = br.coords[0];
    const originLonRad = (origin[0] * Math.PI) / 180;
    const originMercY = mercY(origin[1]);

    const distPxAt = (pt) => {
      const dx = ((pt[0] * Math.PI) / 180 - originLonRad) * pxPerRad;
      const dy = (originMercY - mercY(pt[1])) * pxPerRad;
      return Math.hypot(dx, dy);
    };

    let foundT = 1;
    let prevDist = 0;
    const n = br.coords.length - 1;
    for (let i = 1; i <= n; i++) {
      const d = distPxAt(br.coords[i]);
      if (d >= targetPx) {
        const frac = d > prevDist ? (targetPx - prevDist) / (d - prevDist) : 0;
        foundT = (i - 1 + clamp(frac, 0, 1)) / n;
        break;
      }
      prevDist = d;
    }

    // Cap t0 so scale-coupled curve progression t(f) stays strictly monotonic during zoom-out
    const rEnd = Math.pow(2, endPose.zoom - startPose.zoom);
    const maxMonoT = rEnd > 0.38 ? Math.min(0.35, (0.85 * rEnd) / Math.max(0.05, 1 + Math.log(rEnd))) : 0.35;
    return clamp(foundT, 0.0008, maxMonoT);
  }

  function getActorProgressT(step, actor, u) {
    if (prefersReducedMotion()) return 1;
    const ph = step.phases;
    if (u >= ph.moveEnd) return 1;
    const emergeT = clamp(
      (u - actor.emergeStart) / Math.max(0.01, actor.emergeEnd - actor.emergeStart),
      0,
      1
    );
    if (emergeT <= 0.001) return 0;

    const t0 = getActorEmergeBranchT(step, actor);
    if (u <= ph.moveStart) {
      return t0 * easeOutCubic(emergeT);
    }

    const f = getMoveT(step, u);
    const startPose = getAnchorPose(step.index - 1);
    const endPose = getAnchorPose(step.index);
    const rEnd = Math.pow(2, endPose.zoom - startPose.zoom);
    const r = Math.pow(rEnd, f);
    const t = (t0 * (1 - f) + rEnd * f) / Math.max(1e-6, r);
    return clamp(t, t0, 1);
  }

  // ==================== UPDATE MAPLIBRE GEOJSON SOURCES ====================

  let lastPastBranchSig = "";

  function updateMapLibreGeoSources() {
    if (!useMapLibre || !map || !mapStyleReady) return;

    const step = STEPS[currentStepIdx];
    const pastIds = isFreeExplore ? BRANCHES.map((b) => b.id) : step.pastBranches || [];
    const sig = `${isFreeExplore ? "free" : currentStepIdx}:${pastIds.join(",")}`;
    if (sig === lastPastBranchSig) return;
    lastPastBranchSig = sig;

    const pastFeatures = [];
    for (const bid of pastIds) {
      const br = branchesById.get(bid);
      if (!br || !br.coords || br.coords.length < 2) continue;
      const col = ROLE_COLORS[br.role] || ROLE_COLORS.father;
      pastFeatures.push({
        type: "Feature",
        properties: {
          color: col.color,
          width: br.localRoot ? 2.5 : 3.0,
          opacity: 0.78,
        },
        geometry: { type: "LineString", coordinates: br.coords },
      });
    }

    const setSrc = (id, features) => {
      const src = map.getSource(id);
      if (src) src.setData({ type: "FeatureCollection", features });
    };
    setSrc("nous-past-branches", pastFeatures);
    setSrc("nous-active-wake", []);
    setSrc("nous-active-branches", []);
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

    // Unified crisp 1:1 screen-space overlay layers
    svg.appendChild(svgEl("g", { id: "carte-active-branches-layer" }));
    svg.appendChild(svgEl("g", { id: "carte-waves-layer" }));
    svg.appendChild(svgEl("g", { id: "carte-cities-layer" }));
    svg.appendChild(svgEl("g", { id: "carte-tips-layer" }));
    svg.appendChild(svgEl("g", { id: "carte-labels-layer" }));
  }

  function computeSvgCameraForBounds(bounds) {
    const nw = projectLonLatToMerc(bounds.minLon, bounds.maxLat);
    const se = projectLonLatToMerc(bounds.maxLon, bounds.minLat);
    const bw = Math.max(1.2, Math.abs(se.x - nw.x));
    const bh = Math.max(1.2, Math.abs(se.y - nw.y));

    const isMobile = viewW < 520;
    const padLeft = isMobile ? 24 : 52;
    const padRight = isMobile ? 42 : 56;
    const padTop = isMobile ? 30 : 42;
    const padBottom = isMobile ? 30 : 42;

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
      // Local Valois / Forêt de Retz cartographic detail when zoomed into Villers-Cotterêts in offline SVG fallback
      if (k >= 2.8) {
        const localOp = clamp((k - 2.8) / 3.0, 0, 1);
        const valoisG = svgEl("g", { class: "carte-local-base-layer", opacity: localOp.toFixed(2) });
        const toScreenD = (coords, closed = false) => {
          const pts = coords.map(([lon, lat]) => {
            const sp = projectGeoToScreen(lon, lat);
            return `${sp.x.toFixed(1)},${sp.y.toFixed(1)}`;
          });
          return `M${pts.join(" L")}${closed ? " Z" : ""}`;
        };
        const retzMassifs = [
          [[2.98, 49.28], [3.04, 49.31], [3.13, 49.30], [3.18, 49.27], [3.14, 49.24], [3.06, 49.23], [2.99, 49.25]],
          [[3.02, 49.21], [3.10, 49.22], [3.14, 49.19], [3.08, 49.17], [3.01, 49.18]],
        ];
        for (const poly of retzMassifs) {
          valoisG.appendChild(svgEl("path", { class: "carte-local-wood", d: toScreenD(poly, true) }));
        }
        const localRivers = [
          [[2.94, 49.15], [3.02, 49.17], [3.11, 49.18], [3.18, 49.19], [3.26, 49.21]], // Vallée de l'Ourcq
          [[2.88, 49.26], [2.96, 49.25], [3.03, 49.24]], // Vallée de l'Automne
        ];
        for (const rv of localRivers) {
          const d = toScreenD(rv, false);
          valoisG.appendChild(svgEl("path", { class: "carte-local-river-halo", d, "stroke-width": "7" }));
          valoisG.appendChild(svgEl("path", { class: "carte-local-river", d, "stroke-width": "2.2" }));
        }
        const fPt = projectGeoToScreen(3.045, 49.295);
        if (fPt.x > 40 && fPt.x < viewW - 40 && fPt.y > 24 && fPt.y < viewH - 24) {
          const ft = svgEl("text", {
            class: "carte-local-ref-label",
            x: fPt.x.toFixed(1),
            y: fPt.y.toFixed(1),
            "text-anchor": "middle",
            "font-style": "italic",
          });
          ft.textContent = "Forêt de Retz";
          valoisG.appendChild(ft);
        }
        const rPt = projectGeoToScreen(3.06, 49.168);
        if (rPt.x > 40 && rPt.x < viewW - 40 && rPt.y > 24 && rPt.y < viewH - 24) {
          const rt = svgEl("text", {
            class: "carte-local-water-label",
            x: rPt.x.toFixed(1),
            y: rPt.y.toFixed(1),
            "text-anchor": "middle",
          });
          rt.textContent = "L’Ourcq";
          valoisG.appendChild(rt);
        }
        labelsHost.appendChild(valoisG);
      }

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
    const moveT = getMoveT(step, stepProgress);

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
          "stroke-width": br.localRoot ? "2.4" : "3.0",
          opacity: "0.78",
        })
      );
    }
  }

  function renderActiveBranchesSvg() {
    const activeHost = $("#carte-active-branches-layer");
    if (!activeHost) return;
    activeHost.innerHTML = "";
    if (isFreeExplore) return;

    const step = STEPS[currentStepIdx];
    const moveT = getMoveT(step, stepProgress);
    const activeSpecs = [];
    for (const actor of step.actors || []) {
      if (!actor.branchId) continue;
      const t = getActorProgressT(step, actor, stepProgress);
      if (t > 0.0001) activeSpecs.push({ bid: actor.branchId, t });
    }
    if (moveT > 0.005) {
      for (const bid of step.deepRootBranches || []) {
        activeSpecs.push({ bid, t: moveT });
      }
    }
    if (!activeSpecs.length) return;

    const travelWeight = clamp(moveT * 3, 0, 1);
    for (const spec of activeSpecs) {
      const br = branchesById.get(spec.bid);
      if (!br || !br.coords || br.coords.length < 2) continue;
      const sliced = sliceBranchCoords(br, 0, spec.t);
      if (sliced.length < 2) continue;

      const pts = sliced.map(([lon, lat]) => {
        const sp = projectGeoToScreen(lon, lat);
        return `${sp.x.toFixed(1)},${sp.y.toFixed(1)}`;
      });
      const d = `M${pts.join(" L")}`;
      const col = ROLE_COLORS[br.role] || ROLE_COLORS.father;

      // Soft luminous wake underneath the crisp active trajectory
      activeHost.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: col.glow,
          "stroke-width": (br.localRoot ? 6.8 : lerp(5.8, 8.6, travelWeight)).toFixed(1),
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          opacity: lerp(0.16, 0.28, travelWeight).toFixed(2),
        })
      );
      activeHost.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: col.color,
          "stroke-width": (br.localRoot ? 2.8 : lerp(2.8, 3.8, travelWeight)).toFixed(1),
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          opacity: lerp(0.88, 0.96, travelWeight).toFixed(2),
        })
      );
    }
  }

  // ==================== 2D ANTI-COLLISION PLACEMENT ENGINE ====================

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

  function overlapsAnyPlaced(rect, placedBoxes) {
    for (const b of placedBoxes) {
      const pad = b.isHud ? 2 : 4;
      if (boxesOverlap(rect, b, pad)) return true;
    }
    return false;
  }

  function getHudExclusionZones() {
    // Topbar holds odometer & toolbar outside the map! Inside the map we guard only the real rendered HUD controls.
    const isMobile = viewW < 520;
    const zones = [];
    const vp = $("#carte-viewport");
    const vpRect = vp ? vp.getBoundingClientRect() : null;

    const addElementZone = (el, fallbackRect) => {
      if (vpRect && el) {
        const st = window.getComputedStyle(el);
        if (st.display === "none" || st.visibility === "hidden") return;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          zones.push({
            x1: Math.max(0, r.left - vpRect.left),
            y1: Math.max(0, r.top - vpRect.top),
            x2: Math.min(viewW, r.right - vpRect.left),
            y2: Math.min(viewH, r.bottom - vpRect.top),
            isHud: true,
          });
          return;
        }
      }
      if (fallbackRect) zones.push({ ...fallbackRect, isHud: true });
    };

    addElementZone($(".carte-zoom-stack"), {
      x1: viewW - (isMobile ? 40 : 44),
      y1: isMobile ? 6 : 8,
      x2: viewW - (isMobile ? 6 : 8),
      y2: isMobile ? 70 : 75,
    });

    const attribEl = vp ? vp.querySelector(".maplibregl-ctrl-attrib") : null;
    if (attribEl) {
      addElementZone(attribEl, {
        x1: viewW - 36,
        y1: viewH - 36,
        x2: viewW - 4,
        y2: viewH - 4,
      });
    } else if (useMapLibre) {
      zones.push({
        x1: viewW - 36,
        y1: viewH - 36,
        x2: viewW - 4,
        y2: viewH - 4,
        isHud: true,
      });
    }

    if (!isMobile) {
      addElementZone($("#carte-scale-bar"), {
        x1: 10,
        y1: viewH - 42,
        x2: 128,
        y2: viewH - 8,
      });
    }
    return zones;
  }

  // Persistent anchor-lock cache with hysteresis so labels never flip/ping-pong across frames
  const labelAnchorCache = new Map();
  let labelCacheCtx = {
    stepIdx: -1,
    phaseGroup: "",
    isFreeExplore: false,
    viewW: 0,
    viewH: 0,
    lastProgress: -1,
  };

  function syncLabelAnchorCache(stepIdx, phase, freeExplore, progress) {
    const phaseGroup = freeExplore ? "free" : phase === "arrive" ? "arrive" : "active";
    const sizeChanged =
      Math.abs(viewW - labelCacheCtx.viewW) > 2 || Math.abs(viewH - labelCacheCtx.viewH) > 2;
    const stepChanged = stepIdx !== labelCacheCtx.stepIdx;
    const modeChanged = freeExplore !== labelCacheCtx.isFreeExplore;
    const phaseGroupChanged = phaseGroup !== labelCacheCtx.phaseGroup;
    const rewound = !freeExplore && labelCacheCtx.lastProgress >= 0 && progress < labelCacheCtx.lastProgress - 0.04;

    if (sizeChanged || stepChanged || modeChanged || phaseGroupChanged || rewound) {
      labelAnchorCache.clear();
    }
    labelCacheCtx = {
      stepIdx,
      phaseGroup,
      isFreeExplore: freeExplore,
      viewW,
      viewH,
      lastProgress: progress,
    };
  }

  function rawRectForDirection(ax, ay, boxW, boxH, dir, offset, nudgeX = 0, nudgeY = 0) {
    let x1;
    let y1;
    if (dir === "n") {
      x1 = ax - boxW / 2;
      y1 = ay - offset - boxH;
    } else if (dir === "s") {
      x1 = ax - boxW / 2;
      y1 = ay + offset;
    } else if (dir === "e") {
      x1 = ax + offset;
      y1 = ay - boxH / 2;
    } else if (dir === "w") {
      x1 = ax - offset - boxW;
      y1 = ay - boxH / 2;
    } else if (dir === "ne") {
      x1 = ax + offset;
      y1 = ay - offset - boxH + 2;
    } else if (dir === "nw") {
      x1 = ax - offset - boxW;
      y1 = ay - offset - boxH + 2;
    } else if (dir === "se") {
      x1 = ax + offset;
      y1 = ay + offset - 2;
    } else {
      // "sw"
      x1 = ax - offset - boxW;
      y1 = ay + offset - 2;
    }
    x1 += nudgeX;
    y1 += nudgeY;
    const margin = 8;
    const cx1 = clamp(x1, margin, Math.max(margin, viewW - boxW - margin));
    const cy1 = clamp(y1, margin, Math.max(margin, viewH - boxH - margin));
    return {
      x1: cx1,
      y1: cy1,
      x2: cx1 + boxW,
      y2: cy1 + boxH,
      dir,
      offset,
      nudgeX,
      nudgeY,
      clampShift: Math.hypot(cx1 - x1, cy1 - y1),
      clampShiftY: Math.abs(cy1 - y1),
    };
  }

  function rectForDirection(ax, ay, boxW, boxH, dir, offset) {
    return rawRectForDirection(ax, ay, boxW, boxH, dir, offset, 0, 0);
  }

  const DIR_FALLBACKS = {
    n: ["n", "nw", "ne", "w", "e", "sw", "se", "s"],
    s: ["s", "sw", "se", "w", "e", "nw", "ne", "n"],
    e: ["e", "ne", "se", "n", "s", "nw", "sw", "w"],
    w: ["w", "nw", "sw", "n", "s", "ne", "se", "e"],
    ne: ["ne", "e", "n", "se", "nw", "s", "w", "sw"],
    nw: ["nw", "w", "n", "sw", "ne", "s", "e", "se"],
    se: ["se", "e", "s", "ne", "sw", "n", "w", "nw"],
    sw: ["sw", "w", "s", "nw", "se", "n", "e", "ne"],
  };

  function rectCoversPoint(rect, px, py, pad) {
    return px >= rect.x1 - pad && px <= rect.x2 + pad && py >= rect.y1 - pad && py <= rect.y2 + pad;
  }

  function evaluateLabelCandidate(rect, ax, ay, placedBoxes, activeDots) {
    const boxConflict = overlapsAnyPlaced(rect, placedBoxes);
    const ownDotConflict = rectCoversPoint(rect, ax, ay, 5.5);
    let otherDotCount = 0;
    for (const d of activeDots || []) {
      if (Math.hypot(d.x - ax, d.y - ay) < 1.5) continue;
      if (rectCoversPoint(rect, d.x, d.y, 4)) otherDotCount += 1;
    }
    return { boxConflict, ownDotConflict, otherDotCount };
  }

  function sameSideNudgesForDir(dir) {
    if (dir === "e" || dir === "w") {
      return [
        [0, 0],
        [0, 8],
        [0, -8],
        [0, 16],
        [0, -16],
        [0, 24],
        [0, -24],
      ];
    }
    if (dir === "n" || dir === "s") {
      return [
        [0, 0],
        [10, 0],
        [-10, 0],
        [20, 0],
        [-20, 0],
      ];
    }
    return [
      [0, 0],
      [0, 8],
      [0, -8],
      [0, 16],
    ];
  }

  function projectPointForLookahead(lon, lat, pose) {
    const pxPerRad = (512 * Math.pow(2, pose.zoom)) / (2 * Math.PI);
    const dx = (((lon - pose.lon) * Math.PI) / 180) * pxPerRad;
    const dy = (mercY(pose.lat) - mercY(lat)) * pxPerRad;
    const pitchRad = useMapLibre && map ? ((pose.pitch || 0) * Math.PI) / 180 : 0;
    const cosP = Math.cos(pitchRad);
    return { x: viewW / 2 + dx, y: viewH / 2 + dy * cosP };
  }

  function computeActorFlightClearance(actor, step, boxW, boxH, dir, offset, hudZones, peerLocks) {
    if (!actor || !step || !actor.branchId) return 0;
    const br = branchesById.get(actor.branchId);
    if (!br || !br.coords || br.coords.length < 2) return 0;
    const ph = step.phases;
    const sampleUs = [stepProgress];
    if (actor.emergeEnd && actor.emergeEnd > stepProgress + 0.005) {
      sampleUs.push(lerp(stepProgress, actor.emergeEnd, 0.5), actor.emergeEnd);
    }
    const nFlight = 15;
    for (let i = 0; i <= nFlight; i++) {
      const su = lerp(ph.moveStart, ph.moveEnd, i / nFlight);
      if (su >= stepProgress - 0.001) sampleUs.push(su);
    }

    let penalty = 0;
    for (const su of sampleUs) {
      const t = getActorProgressT(step, actor, su);
      const pt = sampleBranchAtT(br, t);
      const pose = evaluateStepCamera(step.index - 1, su);
      const sp = projectPointForLookahead(pt.lon, pt.lat, pose);
      const r = rawRectForDirection(sp.x, sp.y, boxW, boxH, dir, offset, 0, 0);

      // Penalize clamping onto own dot (edge squeeze), heavy vertical clamping (which causes jump), or hitting HUD controls
      if (rectCoversPoint(r, sp.x, sp.y, 5.5)) penalty += 50;
      if (r.clampShiftY > 12) penalty += Math.min(28, (r.clampShiftY - 12) * 1.2);
      for (const hz of hudZones) {
        if (boxesOverlap(r, hz, 1)) penalty += 30;
      }

      // Check against already-locked sibling actors along the same flight timeline
      for (const peer of peerLocks || []) {
        if (su < (peer.actor.emergeStart || 0)) continue;
        const pBr = branchesById.get(peer.actor.branchId);
        if (!pBr) continue;
        const pT = getActorProgressT(step, peer.actor, su);
        const pPt = sampleBranchAtT(pBr, pT);
        const pSp = projectPointForLookahead(pPt.lon, pPt.lat, pose);
        const pRect = rawRectForDirection(pSp.x, pSp.y, peer.boxW, peer.boxH, peer.dir, peer.offset, 0, 0);
        if (boxesOverlap(r, pRect, 4)) penalty += 35;
        if (rectCoversPoint(r, pSp.x, pSp.y, 4.5)) penalty += 8;
      }
    }
    return penalty;
  }

  function placeNonOverlappingBox(ax, ay, boxW, boxH, preferredDir, baseOffset, placedBoxes, activeDots, opts = {}) {
    const labelKey = opts.labelKey || null;
    const hudZones = placedBoxes.filter((b) => b.isHud);
    const prev = labelKey ? labelAnchorCache.get(labelKey) : null;

    // 1. Anchor-lock hysteresis: stay on the locked side whenever possible (including small same-side nudges)
    if (prev) {
      const direct = rawRectForDirection(ax, ay, boxW, boxH, prev.dir, prev.offset, 0, 0);
      const directEv = evaluateLabelCandidate(direct, ax, ay, placedBoxes, activeDots);
      if (!directEv.boxConflict && !directEv.ownDotConflict) {
        return direct;
      }
      for (const [nx, ny] of sameSideNudgesForDir(prev.dir)) {
        if (nx === 0 && ny === 0) continue;
        const cand = rawRectForDirection(ax, ay, boxW, boxH, prev.dir, prev.offset, nx, ny);
        const ev = evaluateLabelCandidate(cand, ax, ay, placedBoxes, activeDots);
        if (!ev.boxConflict && !ev.ownDotConflict) {
          return cand;
        }
      }
    }

    // 2. Choose direction order: from locked dir if switching under hard conflict (angular proximity),
    // or from custom/preferred fallbacks on first placement.
    const dirs = prev
      ? DIR_FALLBACKS[prev.dir] || DIR_FALLBACKS.e
      : opts.fallbackDirs || DIR_FALLBACKS[preferredDir] || DIR_FALLBACKS.e;
    const offsets = [baseOffset, baseOffset + 12, baseOffset + 24];

    // Collect already-locked peer actors in this step so first placement avoids future pairwise collisions
    const peerLocks = [];
    if (!prev && opts.actor && opts.step) {
      for (const a of opts.step.actors || []) {
        if (a.id === opts.actor.id) continue;
        const pLock = labelAnchorCache.get(`actor:${a.id}`);
        if (pLock && pLock.boxW) {
          peerLocks.push({ actor: a, dir: pLock.dir, offset: pLock.offset, boxW: pLock.boxW, boxH: pLock.boxH });
        }
      }
    }

    // On first placement for a moving actor, prefer directions that remain clear of static HUD/edges/peers across flight
    let bestCand = null;
    let bestScore = Infinity;

    for (let oi = 0; oi < offsets.length; oi++) {
      const dist = offsets[oi];
      for (let di = 0; di < dirs.length; di++) {
        const dir = dirs[di];
        const rect = rawRectForDirection(ax, ay, boxW, boxH, dir, dist, 0, 0);
        const ev = evaluateLabelCandidate(rect, ax, ay, placedBoxes, activeDots);
        if (ev.boxConflict || ev.ownDotConflict) continue;

        let score = oi * 25 + di * 3 + ev.otherDotCount * 35 + Math.min(8, rect.clampShift * 0.2);
        if (opts.actor && opts.step) {
          score += computeActorFlightClearance(opts.actor, opts.step, boxW, boxH, dir, dist, hudZones, peerLocks);
        }
        if (score < bestScore) {
          bestScore = score;
          bestCand = rect;
          if (score === 0) break;
        }
      }
      if (bestCand && bestScore < 6) break;
    }

    if (bestCand) {
      if (labelKey) labelAnchorCache.set(labelKey, { dir: bestCand.dir, offset: bestCand.offset, boxW, boxH });
      return bestCand;
    }

    // 3. Fallback radial search around anchor to guarantee zero label overlap even on extreme narrow viewports
    const baseDir = prev ? prev.dir : preferredDir;
    const base = rawRectForDirection(ax, ay, boxW, boxH, baseDir, baseOffset, 0, 0);
    for (let step = 10; step <= 140; step += 10) {
      for (const [dx, dy] of [
        [0, -step],
        [0, step],
        [-step, 0],
        [step, 0],
        [-step, -step],
        [step, -step],
        [-step, step],
        [step, step],
      ]) {
        const x1 = clamp(base.x1 + dx, 8, Math.max(8, viewW - boxW - 8));
        const y1 = clamp(base.y1 + dy, 8, Math.max(8, viewH - boxH - 8));
        const cand = { x1, y1, x2: x1 + boxW, y2: y1 + boxH, dir: baseDir, offset: baseOffset };
        if (!overlapsAnyPlaced(cand, placedBoxes) && !rectCoversPoint(cand, ax, ay, 5.5)) {
          if (labelKey) labelAnchorCache.set(labelKey, { dir: baseDir, offset: baseOffset, boxW, boxH });
          return cand;
        }
      }
    }
    if (labelKey) labelAnchorCache.set(labelKey, { dir: baseDir, offset: baseOffset, boxW, boxH });
    return base;
  }

  function appendLeaderIfFar(host, ax, ay, rect, color, opacity = 0.72) {
    const cx = clamp(ax, rect.x1, rect.x2);
    const cy = clamp(ay, rect.y1, rect.y2);
    const dist = Math.hypot(cx - ax, cy - ay);
    if (dist < 14) return;
    host.appendChild(
      svgEl("line", {
        class: "carte-leader-line",
        x1: ax.toFixed(1),
        y1: ay.toFixed(1),
        x2: cx.toFixed(1),
        y2: cy.toFixed(1),
        stroke: color || "#6b563c",
        opacity: opacity.toFixed(2),
      })
    );
  }

  let textMeasureCtx = null;
  function measureTextWidth(text, fontSize, isBold = true, isSerif = false) {
    const str = String(text || "");
    if (!str) return 0;
    if (!textMeasureCtx && typeof document !== "undefined") {
      try {
        const c = document.createElement("canvas");
        textMeasureCtx = c.getContext("2d");
      } catch {
        textMeasureCtx = null;
      }
    }
    if (textMeasureCtx) {
      const weight = isBold ? "700" : "600";
      const family = isSerif
        ? '"Fraunces", Georgia, "Liberation Serif", serif'
        : '"Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      textMeasureCtx.font = `${weight} ${fontSize}px ${family}`;
      return Math.ceil(textMeasureCtx.measureText(str).width) + 2;
    }
    const factor = isBold ? 0.56 : 0.52;
    return Math.ceil(str.length * fontSize * factor);
  }

  // ==================== 3-BEAT CHOREOGRAPHY: WAVES, HEARTHS, DOTS & LABELS ====================

  function renderWavesHearthsAndActors() {
    const wavesHost = $("#carte-waves-layer");
    const citiesHost = $("#carte-cities-layer");
    const tipsHost = $("#carte-tips-layer");
    const labelsHost = $("#carte-labels-layer");
    if (!wavesHost || !citiesHost || !tipsHost || !labelsHost) return;

    wavesHost.innerHTML = "";
    citiesHost.innerHTML = "";
    tipsHost.innerHTML = "";
    labelsHost.innerHTML = "";

    const step = STEPS[currentStepIdx];
    const reduced = prefersReducedMotion();
    const compactMode = viewW < 520;
    const ph = step.phases;
    const moveT = getMoveT(step, stepProgress);
    const arrived = reduced || stepProgress >= ph.arriveStart;

    // Measure local cluster spreads
    const eragnyPt = projectGeoToScreen(placesById.get("eragny").lon, placesById.get("eragny").lat);
    const pontoisePt = projectGeoToScreen(placesById.get("pontoise").lon, placesById.get("pontoise").lat);
    const vdoSpreadPx = Math.hypot(eragnyPt.x - pontoisePt.x, eragnyPt.y - pontoisePt.y);

    const ellezPt = projectGeoToScreen(placesById.get("ellezelles").lon, placesById.get("ellezelles").lat);
    const lahaPt = projectGeoToScreen(placesById.get("lahamaide").lon, placesById.get("lahamaide").lat);
    const hainautSpreadPx = Math.hypot(ellezPt.x - lahaPt.x, ellezPt.y - lahaPt.y);

    // 1. Calm bi-color (blue/red) local hearth rings for Seq 3 & Seq 4
    if (!isFreeExplore && step.hearthPlaces && step.hearthPlaces.length) {
      const hearthProgress =
        step.index === 3 ? (reduced ? 1 : moveT) : step.index === 4 ? 1 : 0;
      if (hearthProgress > 0.02) {
        for (const pid of step.hearthPlaces) {
          const pl = placesById.get(pid);
          if (!pl) continue;
          const sp = projectGeoToScreen(pl.lon, pl.lat);
          if (sp.x < -25 || sp.x > viewW + 25 || sp.y < -25 || sp.y > viewH + 25) continue;
          const r = lerp(8, 13.5, hearthProgress);
          const op = (0.82 * hearthProgress).toFixed(2);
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
    }

    // 2. Seq 4 panoramic deep-root fan around Éragny (Cergy, Pontoise, Jouy) & Ellezelles (Lahamaide)
    if (!isFreeExplore && step.index === 4 && moveT > 0.01 && vdoSpreadPx < 16) {
      const er = placesById.get("eragny");
      const esp = projectGeoToScreen(er.lon, er.lat);
      const rays = [
        { dx: -24, dy: -16, col: ROLE_COLORS.father.color }, // Cergy (bleu)
        { dx: 14, dy: -24, col: ROLE_COLORS.mother.color }, // Pontoise (rouge)
        { dx: -23, dy: 17, col: ROLE_COLORS.mother.color }, // Jouy-le-Moutier (rouge)
      ];
      for (const ray of rays) {
        const tx = esp.x + ray.dx * moveT;
        const ty = esp.y + ray.dy * moveT;
        wavesHost.appendChild(
          svgEl("line", {
            x1: esp.x.toFixed(1),
            y1: esp.y.toFixed(1),
            x2: tx.toFixed(1),
            y2: ty.toFixed(1),
            stroke: ray.col,
            "stroke-width": "2.4",
            "stroke-linecap": "round",
            opacity: (0.94 * moveT).toFixed(2),
          })
        );
        tipsHost.appendChild(
          svgEl("circle", {
            cx: tx.toFixed(1),
            cy: ty.toFixed(1),
            r: moveT < 1 ? "4.6" : "3.6",
            fill: ray.col,
            stroke: "#fffdf9",
            "stroke-width": "1.6",
            opacity: moveT.toFixed(2),
          })
        );
      }

      const el = placesById.get("ellezelles");
      const elsp = projectGeoToScreen(el.lon, el.lat);
      const htx = elsp.x + 23 * moveT;
      const hty = elsp.y + 15 * moveT;
      wavesHost.appendChild(
        svgEl("line", {
          x1: elsp.x.toFixed(1),
          y1: elsp.y.toFixed(1),
          x2: htx.toFixed(1),
          y2: hty.toFixed(1),
          stroke: ROLE_COLORS.father.color,
          "stroke-width": "2.4",
          "stroke-linecap": "round",
          opacity: (0.94 * moveT).toFixed(2),
        })
      );
      tipsHost.appendChild(
        svgEl("circle", {
          cx: htx.toFixed(1),
          cy: hty.toFixed(1),
          r: moveT < 1 ? "4.6" : "3.6",
          fill: ROLE_COLORS.father.color,
          stroke: "#fffdf9",
          "stroke-width": "1.6",
          opacity: moveT.toFixed(2),
        })
      );
    }

    // 3. Render clickable city dots / Nicole gold star
    const activeTargetSet = new Set([
      ...(step.actors || []).map((a) => a.toPlace),
      ...(step.deepRootBranches || []).map((bid) => branchesById.get(bid)?.to).filter(Boolean),
    ]);
    const visibleIds = new Set(isFreeExplore ? PLACES.map((p) => p.id) : step.visiblePlaces || []);

    const visibleItems = [];
    const activeDots = [];

    for (const pl of PLACES) {
      if (!visibleIds.has(pl.id)) continue;
      if (!isFreeExplore && activeTargetSet.has(pl.id) && !arrived) continue;
      const sp = projectGeoToScreen(pl.lon, pl.lat);
      if (sp.x < -14 || sp.x > viewW + 14 || sp.y < -14 || sp.y > viewH + 14) continue;
      visibleItems.push({ pl, sx: sp.x, sy: sp.y });
      activeDots.push({ x: sp.x, y: sp.y });
    }

    for (const { pl, sx, sy } of visibleItems) {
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
        const r = 6.2;
        g.appendChild(svgEl("circle", { cx: sx.toFixed(1), cy: sy.toFixed(1), r: String(r + 1.8), fill: "#fffdf9" }));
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

      citiesHost.appendChild(g);
    }

    // 4. One-shot discreet arrival wave when points reach their birthplaces (Beat 3 start)
    if (!isFreeExplore && !reduced && isPlaying && stepProgress >= ph.arriveStart) {
      const waveT = (stepProgress - ph.arriveStart) / 0.12;
      if (waveT >= 0 && waveT <= 1) {
        const waved = new Set();
        for (const ac of step.arrivalCities || []) {
          if (waved.has(ac.placeId)) continue;
          waved.add(ac.placeId);
          const pl = placesById.get(ac.placeId);
          if (!pl) continue;
          const sp = projectGeoToScreen(pl.lon, pl.lat);
          const col = ROLE_COLORS[ac.role] || ROLE_COLORS.both;
          wavesHost.appendChild(
            svgEl("circle", {
              class: "carte-arrival-wave",
              cx: sp.x.toFixed(1),
              cy: sp.y.toFixed(1),
              r: lerp(7, 23, easeOutCubic(waveT)).toFixed(1),
              stroke: col.color,
              "stroke-width": "2.2",
              opacity: Math.max(0, (1 - waveT) * 0.6).toFixed(2),
            })
          );
        }
      }
    }

    // 5. Render labels according to Free Explore OR the 3-beat choreography!
    const placedBoxes = [...getHudExclusionZones()];
    const phase = getCurrentPhase(step, stepProgress);
    syncLabelAnchorCache(currentStepIdx, phase, isFreeExplore, stepProgress);

    if (isFreeExplore) {
      renderFreeExploreLabels(labelsHost, visibleItems, placedBoxes, activeDots, vdoSpreadPx, hainautSpreadPx, compactMode);
      return;
    }

    // ----- BEAT 1 (SLOW) & BEAT 2 (BRISK): EMERGING / MOVING BLUE & RED POINTS + NAMES -----
    if (!reduced && (phase === "intro-nicole" || phase === "intro-parents" || phase === "move")) {
      // Sequence 1 Beat 1: Villers-Cotterêts + Nicole Moreau stays clearly displayed during Beat 1, fading out cleanly at Beat 2 start
      if (step.index === 1) {
        const nicoleFade =
          phase === "move"
            ? 1 - clamp((stepProgress - ph.moveStart) / 0.06, 0, 1)
            : 1;
        if (nicoleFade > 0.02) {
          const vPl = placesById.get("villers-cotterets");
          const vsp = projectGeoToScreen(vPl.lon, vPl.lat);
          renderCityCardLabel(
            labelsHost,
            {
              placeId: "villers-cotterets",
              titleLines: ["Villers-Cotterêts"],
              sub: "Nicole Moreau",
              role: "nicole",
              isNicole: true,
              preferredDir: "n",
              ax: vsp.x,
              ay: vsp.y,
              offset: 18,
              opacity: nicoleFade,
              clickable: true,
            },
            placedBoxes,
            activeDots,
            compactMode
          );
        }
      }

      // Active moving actors (blue father & red mother points with names)
      const actorRenderQueue = [];
      for (const actor of step.actors || []) {
        const emergeT = clamp(
          (stepProgress - actor.emergeStart) / Math.max(0.01, actor.emergeEnd - actor.emergeStart),
          0,
          1
        );
        if (emergeT <= 0.01) continue;

        const br = branchesById.get(actor.branchId);
        if (!br) continue;

        const dotScale = easeOutCubic(emergeT);
        const actorT = getActorProgressT(step, actor, stepProgress);
        const branchPt = sampleBranchAtT(br, actorT);
        const bsp = projectGeoToScreen(branchPt.lon, branchPt.lat);
        const ax = bsp.x;
        const ay = bsp.y;

        const col = ROLE_COLORS[actor.role] || ROLE_COLORS.father;
        const r = (compactMode ? 5.6 : 6.2) * dotScale;
        tipsHost.appendChild(
          svgEl("circle", {
            class: "carte-branch-tip",
            "data-actor-id": actor.id,
            cx: ax.toFixed(1),
            cy: ay.toFixed(1),
            r: r.toFixed(1),
            fill: col.color,
            stroke: "#fffdf9",
            "stroke-width": "2.3",
            opacity: emergeT.toFixed(2),
          })
        );
        activeDots.push({ x: ax, y: ay });

        // Softly fade person moving pill right at the very end of Beat 2 so Beat 3 arrival city card takes over seamlessly
        const labelFade =
          phase === "move" && moveT > 0.86
            ? 1 - clamp((moveT - 0.86) / 0.14, 0, 1)
            : emergeT;

        if (labelFade > 0.04) {
          const stableDir = actor.emergeDir || actor.moveDir || "e";
          actorRenderQueue.push({
            actor,
            step,
            ax,
            ay,
            opacity: labelFade,
            dir: stableDir,
          });
        }
      }

      for (const item of actorRenderQueue) {
        const text = compactMode ? item.actor.shortName || item.actor.name : item.actor.name;
        renderPersonPillLabel(
          labelsHost,
          {
            id: item.actor.id,
            actor: item.actor,
            step: item.step,
            role: item.actor.role,
            text,
            ax: item.ax,
            ay: item.ay,
            preferredDir: item.dir,
            opacity: item.opacity,
            personId: item.actor.personId,
          },
          placedBoxes,
          activeDots,
          compactMode
        );
      }

      // Local foyer bi-color pairs (Seq 3 & Seq 4: emerging blue father + red mother dots around shared hubs)
      for (const fp of step.foyerPairs || []) {
        const emergeT = clamp(
          (stepProgress - fp.emergeStart) / Math.max(0.01, fp.emergeEnd - fp.emergeStart),
          0,
          1
        );
        if (emergeT <= 0.01) continue;
        const pl = placesById.get(fp.placeId);
        if (!pl) continue;
        const sp = projectGeoToScreen(pl.lon, pl.lat);
        const e = easeOutCubic(emergeT);

        // Draw emerging blue (left) & red (right) dots beside the hub during Beat 1, fading cleanly into hearth rings
        const dotFade = phase === "move" ? 1 - clamp(moveT / 0.28, 0, 1) : 1;
        if (dotFade > 0.02) {
          const sep = 10 * e;
          const dotOp = (e * dotFade).toFixed(2);
          tipsHost.appendChild(
            svgEl("circle", {
              class: "carte-branch-tip",
              cx: (sp.x - sep).toFixed(1),
              cy: sp.y.toFixed(1),
              r: (4.6 * e).toFixed(1),
              fill: ROLE_COLORS.father.color,
              stroke: "#fffdf9",
              "stroke-width": "1.8",
              opacity: dotOp,
            })
          );
          tipsHost.appendChild(
            svgEl("circle", {
              class: "carte-branch-tip",
              cx: (sp.x + sep).toFixed(1),
              cy: sp.y.toFixed(1),
              r: (4.6 * e).toFixed(1),
              fill: ROLE_COLORS.mother.color,
              stroke: "#fffdf9",
              "stroke-width": "1.8",
              opacity: dotOp,
            })
          );
        }

        const labelFade =
          phase === "move" && moveT > 0.78
            ? 1 - clamp((moveT - 0.78) / 0.22, 0, 1)
            : e;
        if (labelFade <= 0.04) continue;

        renderFoyerDuoLabel(
          labelsHost,
          {
            id: fp.id,
            placeId: fp.placeId,
            fatherText: compactMode && fp.mobileFather ? fp.mobileFather : fp.father,
            motherText: compactMode && fp.mobileMother ? fp.mobileMother : fp.mother,
            ax: sp.x,
            ay: sp.y,
            preferredDir: compactMode ? fp.mobileDir || fp.dir : fp.dir,
            opacity: labelFade,
          },
          placedBoxes,
          activeDots,
          compactMode
        );
      }

      return;
    }

    // ----- BEAT 3 (SLOW — ARRIVAL READING): ONLY THIS SEQUENCE'S ARRIVAL CITY LABELS -----
    const arriveFade = reduced
      ? 1
      : easeOutCubic(clamp((stepProgress - ph.arriveStart) / 0.09, 0, 1));

    // In Seq 4, if zoomed in closely, reveal individual village arrival labels instead of grouped cluster cards
    if (step.index === 4 && (vdoSpreadPx >= 36 || hainautSpreadPx >= 34)) {
      const zoomedArrivals = [];
      if (hainautSpreadPx >= 34) {
        zoomedArrivals.push(
          { placeId: "ellezelles", title: "Ellezelles", sub: "Cornil · Lagneau", role: "mother", dir: "nw", mobileDir: "nw" },
          { placeId: "lahamaide", title: "Lahamaide", sub: "Delabre", role: "father", dir: "se", mobileDir: "se" }
        );
      } else {
        zoomedArrivals.push(step.arrivalCities[0]);
      }
      if (vdoSpreadPx >= 36) {
        zoomedArrivals.push(
          { placeId: "eragny", title: "Éragny-sur-Oise", sub: "Moreau · Trou", role: "father", dir: "se", mobileDir: "se" },
          { placeId: "cergy", title: "Cergy", sub: "Pincebourde", role: "father", dir: "nw", mobileDir: "nw" },
          { placeId: "pontoise", title: "Pontoise", sub: "Delaisse", role: "mother", dir: "ne", mobileDir: "ne" },
          { placeId: "jouy-le-moutier", title: "Jouy-le-Moutier", sub: "Petit · Naftel", role: "both", dir: "sw", mobileDir: "sw" }
        );
      } else {
        zoomedArrivals.push(step.arrivalCities[1]);
      }
      if (step.arrivalCities[2]) {
        zoomedArrivals.push(step.arrivalCities[2]);
      }
      for (const ac of zoomedArrivals) {
        const pl = placesById.get(ac.placeId);
        if (!pl) continue;
        const sp = projectGeoToScreen(pl.lon, pl.lat);
        if (sp.x < -14 || sp.x > viewW + 14 || sp.y < -14 || sp.y > viewH + 14) continue;
        renderCityCardLabel(
          labelsHost,
          {
            placeId: ac.placeId,
            titleLines: compactMode && ac.mobileTitle ? [ac.mobileTitle] : (ac.titleLines || [ac.title]),
            sub: compactMode && ac.mobileSub ? ac.mobileSub : ac.sub,
            role: ac.role,
            preferredDir: compactMode ? ac.mobileDir || ac.dir : ac.dir,
            fallbackDirs: ac.fallbackDirs,
            ax: sp.x,
            ay: sp.y,
            offset: 13,
            opacity: arriveFade,
            clickable: true,
          },
          placedBoxes,
          activeDots,
          compactMode
        );
      }
      return;
    }

    for (const ac of step.arrivalCities || []) {
      const pl = placesById.get(ac.placeId);
      if (!pl) continue;
      const sp = projectGeoToScreen(pl.lon, pl.lat);
      if (sp.x < -14 || sp.x > viewW + 14 || sp.y < -14 || sp.y > viewH + 14) continue;
      renderCityCardLabel(
        labelsHost,
        {
          placeId: ac.placeId,
          titleLines: compactMode && ac.mobileTitle ? [ac.mobileTitle] : (ac.titleLines || [ac.title]),
          sub: compactMode && ac.mobileSub ? ac.mobileSub : ac.sub,
          role: ac.role,
          preferredDir: compactMode ? ac.mobileDir || ac.dir : ac.dir,
          fallbackDirs: ac.fallbackDirs,
          ax: sp.x,
          ay: sp.y,
          offset: 13,
          opacity: arriveFade,
          clickable: true,
        },
        placedBoxes,
        activeDots,
        compactMode
      );
    }
  }

  function renderPersonPillLabel(host, cfg, placedBoxes, activeDots, compactMode) {
    const fontSize = compactMode ? 11.2 : 12.2;
    const textW = measureTextWidth(cfg.text, fontSize, true);
    const boxW = Math.min(compactMode ? 156 : 210, textW + (compactMode ? 22 : 25));
    const boxH = compactMode ? 23 : 25;

    const rect = placeNonOverlappingBox(
      cfg.ax,
      cfg.ay,
      boxW,
      boxH,
      cfg.preferredDir || "e",
      compactMode ? 9 : 11,
      placedBoxes,
      activeDots,
      { labelKey: `actor:${cfg.id}`, actor: cfg.actor, step: cfg.step }
    );
    placedBoxes.push(rect);

    const col = ROLE_COLORS[cfg.role] || ROLE_COLORS.father;
    appendLeaderIfFar(host, cfg.ax, cfg.ay, rect, col.color, cfg.opacity * 0.65);

    const g = svgEl("g", {
      class: "carte-person-label-group",
      "data-actor-label": cfg.id,
      "data-anchor-dir": rect.dir || cfg.preferredDir || "e",
      opacity: cfg.opacity.toFixed(2),
      style: cfg.personId ? "cursor:pointer;" : "",
    });

    g.appendChild(
      svgEl("rect", {
        class: `carte-person-label-bg is-${cfg.role}`,
        x: rect.x1.toFixed(1),
        y: rect.y1.toFixed(1),
        width: boxW.toFixed(1),
        height: boxH.toFixed(1),
      })
    );

    g.appendChild(
      svgEl("circle", {
        cx: (rect.x1 + 9.5).toFixed(1),
        cy: (rect.y1 + boxH / 2).toFixed(1),
        r: "3.4",
        fill: col.color,
      })
    );

    const tNode = svgEl("text", {
      class: `carte-person-label-text is-${cfg.role}`,
      x: (rect.x1 + 17).toFixed(1),
      y: (rect.y1 + (compactMode ? 15.2 : 16.6)).toFixed(1),
      "font-size": String(fontSize),
    });
    tNode.textContent = cfg.text;
    g.appendChild(tNode);

    if (cfg.personId) {
      g.addEventListener("click", (e) => {
        e.stopPropagation();
        if (openPersonDialogFn) openPersonDialogFn(cfg.personId);
      });
    }

    host.appendChild(g);
  }

  function renderFoyerDuoLabel(host, cfg, placedBoxes, activeDots, compactMode) {
    const fontSize = compactMode ? 10.6 : 11.6;
    const wF = measureTextWidth(cfg.fatherText, fontSize, true);
    const wM = measureTextWidth(cfg.motherText, fontSize, true);
    const boxW = Math.min(compactMode ? 176 : 238, Math.max(wF, wM) + 25);
    const lineH = compactMode ? 14 : 16;
    const boxH = lineH * 2 + 10;

    const rect = placeNonOverlappingBox(
      cfg.ax,
      cfg.ay,
      boxW,
      boxH,
      cfg.preferredDir || "n",
      15,
      placedBoxes,
      activeDots,
      { labelKey: `foyer:${cfg.id}` }
    );
    placedBoxes.push(rect);

    appendLeaderIfFar(host, cfg.ax, cfg.ay, rect, "#8d7248", cfg.opacity * 0.65);

    const g = svgEl("g", {
      class: "carte-person-label-group carte-foyer-label-group",
      "data-foyer-label": cfg.id,
      "data-anchor-dir": rect.dir || cfg.preferredDir || "n",
      opacity: cfg.opacity.toFixed(2),
      style: "cursor:pointer;",
    });

    g.appendChild(
      svgEl("rect", {
        class: "carte-person-label-bg is-both",
        x: rect.x1.toFixed(1),
        y: rect.y1.toFixed(1),
        width: boxW.toFixed(1),
        height: boxH.toFixed(1),
      })
    );

    // Line 1: Father (blue)
    const y1 = rect.y1 + 5 + lineH * 0.74;
    g.appendChild(
      svgEl("circle", {
        cx: (rect.x1 + 9.5).toFixed(1),
        cy: (y1 - 3.3).toFixed(1),
        r: "3.1",
        fill: ROLE_COLORS.father.color,
      })
    );
    const tF = svgEl("text", {
      class: "carte-person-label-text is-father",
      x: (rect.x1 + 17).toFixed(1),
      y: y1.toFixed(1),
      "font-size": String(fontSize),
    });
    tF.textContent = cfg.fatherText;
    g.appendChild(tF);

    // Line 2: Mother (red)
    const y2 = y1 + lineH;
    g.appendChild(
      svgEl("circle", {
        cx: (rect.x1 + 9.5).toFixed(1),
        cy: (y2 - 3.3).toFixed(1),
        r: "3.1",
        fill: ROLE_COLORS.mother.color,
      })
    );
    const tM = svgEl("text", {
      class: "carte-person-label-text is-mother",
      x: (rect.x1 + 17).toFixed(1),
      y: y2.toFixed(1),
      "font-size": String(fontSize),
    });
    tM.textContent = cfg.motherText;
    g.appendChild(tM);

    g.addEventListener("click", (e) => {
      e.stopPropagation();
      openCityCard(cfg.placeId);
    });

    host.appendChild(g);
  }

  function renderCityCardLabel(host, cfg, placedBoxes, activeDots, compactMode) {
    const titleLines = cfg.titleLines || [];
    // Match actual CSS font-size rules (.carte-city-label-text: 13px, .is-nicole: 14px, .carte-city-label-sub: 10.6px)
    const titleSize = cfg.isNicole ? 14 : 13;
    const subSize = 10.6;

    let maxLineW = 0;
    for (const line of titleLines) {
      maxLineW = Math.max(maxLineW, measureTextWidth(line, titleSize, true, Boolean(cfg.isNicole)));
    }
    if (cfg.sub) {
      maxLineW = Math.max(maxLineW, measureTextWidth(cfg.sub, subSize, false, false));
    }
    const boxW = Math.min(compactMode ? 210 : 264, maxLineW + 20);
    const titleLineH = compactMode ? 14.5 : 16;
    const subH = cfg.sub ? (compactMode ? 13 : 14.5) : 0;
    const boxH = Math.ceil(titleLines.length * titleLineH + subH + 10);

    const rect = placeNonOverlappingBox(
      cfg.ax,
      cfg.ay,
      boxW,
      boxH,
      cfg.preferredDir || "e",
      cfg.offset || 13,
      placedBoxes,
      activeDots,
      { labelKey: `place:${cfg.placeId}`, fallbackDirs: cfg.fallbackDirs }
    );
    placedBoxes.push(rect);

    const col = ROLE_COLORS[cfg.role] || ROLE_COLORS.both;
    appendLeaderIfFar(host, cfg.ax, cfg.ay, rect, col.color, (cfg.opacity ?? 1) * 0.72);

    const g = svgEl("g", {
      class: "carte-city-label-group",
      "data-label-place": cfg.placeId,
      "data-anchor-dir": rect.dir || cfg.preferredDir || "e",
      opacity: (cfg.opacity ?? 1).toFixed(2),
      style: cfg.clickable ? "cursor:pointer;" : "",
    });

    const roleCls = cfg.isNicole ? "is-nicole" : cfg.role ? `is-${cfg.role}` : "";
    g.appendChild(
      svgEl("rect", {
        class: `carte-city-label-bg ${roleCls}`.trim(),
        x: rect.x1.toFixed(1),
        y: rect.y1.toFixed(1),
        width: boxW.toFixed(1),
        height: boxH.toFixed(1),
      })
    );

    let curY = rect.y1 + 5;
    for (const line of titleLines) {
      curY += titleLineH * 0.8;
      const tNode = svgEl("text", {
        class: `carte-city-label-text${cfg.isNicole ? " is-nicole" : ""}`,
        x: (rect.x1 + 9).toFixed(1),
        y: curY.toFixed(1),
        "font-size": String(titleSize),
      });
      tNode.textContent = line;
      g.appendChild(tNode);
      curY += titleLineH * 0.2;
    }

    if (cfg.sub) {
      curY += subH * 0.78;
      const sNode = svgEl("text", {
        class: `carte-city-label-sub ${roleCls}`.trim(),
        x: (rect.x1 + 9).toFixed(1),
        y: curY.toFixed(1),
        "font-size": String(subSize),
      });
      sNode.textContent = cfg.sub;
      g.appendChild(sNode);
    }

    if (cfg.clickable) {
      g.addEventListener("click", (e) => {
        e.stopPropagation();
        openCityCard(cfg.placeId);
      });
    }

    host.appendChild(g);
  }

  function renderFreeExploreLabels(host, visibleItems, placedBoxes, activeDots, vdoSpreadPx, hainautSpreadPx, compactMode) {
    const villersPt = projectGeoToScreen(placesById.get("villers-cotterets").lon, placesById.get("villers-cotterets").lat);
    const sillyPt = projectGeoToScreen(placesById.get("silly-la-poterie").lon, placesById.get("silly-la-poterie").lat);
    const valoisSpreadPx = Math.hypot(villersPt.x - sillyPt.x, villersPt.y - sillyPt.y);

    const orderedItems = [...visibleItems].sort((a, b) => {
      if (a.pl.isNicole !== b.pl.isNicole) return a.pl.isNicole ? -1 : 1;
      const prio = ["villers-cotterets", "oran", "ellezelles", "eragny", "varennes-les-nevers", "tlemcen", "silly-la-poterie"];
      const ia = prio.indexOf(a.pl.id);
      const ib = prio.indexOf(b.pl.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    for (const { pl, sx, sy } of orderedItems) {
      if ((pl.id === "cergy" || pl.id === "pontoise" || pl.id === "jouy-le-moutier") && vdoSpreadPx < 30) continue;
      if (pl.id === "lahamaide" && hainautSpreadPx < 28) continue;
      if (pl.id === "silly-la-poterie" && valoisSpreadPx < 26) continue;

      renderCityCardLabel(
        host,
        {
          placeId: pl.id,
          titleLines: [pl.shortName],
          sub: null,
          role: pl.role,
          isNicole: Boolean(pl.isNicole),
          preferredDir: pl.anchorDir || "e",
          ax: sx,
          ay: sy,
          offset: pl.isNicole ? 15 : 11,
          opacity: 1,
          clickable: true,
        },
        placedBoxes,
        activeDots,
        compactMode
      );
    }
  }

  // ==================== HUD: ODOMETER & SCALE BAR ====================

  function getActiveSplitPhase(step = STEPS[currentStepIdx], u = stepProgress) {
    const seqs = step?.splitConfig?.sequencePhases;
    if (!seqs || !seqs.length) return null;
    if (prefersReducedMotion()) return seqs[seqs.length - 1];
    const cu = clamp(u, 0, 1);
    for (const ph of seqs) {
      if (cu >= ph.start && cu < ph.end) return ph;
    }
    return seqs[seqs.length - 1];
  }

  function updateOdometer() {
    const step = STEPS[currentStepIdx];
    const yearEl = $("#carte-odo-year");
    const actEl = $("#carte-odo-act");
    const distEl = $("#carte-odo-dist");
    if (!yearEl || !actEl || !distEl) return;

    const isCompact = viewW < 520;
    const phase = getCurrentPhase(step, stepProgress);
    const isSeq1Intro = step.index === 1 && (phase === "intro-nicole" || phase === "intro-parents");
    const stepName = step.code.replace(/^\d+\s*·\s*/, "");
    const compactStepName =
      step.index === 3 ? "À la loupe" : step.index === 4 ? "Les racines" : stepName;

    actEl.textContent = isCompact
      ? `Étape ${step.index}/4 · ${compactStepName}`
      : `Étape ${step.index} / 4 · ${stepName}`;

    const splitPhase = isSplitStep(step) ? getActiveSplitPhase(step, stepProgress) : null;
    if (splitPhase) {
      distEl.textContent = splitPhase.odoPlace || step.odoPlace;
      yearEl.textContent = splitPhase.odoYear || step.odoYear;
    } else {
      distEl.textContent = isSeq1Intro && step.odoPlaceIntro ? step.odoPlaceIntro : step.odoPlace;
      yearEl.textContent = isSeq1Intro && step.odoYearIntro ? step.odoYearIntro : step.odoYear;
    }
  }

  // ==================== VUE « À LA LOUPE » — 2 CARTES LOCALES SYNCHRONISÉES ====================

  function isSplitStep(step = STEPS[currentStepIdx]) {
    return Boolean(step && step.splitMode);
  }

  function buildLocalHeritageStyle(basinId) {
    const excludedLocalNames = [
      "Éragny",
      "Éragny-sur-Oise",
      "Neuville-sur-Oise",
      "Jouy-le-Moutier",
      "Cergy",
      "Pontoise",
      "Ellezelles",
      "Lahamaide",
      "La Hamaide",
    ];
    const frName = ["coalesce", ["get", "name:fr"], ["get", "name:latin"], ["get", "name"]];
    const isHainaut = basinId === "hainaut";

    return {
      version: 8,
      name: `NOUS À la loupe — ${basinId}`,
      glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
      sources: {
        esri_relief: {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          maxzoom: 13,
          attribution: "© Esri",
        },
        openmaptiles: {
          type: "vector",
          url: "https://tiles.openfreemap.org/planet",
          attribution: "© OpenFreeMap",
        },
      },
      layers: [
        { id: "background", type: "background", paint: { "background-color": "#f4ede0" } },
        {
          id: "esri-shaded-relief",
          type: "raster",
          source: "esri_relief",
          paint: {
            "raster-opacity": isHainaut ? 0.56 : 0.44,
            "raster-saturation": -0.35,
            "raster-contrast": isHainaut ? 0.42 : 0.28,
            "raster-brightness-min": 0.1,
          },
        },
        {
          id: "landcover-wood",
          type: "fill",
          source: "openmaptiles",
          "source-layer": "landcover",
          filter: [
            "all",
            ["match", ["geometry-type"], ["MultiPolygon", "Polygon"], true, false],
            ["match", ["get", "class"], ["wood", "grass"], true, false],
          ],
          paint: {
            "fill-color": ["match", ["get", "class"], "wood", "#d9e1c7", "#e8ebd8"],
            "fill-opacity": 0.55,
          },
        },
        {
          id: "park-fill",
          type: "fill",
          source: "openmaptiles",
          "source-layer": "park",
          filter: ["match", ["geometry-type"], ["MultiPolygon", "Polygon"], true, false],
          paint: { "fill-color": "#e0e5cf", "fill-opacity": 0.48 },
        },
        {
          id: "landuse-residential",
          type: "fill",
          source: "openmaptiles",
          "source-layer": "landuse",
          filter: [
            "all",
            ["match", ["geometry-type"], ["MultiPolygon", "Polygon"], true, false],
            ["==", ["get", "class"], "residential"],
          ],
          paint: { "fill-color": "#eae0cf", "fill-opacity": 0.46 },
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
          paint: { "fill-antialias": true, "fill-color": "#bdd7e3" },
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
          paint: { "line-color": "#6494b0", "line-width": 1.4, "line-opacity": 0.85 },
        },
        {
          id: "waterway-rivers",
          type: "line",
          source: "openmaptiles",
          "source-layer": "waterway",
          filter: ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#4f83a1",
            "line-width": ["interpolate", ["linear"], ["zoom"], 9, 2.0, 12, 4.2],
            "line-opacity": 0.9,
          },
        },
        {
          id: "road-major",
          type: "line",
          source: "openmaptiles",
          "source-layer": "transportation",
          filter: [
            "all",
            ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false],
            ["match", ["get", "class"], ["motorway", "trunk", "primary", "secondary"], true, false],
          ],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#d5c7ae",
            "line-width": ["interpolate", ["linear"], ["zoom"], 9, 0.7, 12, 1.5],
            "line-opacity": 0.52,
          },
        },
        {
          id: "boundary-region",
          type: "line",
          source: "openmaptiles",
          "source-layer": "boundary",
          filter: [
            "all",
            ["==", ["typeof", ["get", "admin_level"]], "number"],
            [">=", ["get", "admin_level"], 3],
            ["<=", ["get", "admin_level"], 6],
            ["!=", ["get", "maritime"], 1],
          ],
          paint: {
            "line-color": "#9b896d",
            "line-width": 1.2,
            "line-dasharray": [4, 3],
            "line-opacity": 0.65,
          },
        },
        {
          id: "place-local-ref",
          type: "symbol",
          source: "openmaptiles",
          "source-layer": "place",
          filter: [
            "all",
            ["match", ["get", "class"], ["town", "city"], true, false],
            ["!", ["in", ["get", "name"], ["literal", excludedLocalNames]]],
          ],
          layout: {
            "text-field": frName,
            "text-font": ["Noto Sans Regular"],
            "text-size": 10.5,
            "text-max-width": 8,
          },
          paint: {
            "text-color": "#7b6e5e",
            "text-opacity": 0.45,
            "text-halo-color": "rgba(244, 237, 224, 0.9)",
            "text-halo-width": 1.4,
          },
        },
      ],
    };
  }

  function fitLocalPanelCamera(bounds, w, h, basinId = "vdo") {
    const isMobileScreen = typeof window !== "undefined" ? window.innerWidth < 640 : w < 440;
    const isVdo = basinId === "vdo";
    const pad = isMobileScreen
      ? isVdo
        ? { l: 50, r: 66, t: 22, b: 32 }
        : { l: 40, r: 40, t: 18, b: 20 }
      : isVdo
        ? { l: 74, r: 92, t: 34, b: 60 }
        : { l: 64, r: 64, t: 36, b: 42 };
    const x0 = (bounds.minLon * Math.PI) / 180;
    const x1 = (bounds.maxLon * Math.PI) / 180;
    const y0 = mercY(bounds.maxLat);
    const y1 = mercY(bounds.minLat);
    const dx = Math.max(1e-6, Math.abs(x1 - x0));
    const dy = Math.max(1e-6, Math.abs(y0 - y1));
    const availW = Math.max(80, w - pad.l - pad.r);
    const availH = Math.max(70, h - pad.t - pad.b);
    const pxPerRad = Math.min(availW / dx, availH / dy);
    const zoom = Math.log2((pxPerRad * 2 * Math.PI) / 512.0);
    const cxRad = (x0 + x1) / 2 - (pad.l - pad.r) / (2 * pxPerRad);
    const cyMerc = (y0 + y1) / 2 + (pad.t - pad.b) / (2 * pxPerRad);
    const lon = (cxRad * 180) / Math.PI;
    const lat = ((2 * Math.atan(Math.exp(cyMerc)) - Math.PI / 2) * 180) / Math.PI;
    return { lon, lat, zoom, pxPerRad, cyMerc };
  }

  function projectLocalGeo(panel, lon, lat) {
    if (panel.map && panel.mapReady) {
      const pt = panel.map.project([lon, lat]);
      return { x: pt.x, y: pt.y };
    }
    const cam = panel.cam;
    if (!cam) return { x: panel.w / 2, y: panel.h / 2 };
    const x = panel.w / 2 + (((lon - cam.lon) * Math.PI) / 180) * cam.pxPerRad;
    const y = panel.h / 2 + (cam.cyMerc - mercY(lat)) * cam.pxPerRad;
    return { x, y };
  }

  function measureSplitPanels() {
    let anyChanged = false;
    for (const basinId of ["vdo", "hainaut"]) {
      const spec = LOCAL_BASINS[basinId];
      const panel = splitPanels[basinId];
      const el = $(spec.canvasSel) || $(spec.panelSel);
      const svg = $(spec.svgSel);
      if (!el || !svg) continue;
      const nw = Math.round(el.clientWidth || el.getBoundingClientRect().width);
      const nh = Math.round(el.clientHeight || el.getBoundingClientRect().height);
      if (nw > 10 && nh > 10) {
        if (nw !== panel.w || nh !== panel.h || !panel.cam) anyChanged = true;
        panel.w = nw;
        panel.h = nh;
        svg.setAttribute("viewBox", `0 0 ${panel.w} ${panel.h}`);
        panel.cam = fitLocalPanelCamera(spec.bounds, panel.w, panel.h, basinId);
        if (panel.map) {
          panel.map.resize();
          panel.map.jumpTo({
            center: [panel.cam.lon, panel.cam.lat],
            zoom: panel.cam.zoom,
            pitch: 0,
            bearing: 0,
          });
        }
      }
    }
    if (anyChanged) {
      localVillageLayoutCache.clear();
      localActorDirCache.clear();
    }
  }

  function initSplitMapLibreIfPossible() {
    if (!checkWebGLSupport()) return;
    measureSplitPanels();
    for (const basinId of ["vdo", "hainaut"]) {
      const spec = LOCAL_BASINS[basinId];
      const panel = splitPanels[basinId];
      if (panel.mapInitStarted) continue;
      const host = $(spec.mapHostSel);
      const container = $(spec.panelSel);
      if (!host || !container || !panel.cam) continue;
      panel.mapInitStarted = true;
      try {
        const m = new window.maplibregl.Map({
          container: host,
          style: buildLocalHeritageStyle(basinId),
          center: [panel.cam.lon, panel.cam.lat],
          zoom: panel.cam.zoom,
          pitch: 0,
          bearing: 0,
          interactive: false,
          attributionControl: false,
          preserveDrawingBuffer: true,
          fadeDuration: 150,
        });
        panel.map = m;
        m.on("load", () => {
          panel.mapReady = true;
          container.classList.add("is-maplibre-ready");
          measureSplitPanels();
          if (isSplitStep()) renderSplitPanels();
        });
        let errCount = 0;
        m.on("error", (ev) => {
          const msg = String(ev?.error?.message || "");
          if (!panel.mapReady && (msg.includes("Failed to fetch") || msg.includes("NetworkError") || ++errCount >= 4)) {
            try {
              m.remove();
            } catch {}
            panel.map = null;
            panel.mapReady = false;
            container.classList.remove("is-maplibre-ready");
            if (isSplitStep()) renderSplitPanels();
          }
        });
      } catch {
        panel.map = null;
        panel.mapReady = false;
      }
    }
  }

  function updateLocalScaleBar(basinId) {
    const spec = LOCAL_BASINS[basinId];
    const panel = splitPanels[basinId];
    const labelEl = $(spec.scaleLabelSel);
    const trackEl = $(spec.scaleTrackSel);
    if (!labelEl || !trackEl || !panel.cam) return;

    const zoom = panel.map && panel.mapReady ? panel.map.getZoom() : panel.cam.zoom;
    const lat = panel.map && panel.mapReady ? panel.map.getCenter().lat : panel.cam.lat;
    const cosLat = Math.max(0.25, Math.cos((lat * Math.PI) / 180));
    const kmPerPx = (78.27151696 * cosLat) / Math.pow(2, zoom);

    const targetPx = panel.w < 440 ? 52 : 70;
    const rawKm = kmPerPx * targetPx;
    const niceSteps = [0.5, 1, 2, 5, 10, 20];
    let chosenKm = niceSteps[niceSteps.length - 1];
    for (const s of niceSteps) {
      if (s >= rawKm * 0.72) {
        chosenKm = s;
        break;
      }
    }
    const barPx = Math.max(36, Math.min(104, Math.round(chosenKm / Math.max(1e-6, kmPerPx))));
    trackEl.style.width = `${barPx}px`;
    labelEl.textContent = chosenKm < 1 ? `${Math.round(chosenKm * 1000)}\u00a0m` : `${chosenKm}\u00a0km`;
  }

  function getLocalHudExclusionZones(basinId) {
    const spec = LOCAL_BASINS[basinId];
    const panel = splitPanels[basinId];
    const el = $(spec.canvasSel) || $(spec.panelSel);
    const zones = [];
    if (!el) return zones;
    const pRect = el.getBoundingClientRect();
    const addEl = (sel, fallback) => {
      const node = el.querySelector(sel);
      if (node && pRect.width > 0 && pRect.height > 0) {
        const st = window.getComputedStyle(node);
        if (st.display === "none" || st.visibility === "hidden") return;
        const r = node.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          zones.push({
            x1: Math.max(0, r.left - pRect.left - 4),
            y1: Math.max(0, r.top - pRect.top - 4),
            x2: Math.min(panel.w, r.right - pRect.left + 4),
            y2: Math.min(panel.h, r.bottom - pRect.top + 4),
            isHud: true,
          });
          return;
        }
      }
      if (fallback) zones.push({ ...fallback, isHud: true });
    };
    addEl(".carte-split-scale", { x1: 4, y1: panel.h - 40, x2: 108, y2: panel.h - 4 });
    addEl(".maplibregl-ctrl-attrib", null);
    return zones;
  }

  function rawRectInBounds(ax, ay, boxW, boxH, dir, offset, w, h, nudgeX = 0, nudgeY = 0) {
    let x1;
    let y1;
    if (dir === "n") {
      x1 = ax - boxW / 2;
      y1 = ay - offset - boxH;
    } else if (dir === "s") {
      x1 = ax - boxW / 2;
      y1 = ay + offset;
    } else if (dir === "e") {
      x1 = ax + offset;
      y1 = ay - boxH / 2;
    } else if (dir === "w") {
      x1 = ax - offset - boxW;
      y1 = ay - boxH / 2;
    } else if (dir === "ne") {
      x1 = ax + offset;
      y1 = ay - offset - boxH + 2;
    } else if (dir === "nw") {
      x1 = ax - offset - boxW;
      y1 = ay - offset - boxH + 2;
    } else if (dir === "se") {
      x1 = ax + offset;
      y1 = ay + offset - 2;
    } else {
      x1 = ax - offset - boxW;
      y1 = ay + offset - 2;
    }
    x1 += nudgeX;
    y1 += nudgeY;
    const margin = 6;
    const cx1 = clamp(x1, margin, Math.max(margin, w - boxW - margin));
    const cy1 = clamp(y1, margin, Math.max(margin, h - boxH - margin));
    return {
      x1: cx1,
      y1: cy1,
      x2: cx1 + boxW,
      y2: cy1 + boxH,
      dir,
      offset,
      clampShift: Math.hypot(cx1 - x1, cy1 - y1),
    };
  }

  function isLocalRectClear(rect, placedBoxes, activeDots, dotPad = 11.5, boxPad = 4) {
    for (const b of placedBoxes) {
      if (boxesOverlap(rect, b, b.isHud ? 4 : boxPad)) return false;
    }
    for (const d of activeDots || []) {
      const rPad = Math.max(dotPad, (d.r || 7) + 4);
      if (rectCoversPoint(rect, d.x, d.y, rPad)) return false;
    }
    return true;
  }

  function placeLocalNonOverlappingBox(ax, ay, boxW, boxH, preferredDir, baseOffset, placedBoxes, activeDots, w, h) {
    const dirs = DIR_FALLBACKS[preferredDir] || DIR_FALLBACKS.e;
    const offsets = [baseOffset, baseOffset + 7, baseOffset + 15, baseOffset + 24];
    let bestCand = null;
    let bestScore = Infinity;

    for (let oi = 0; oi < offsets.length; oi++) {
      const dist = offsets[oi];
      for (let di = 0; di < dirs.length; di++) {
        const dir = dirs[di];
        const nudges =
          dir === "n" || dir === "s"
            ? [[0, 0], [14, 0], [-14, 0], [28, 0], [-28, 0]]
            : dir === "e" || dir === "w"
              ? [[0, 0], [0, -10], [0, 10], [0, -20], [0, 20]]
              : [[0, 0], [0, -8], [0, 8], [10, 0], [-10, 0]];
        for (let ni = 0; ni < nudges.length; ni++) {
          const [nx, ny] = nudges[ni];
          const rect = rawRectInBounds(ax, ay, boxW, boxH, dir, dist, w, h, nx, ny);
          if (!isLocalRectClear(rect, placedBoxes, activeDots, 11.5, 4)) continue;
          const cx = clamp(ax, rect.x1, rect.x2);
          const cy = clamp(ay, rect.y1, rect.y2);
          const edgeDist = Math.hypot(cx - ax, cy - ay);
          const score =
            oi * 16 +
            di * 12 +
            ni * 4 +
            edgeDist * 0.45 +
            Math.min(18, rect.clampShift * 0.45);
          if (score < bestScore) {
            bestScore = score;
            bestCand = rect;
          }
        }
      }
      if (bestCand && bestScore < 18) break;
    }
    if (bestCand) return bestCand;

    // Dense 2D grid scan across entire canvas to guarantee zero overlap whenever any space exists
    const margin = 6;
    const maxX = Math.floor(w - boxW - margin);
    const maxY = Math.floor(h - boxH - margin);
    let gridBest = null;
    let gridBestDist = Infinity;
    for (let y1 = margin; y1 <= maxY; y1 += 6) {
      for (let x1 = margin; x1 <= maxX; x1 += 6) {
        const cand = { x1, y1, x2: x1 + boxW, y2: y1 + boxH, dir: preferredDir || "e", offset: baseOffset };
        if (!isLocalRectClear(cand, placedBoxes, activeDots, 11.5, 4)) continue;
        const cx = clamp(ax, cand.x1, cand.x2);
        const cy = clamp(ay, cand.y1, cand.y2);
        const d = Math.hypot(cx - ax, cy - ay);
        if (d < gridBestDist) {
          gridBestDist = d;
          gridBest = cand;
        }
      }
    }
    return gridBest;
  }

  function appendLocalLeader(host, ax, ay, rect, color, opacity = 0.72) {
    const cx = clamp(ax, rect.x1, rect.x2);
    const cy = clamp(ay, rect.y1, rect.y2);
    const dx = cx - ax;
    const dy = cy - ay;
    const dist = Math.hypot(dx, dy);
    if (dist < 10) return;
    const startR = 8.5;
    if (dist <= startR + 2) return;
    const sx = ax + (dx / dist) * startR;
    const sy = ay + (dy / dist) * startR;
    host.appendChild(
      svgEl("line", {
        class: "carte-leader-line",
        x1: sx.toFixed(1),
        y1: sy.toFixed(1),
        x2: cx.toFixed(1),
        y2: cy.toFixed(1),
        stroke: color || "#6b563c",
        opacity: opacity.toFixed(2),
      })
    );
  }

  function localPolylinePathD(panel, coords) {
    if (!coords || coords.length < 2) return "";
    const pts = coords.map(([lon, lat]) => {
      const sp = projectLocalGeo(panel, lon, lat);
      return `${sp.x.toFixed(1)},${sp.y.toFixed(1)}`;
    });
    return `M${pts.join(" L")}`;
  }

  function localSmoothCurvePathD(panel, coords) {
    if (!coords || coords.length < 2) return "";
    const pts = coords.map(([lon, lat]) => projectLocalGeo(panel, lon, lat));
    if (pts.length === 2) return `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)} L${pts[1].x.toFixed(1)},${pts[1].y.toFixed(1)}`;
    const parts = [`M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`];
    const tension = 0.45;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const c1x = p1.x + ((p2.x - p0.x) * tension) / 3;
      const c1y = p1.y + ((p2.y - p0.y) * tension) / 3;
      const c2x = p2.x - ((p3.x - p1.x) * tension) / 3;
      const c2y = p2.y - ((p3.y - p1.y) * tension) / 3;
      parts.push(`C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`);
    }
    return parts.join(" ");
  }

  function localSmoothClosedPathD(panel, coords) {
    if (!coords || coords.length < 3) return "";
    const pts = coords.map(([lon, lat]) => projectLocalGeo(panel, lon, lat));
    const n = pts.length;
    const parts = [`M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`];
    const tension = 0.48;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];
      const c1x = p1.x + ((p2.x - p0.x) * tension) / 3;
      const c1y = p1.y + ((p2.y - p0.y) * tension) / 3;
      const c2x = p2.x - ((p3.x - p1.x) * tension) / 3;
      const c2y = p2.y - ((p3.y - p1.y) * tension) / 3;
      parts.push(`C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`);
    }
    parts.push("Z");
    return parts.join(" ");
  }

  function renderLocalSvgBase(svg, basinId, panel) {
    const spec = LOCAL_BASINS[basinId];
    const baseGroup = svgEl("g", { class: "carte-local-base-layer" });

    // Only paint opaque local vector backdrop while MapLibre is not ready (or in ?map=svg offline fallback)
    if (!panel.mapReady) {
      baseGroup.appendChild(
        svgEl("rect", { class: "carte-local-land", x: "0", y: "0", width: panel.w, height: panel.h })
      );

      // Subtle relief contours for Pays des Collines (Hainaut)
      if (spec.hills) {
        for (const hl of spec.hills) {
          const c = projectLocalGeo(panel, hl.lon, hl.lat);
          const e = projectLocalGeo(panel, hl.lon + hl.rLon, hl.lat);
          const n = projectLocalGeo(panel, hl.lon, hl.lat + hl.rLat);
          const rx = Math.max(12, Math.abs(e.x - c.x));
          const ry = Math.max(10, Math.abs(n.y - c.y));
          baseGroup.appendChild(
            svgEl("ellipse", {
              class: "carte-local-hill",
              cx: c.x.toFixed(1),
              cy: c.y.toFixed(1),
              rx: rx.toFixed(1),
              ry: ry.toFixed(1),
            })
          );
          baseGroup.appendChild(
            svgEl("ellipse", {
              class: "carte-local-hill-crest",
              cx: c.x.toFixed(1),
              cy: c.y.toFixed(1),
              rx: (rx * 0.56).toFixed(1),
              ry: (ry * 0.54).toFixed(1),
            })
          );
        }
      }

      // Soft organic woodlands
      for (const poly of spec.woods || []) {
        const d = localSmoothClosedPathD(panel, poly);
        baseGroup.appendChild(svgEl("path", { class: "carte-local-wood", d }));
      }

      // Provincial / linguistic reference border in Hainaut
      if (spec.borderLine) {
        baseGroup.appendChild(
          svgEl("path", {
            class: "carte-local-border",
            d: localSmoothCurvePathD(panel, spec.borderLine),
          })
        );
      }

      // Streams (Hainaut)
      for (const st of spec.streams || []) {
        baseGroup.appendChild(
          svgEl("path", {
            class: "carte-local-stream",
            d: localSmoothCurvePathD(panel, st),
          })
        );
      }

      // Rivers (Oise loop & Seine confluence in Val-d'Oise)
      if (spec.seineRiver) {
        const d = localSmoothCurvePathD(panel, spec.seineRiver);
        baseGroup.appendChild(svgEl("path", { class: "carte-local-river-halo", d, "stroke-width": "11" }));
        baseGroup.appendChild(svgEl("path", { class: "carte-local-river", d, "stroke-width": "4.2" }));
      }
      if (spec.oiseRiver) {
        const d = localSmoothCurvePathD(panel, spec.oiseRiver);
        baseGroup.appendChild(svgEl("path", { class: "carte-local-river-halo", d, "stroke-width": "10" }));
        baseGroup.appendChild(svgEl("path", { class: "carte-local-river", d, "stroke-width": "3.6" }));
      }
    }

    svg.appendChild(baseGroup);
    return baseGroup;
  }

  function renderLocalBaseLabels(baseGroup, basinId, panel, placedBoxes, activeDots) {
    const spec = LOCAL_BASINS[basinId];
    if (!baseGroup || !spec) return;

    if (!panel.mapReady) {
      for (const rl of spec.refLabels || []) {
        const sp = projectLocalGeo(panel, rl.lon, rl.lat);
        const tw = measureTextWidth(rl.text, 11.5, false, false);
        const box = { x1: sp.x - tw / 2 - 4, y1: sp.y - 13, x2: sp.x + tw / 2 + 4, y2: sp.y + 4 };
        if (box.x1 < 6 || box.x2 > panel.w - 6 || box.y1 < 6 || box.y2 > panel.h - 6) continue;
        if (!isLocalRectClear(box, placedBoxes, activeDots, 11, 4)) continue;
        const txt = svgEl("text", {
          class: "carte-local-ref-label",
          x: sp.x.toFixed(1),
          y: sp.y.toFixed(1),
          "text-anchor": "middle",
          "font-style": rl.isBorder ? "italic" : "normal",
        });
        txt.textContent = rl.text;
        baseGroup.appendChild(txt);
        placedBoxes.push(box);
      }
    }

    for (const wl of spec.waterLabels || []) {
      if (panel.mapReady && !wl.alwaysShow) continue;
      const sp = projectLocalGeo(panel, wl.lon, wl.lat);
      const tw = measureTextWidth(wl.text, 12.5, false, true);
      const box = { x1: sp.x - tw / 2 - 4, y1: sp.y - 14, x2: sp.x + tw / 2 + 4, y2: sp.y + 4 };
      if (box.x1 < 6 || box.x2 > panel.w - 6 || box.y1 < 6 || box.y2 > panel.h - 6) continue;
      if (!isLocalRectClear(box, placedBoxes, activeDots, 11, 4)) continue;
      const txt = svgEl("text", {
        class: "carte-local-water-label",
        x: sp.x.toFixed(1),
        y: sp.y.toFixed(1),
        "text-anchor": "middle",
      });
      txt.textContent = wl.text;
      baseGroup.appendChild(txt);
      placedBoxes.push(box);
    }
  }

  function renderSplitOranieRibbon(step) {
    const host = $("#carte-split-oranie");
    if (!host) return;
    const mode = step.splitConfig?.oranieMode || "";
    if (!mode) {
      host.hidden = true;
      return;
    }
    host.hidden = false;
    if (lastOranieSig === mode) return;
    lastOranieSig = mode;
    host.innerHTML = "";

    const makePlaceLink = (placeId, label) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "carte-split-oranie-link";
      btn.textContent = label;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openCityCard(placeId);
      });
      return btn;
    };

    if (mode === "step3") {
      const kicker = document.createElement("span");
      kicker.className = "carte-split-oranie-kicker";
      kicker.innerHTML = `<span class="carte-label-desktop">Côté maternel en Algérie (4ᵉ\u00a0gén.)\u00a0:</span><span class="carte-label-mobile">Algérie (4ᵉ\u00a0gén.)\u00a0:</span>`;
      host.appendChild(kicker);
      const linksWrap = document.createElement("span");
      linksWrap.className = "carte-split-oranie-links";
      linksWrap.appendChild(makePlaceLink("oran", "Oran · Serfati, Consani & Cohen"));
      linksWrap.appendChild(makePlaceLink("tlemcen", "→ Tlemcen · Judas Bentata"));
      host.appendChild(linksWrap);
    } else {
      const kicker = document.createElement("span");
      kicker.className = "carte-split-oranie-kicker";
      kicker.innerHTML = `<span class="carte-label-desktop">Algérie (côté maternel)\u00a0:</span><span class="carte-label-mobile">Algérie\u00a0:</span>`;
      host.appendChild(kicker);
      const summary = document.createElement("span");
      summary.className = "carte-split-oranie-summary";
      summary.innerHTML = `<span class="carte-label-desktop">lignée attestée jusqu’à la 4ᵉ\u00a0gén. · racines 6ᵉ–7ᵉ\u00a0gén. en Val\u2011d’Oise &amp; Belgique</span><span class="carte-label-mobile">jusqu’à la 4ᵉ\u00a0gén.</span>`;
      host.appendChild(summary);
      host.appendChild(makePlaceLink("oran", "Oran & Tlemcen"));
    }

    const attrib = document.createElement("span");
    attrib.className = "carte-split-attrib";
    attrib.textContent = "Fonds : © OpenFreeMap · © OSM · © Esri";
    host.appendChild(attrib);
  }

  function getLocalActorProgress(actor, u, reduced) {
    if (reduced) {
      return { emergeT: 1, moveT: 1, branchT: 1, arrived: true, active: false };
    }
    const eStart = actor.emergeStart ?? actor.startT ?? 0.05;
    const eEnd = actor.emergeEnd ?? Math.min(actor.moveStart ?? actor.endT ?? 0.5, eStart + 0.08);
    const mStart = actor.moveStart ?? eEnd;
    const mEnd = actor.moveEnd ?? actor.endT ?? 0.6;
    const t0 = 0.14;

    if (u < eStart) {
      return { emergeT: 0, moveT: 0, branchT: 0, arrived: false, active: false };
    }
    const emergeT = clamp((u - eStart) / Math.max(0.01, eEnd - eStart), 0, 1);
    if (u < mStart) {
      const branchT = t0 * easeOutCubic(emergeT);
      return { emergeT, moveT: 0, branchT, arrived: false, active: true };
    }
    const rawMove = clamp((u - mStart) / Math.max(0.01, mEnd - mStart), 0, 1);
    const moveT = easeInOutSine(rawMove);
    const branchT = lerp(t0, 1, moveT);
    const arrived = rawMove >= 1;
    return { emergeT: 1, moveT: rawMove, branchT, arrived, active: !arrived };
  }

  function computeStaticLocalVillageLayout(basinId, step) {
    const spec = LOCAL_BASINS[basinId];
    const panel = splitPanels[basinId];
    const cfg = step.splitConfig?.[basinId];
    const isMobileScreen = typeof window !== "undefined" ? window.innerWidth < 640 : panel.w < 440;
    const cacheKey = `${step.index}:${basinId}:${panel.w}x${panel.h}:${panel.mapReady ? 1 : 0}:${isMobileScreen ? 1 : 0}`;
    const cached = localVillageLayoutCache.get(cacheKey);
    if (cached) return cached;

    // Collect EVERY static village dot that will exist at any point in this step (never moving dots!)
    const staticDotIds = new Set(cfg.hubPlaces || []);
    for (const a of cfg.actors || []) {
      if (a.toPlace) staticDotIds.add(a.toPlace);
    }
    for (const l of cfg.labels || []) {
      if (l.placeId) staticDotIds.add(l.placeId);
    }
    const hearthIds = new Set(
      (cfg.hearthPlaces || []).map((h) => (typeof h === "string" ? h : h.id))
    );
    const staticDots = [];
    for (const pid of staticDotIds) {
      const pl = placesById.get(pid);
      if (!pl) continue;
      const sp = projectLocalGeo(panel, pl.lon, pl.lat);
      const visualR = hearthIds.has(pid) ? 14.5 : 9.2;
      staticDots.push({ id: pid, x: sp.x, y: sp.y, r: visualR });
    }

    // Place ALL village labels of this step ONCE in fixed deterministic order -> 0.0px displacement ever!
    const placedBoxes = [...getLocalHudExclusionZones(basinId)];
    const villageLayouts = [];

    for (const lc of cfg.labels || []) {
      const pl = placesById.get(lc.placeId);
      if (!pl) continue;
      const sp = projectLocalGeo(panel, pl.lon, pl.lat);

      const titleText = lc.title || pl.shortName;
      const titleSize = isMobileScreen ? 12.5 : 13;
      const subSize = 11;
      const padX = isMobileScreen ? 7 : 9;
      const padY = isMobileScreen ? 3.5 : 4.5;
      const titleLineH = isMobileScreen ? 15 : 16;
      const wTitle = measureTextWidth(titleText, titleSize, true, false) + 3;
      const prefDir = isMobileScreen ? lc.mobileDir || lc.dir : lc.dir;

      let chosenSub = !isMobileScreen && lc.sub ? lc.sub : "";
      let boxW = 0;
      let boxH = 0;
      let rect = null;

      if (chosenSub) {
        const wSub = measureTextWidth(chosenSub, subSize, false, false) + 3;
        const twoLineW = Math.min(panel.w - 16, Math.max(wTitle, wSub) + padX * 2);
        const twoLineH = Math.ceil(titleLineH + 14 + padY * 2);
        rect = placeLocalNonOverlappingBox(
          sp.x,
          sp.y,
          twoLineW,
          twoLineH,
          prefDir || "e",
          14,
          placedBoxes,
          staticDots,
          panel.w,
          panel.h
        );
        if (rect) {
          boxW = twoLineW;
          boxH = twoLineH;
        } else {
          chosenSub = "";
        }
      }

      if (!rect) {
        const oneLineW = Math.min(panel.w - 16, wTitle + padX * 2);
        const oneLineH = Math.ceil(titleLineH + padY * 2);
        rect = placeLocalNonOverlappingBox(
          sp.x,
          sp.y,
          oneLineW,
          oneLineH,
          prefDir || "e",
          14,
          placedBoxes,
          staticDots,
          panel.w,
          panel.h
        );
        if (!rect) continue;
        boxW = oneLineW;
        boxH = oneLineH;
      }

      placedBoxes.push(rect);
      villageLayouts.push({
        lc,
        pl,
        sp,
        rect,
        boxW,
        boxH,
        titleText,
        chosenSub,
        titleSize,
        subSize,
        padX,
        padY,
        titleLineH,
      });
    }

    // Precompute secondary river/reference labels ONCE in remaining genuinely open space
    const baseLabels = [];
    if (!panel.mapReady) {
      for (const rl of spec.refLabels || []) {
        const sp = projectLocalGeo(panel, rl.lon, rl.lat);
        const tw = measureTextWidth(rl.text, 11.5, false, false);
        const box = { x1: sp.x - tw / 2 - 4, y1: sp.y - 13, x2: sp.x + tw / 2 + 4, y2: sp.y + 4 };
        if (box.x1 < 6 || box.x2 > panel.w - 6 || box.y1 < 6 || box.y2 > panel.h - 6) continue;
        if (!isLocalRectClear(box, placedBoxes, staticDots, 11, 4)) continue;
        placedBoxes.push(box);
        baseLabels.push({ kind: "ref", text: rl.text, x: sp.x, y: sp.y, isBorder: Boolean(rl.isBorder) });
      }
    }
    for (const wl of spec.waterLabels || []) {
      if (panel.mapReady && !wl.alwaysShow) continue;
      const sp = projectLocalGeo(panel, wl.lon, wl.lat);
      const tw = measureTextWidth(wl.text, 12.5, false, true);
      const box = { x1: sp.x - tw / 2 - 4, y1: sp.y - 14, x2: sp.x + tw / 2 + 4, y2: sp.y + 4 };
      if (box.x1 < 6 || box.x2 > panel.w - 6 || box.y1 < 6 || box.y2 > panel.h - 6) continue;
      if (!isLocalRectClear(box, placedBoxes, staticDots, 11, 4)) continue;
      placedBoxes.push(box);
      baseLabels.push({ kind: "water", text: wl.text, x: sp.x, y: sp.y });
    }

    const result = {
      isMobileScreen,
      staticDots,
      hudZones: getLocalHudExclusionZones(basinId),
      villageLayouts,
      baseLabels,
    };
    localVillageLayoutCache.set(cacheKey, result);
    return result;
  }

  function getLockedLocalActorDir(basinId, step, actor, boxW, boxH, layout, peerPlacements) {
    const panel = splitPanels[basinId];
    const cacheKey = `${step.index}:${basinId}:${actor.id}:${panel.w}x${panel.h}:${layout.isMobileScreen ? 1 : 0}`;
    const cached = localActorDirCache.get(cacheKey);
    if (cached) return cached;

    const br = branchesById.get(actor.branchId);
    const prefDir = (layout.isMobileScreen ? actor.mobileDir : actor.preferredDir) || actor.preferredDir || "n";
    const dirs = DIR_FALLBACKS[prefDir] || DIR_FALLBACKS.n;
    const offsets = [11, 15, 20];

    const eStart = actor.emergeStart ?? actor.startT ?? 0.05;
    const mEnd = actor.moveEnd ?? actor.endT ?? 0.6;
    const staticObstacleBoxes = [...layout.hudZones];
    for (const vl of layout.villageLayouts) {
      if ((vl.lc.revealAfter || 0) < mEnd - 0.02) {
        staticObstacleBoxes.push(vl.rect);
      }
    }

    const sampleUs = [];
    for (let i = 0; i <= 15; i++) {
      sampleUs.push(lerp(eStart + 0.01, mEnd - 0.01, i / 15));
    }

    let bestChoice = { dir: prefDir, offset: 11 };
    let bestScore = Infinity;

    for (let oi = 0; oi < offsets.length; oi++) {
      const offset = offsets[oi];
      for (let di = 0; di < dirs.length; di++) {
        const dir = dirs[di];
        let penalty = oi * 14 + di * 6;
        if (br && br.coords) {
          for (const su of sampleUs) {
            const prog = getLocalActorProgress(actor, su, false);
            if (prog.branchT <= 0.01) continue;
            const pt = sampleBranchAtT(br, prog.branchT);
            const sp = projectLocalGeo(panel, pt.lon, pt.lat);
            const r = rawRectInBounds(sp.x, sp.y, boxW, boxH, dir, offset, panel.w, panel.h, 0, 0);

            if (rectCoversPoint(r, sp.x, sp.y, 6.5)) penalty += 80;
            if (r.clampShift > 6) penalty += Math.min(40, (r.clampShift - 6) * 2.0);
            for (const ob of staticObstacleBoxes) {
              if (boxesOverlap(r, ob, 4)) penalty += 45;
            }
            for (const peer of peerPlacements || []) {
              const pProg = getLocalActorProgress(peer.actor, su, false);
              if (!pProg.active || pProg.branchT <= 0.01) continue;
              const pBr = branchesById.get(peer.actor.branchId);
              if (!pBr || !pBr.coords) continue;
              const pPt = sampleBranchAtT(pBr, pProg.branchT);
              const pSp = projectLocalGeo(panel, pPt.lon, pPt.lat);
              const pRect = rawRectInBounds(pSp.x, pSp.y, peer.boxW, peer.boxH, peer.dir, peer.offset, panel.w, panel.h, 0, 0);
              if (boxesOverlap(r, pRect, 5)) penalty += 60;
            }
          }
        }
        if (penalty < bestScore) {
          bestScore = penalty;
          bestChoice = { dir, offset };
          if (penalty === 0) break;
        }
      }
      if (bestScore === 0) break;
    }

    localActorDirCache.set(cacheKey, bestChoice);
    return bestChoice;
  }

  function syncSplitPanelFocus(step, u) {
    const ph = getActiveSplitPhase(step, u);
    const focus = ph ? ph.focus : "both";
    const vdoPanel = $("#carte-panel-vdo");
    const haiPanel = $("#carte-panel-hainaut");
    if (vdoPanel) {
      vdoPanel.classList.toggle("is-focus-basin", focus === "vdo");
      vdoPanel.classList.toggle("is-resting-basin", focus === "hainaut");
    }
    if (haiPanel) {
      haiPanel.classList.toggle("is-focus-basin", focus === "hainaut");
      haiPanel.classList.toggle("is-resting-basin", focus === "vdo");
    }
    const vdoBadge = $("#carte-badge-vdo");
    const haiBadge = $("#carte-badge-hainaut");
    if (vdoBadge && ph?.vdoBadge) {
      vdoBadge.textContent = ph.vdoBadge;
      vdoBadge.classList.toggle("is-active", focus === "vdo");
    }
    if (haiBadge && ph?.hainautBadge) {
      haiBadge.textContent = ph.hainautBadge;
      haiBadge.classList.toggle("is-active", focus === "hainaut");
    }
  }

  function renderOneLocalPanel(basinId, step) {
    const spec = LOCAL_BASINS[basinId];
    const panel = splitPanels[basinId];
    const cfg = step.splitConfig?.[basinId];
    const svg = $(spec.svgSel);
    if (!svg || !cfg) return;
    if (!panel.cam) measureSplitPanels();
    if (!panel.cam) return;

    svg.innerHTML = "";
    const baseGroup = renderLocalSvgBase(svg, basinId, panel);

    const reduced = prefersReducedMotion();
    const u = reduced ? 1 : clamp(stepProgress, 0, 1);
    const layout = computeStaticLocalVillageLayout(basinId, step);
    const compact = layout.isMobileScreen || panel.w < 440;

    // Render immutable precomputed river/reference labels
    for (const bl of layout.baseLabels) {
      const txt = svgEl("text", {
        class: bl.kind === "water" ? "carte-local-water-label" : "carte-local-ref-label",
        x: bl.x.toFixed(1),
        y: bl.y.toFixed(1),
        "text-anchor": "middle",
        ...(bl.kind === "ref" ? { "font-style": bl.isBorder ? "italic" : "normal" } : {}),
      });
      txt.textContent = bl.text;
      baseGroup.appendChild(txt);
    }

    const branchesLayer = svgEl("g", { class: "carte-local-branches" });
    const wavesLayer = svgEl("g", { class: "carte-local-waves" });
    const dotsLayer = svgEl("g", { class: "carte-local-dots" });
    const labelsLayer = svgEl("g", { class: "carte-local-labels" });
    svg.appendChild(branchesLayer);
    svg.appendChild(wavesLayer);
    svg.appendChild(dotsLayer);
    svg.appendChild(labelsLayer);

    // 1. Previous-step branches (softer archival weight so new Step 4 branches pop unmistakably)
    for (const bid of cfg.pastBranches || []) {
      const br = branchesById.get(bid);
      if (!br || !br.coords) continue;
      const col = ROLE_COLORS[br.role] || ROLE_COLORS.father;
      branchesLayer.appendChild(
        svgEl("path", {
          d: localPolylinePathD(panel, br.coords),
          fill: "none",
          stroke: col.color,
          "stroke-width": "2.4",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          opacity: "0.48",
        })
      );
    }

    // 2. Active 3-beat animated branches for this step + luminous wake + moving tips
    const arrivedTargetSet = new Set();
    const activeActorsToLabel = [];

    for (const actor of cfg.actors || []) {
      const br = branchesById.get(actor.branchId);
      if (!br || !br.coords) continue;
      const prog = getLocalActorProgress(actor, u, reduced);
      if (prog.branchT <= 0.005) continue;
      if (prog.arrived) arrivedTargetSet.add(actor.toPlace);

      const sliced = sliceBranchCoords(br, 0, prog.branchT);
      if (sliced.length >= 2) {
        const d = localPolylinePathD(panel, sliced);
        const col = ROLE_COLORS[actor.role] || ROLE_COLORS.father;
        branchesLayer.appendChild(
          svgEl("path", {
            d,
            fill: "none",
            stroke: col.glow,
            "stroke-width": "8.4",
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            opacity: "0.28",
          })
        );
        branchesLayer.appendChild(
          svgEl("path", {
            d,
            fill: "none",
            stroke: col.color,
            "stroke-width": "3.6",
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            opacity: "0.96",
          })
        );
      }

      // Moving dot during Beat 1 (emerge) & Beat 2 (travel)
      if (!reduced && prog.active) {
        const pt = sampleBranchAtT(br, prog.branchT);
        const sp = projectLocalGeo(panel, pt.lon, pt.lat);
        const col = ROLE_COLORS[actor.role] || ROLE_COLORS.father;
        dotsLayer.appendChild(
          svgEl("circle", {
            class: "carte-branch-tip",
            "data-actor-id": actor.id,
            cx: sp.x.toFixed(1),
            cy: sp.y.toFixed(1),
            r: (6.4 * easeOutCubic(prog.emergeT)).toFixed(1),
            fill: col.color,
            stroke: "#fffdf9",
            "stroke-width": "2.4",
            opacity: prog.emergeT.toFixed(2),
          })
        );
        const pillFade =
          prog.moveT > 0.84
            ? 1 - clamp((prog.moveT - 0.84) / 0.16, 0, 1)
            : prog.emergeT;
        if (pillFade > 0.04) {
          activeActorsToLabel.push({ actor, sp, opacity: pillFade });
        }
      }

      // One-shot arrival ripple right after reaching destination
      const mEnd = actor.moveEnd ?? actor.endT ?? 0.6;
      if (!reduced && prog.arrived && u <= mEnd + 0.12) {
        const waveT = clamp((u - mEnd) / 0.12, 0, 1);
        const destPl = placesById.get(actor.toPlace);
        if (destPl) {
          const sp = projectLocalGeo(panel, destPl.lon, destPl.lat);
          const col = ROLE_COLORS[actor.role] || ROLE_COLORS.father;
          wavesLayer.appendChild(
            svgEl("circle", {
              class: "carte-arrival-wave",
              cx: sp.x.toFixed(1),
              cy: sp.y.toFixed(1),
              r: lerp(8, 26, easeOutCubic(waveT)).toFixed(1),
              stroke: col.color,
              "stroke-width": "2.4",
              opacity: Math.max(0, (1 - waveT) * 0.65).toFixed(2),
            })
          );
        }
      }
    }

    // 3. Bi-color (blue father + red mother) hearth rings (supports phased activation & G7 bloom)
    for (const hEntry of cfg.hearthPlaces || []) {
      const pid = typeof hEntry === "string" ? hEntry : hEntry.id;
      const startAt = typeof hEntry === "string" ? 0 : hEntry.startAt ?? 0;
      const pulseWindow = typeof hEntry === "string" ? null : hEntry.pulseWindow || null;
      if (!reduced && u < startAt) continue;

      const pl = placesById.get(pid);
      if (!pl) continue;
      const sp = projectLocalGeo(panel, pl.lon, pl.lat);
      const hp = reduced || startAt === 0 ? 1 : easeOutCubic(clamp((u - startAt) / 0.12, 0, 1));
      const r = lerp(9, 13.5, hp);
      const op = (0.84 * hp).toFixed(2);
      wavesLayer.appendChild(
        svgEl("path", {
          d: `M ${sp.x.toFixed(1)},${(sp.y - r).toFixed(1)} A ${r.toFixed(1)},${r.toFixed(1)} 0 0 0 ${sp.x.toFixed(1)},${(sp.y + r).toFixed(1)}`,
          fill: "none",
          stroke: ROLE_COLORS.father.color,
          "stroke-width": "2.2",
          "stroke-linecap": "round",
          opacity: op,
        })
      );
      wavesLayer.appendChild(
        svgEl("path", {
          d: `M ${sp.x.toFixed(1)},${(sp.y - r).toFixed(1)} A ${r.toFixed(1)},${r.toFixed(1)} 0 0 1 ${sp.x.toFixed(1)},${(sp.y + r).toFixed(1)}`,
          fill: "none",
          stroke: ROLE_COLORS.mother.color,
          "stroke-width": "2.2",
          "stroke-linecap": "round",
          opacity: op,
        })
      );

      // Gentle bi-color halo pulse during active focus / G7 root bloom
      if (!reduced && pulseWindow && u >= pulseWindow[0] && u <= pulseWindow[1]) {
        const pt = clamp((u - pulseWindow[0]) / Math.max(0.01, pulseWindow[1] - pulseWindow[0]), 0, 1);
        const haloR = lerp(13.5, 25, easeOutCubic(pt));
        const haloOp = (Math.sin(pt * Math.PI) * 0.52).toFixed(2);
        wavesLayer.appendChild(
          svgEl("path", {
            d: `M ${sp.x.toFixed(1)},${(sp.y - haloR).toFixed(1)} A ${haloR.toFixed(1)},${haloR.toFixed(1)} 0 0 0 ${sp.x.toFixed(1)},${(sp.y + haloR).toFixed(1)}`,
            fill: "none",
            stroke: ROLE_COLORS.father.color,
            "stroke-width": "2.0",
            opacity: haloOp,
          })
        );
        wavesLayer.appendChild(
          svgEl("path", {
            d: `M ${sp.x.toFixed(1)},${(sp.y - haloR).toFixed(1)} A ${haloR.toFixed(1)},${haloR.toFixed(1)} 0 0 1 ${sp.x.toFixed(1)},${(sp.y + haloR).toFixed(1)}`,
            fill: "none",
            stroke: ROLE_COLORS.mother.color,
            "stroke-width": "2.0",
            opacity: haloOp,
          })
        );
      }
    }

    // 4. Clickable village nodes (established hubs + newly arrived villages)
    const renderedPlaces = new Set();
    const visibleVillageIds = [
      ...(cfg.hubPlaces || []),
      ...Array.from(arrivedTargetSet),
    ];
    for (const pid of visibleVillageIds) {
      if (renderedPlaces.has(pid)) continue;
      renderedPlaces.add(pid);
      const pl = placesById.get(pid);
      if (!pl) continue;
      const sp = projectLocalGeo(panel, pl.lon, pl.lat);

      const lblCfg = (cfg.labels || []).find((l) => l.placeId === pid);
      const isNew = Boolean(lblCfg && lblCfg.isNew);
      const roleCol = ROLE_COLORS[(lblCfg && lblCfg.role) || pl.role] || ROLE_COLORS.father;
      const dotR = isNew ? 6.8 : 5.6;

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
          cx: sp.x.toFixed(1),
          cy: sp.y.toFixed(1),
          r: "18",
          fill: "transparent",
        })
      );
      if (isNew) {
        g.appendChild(
          svgEl("circle", {
            cx: sp.x.toFixed(1),
            cy: sp.y.toFixed(1),
            r: "11",
            fill: roleCol.glow,
            opacity: "0.24",
          })
        );
      }
      g.appendChild(
        svgEl("circle", {
          class: "carte-city-dot",
          cx: sp.x.toFixed(1),
          cy: sp.y.toFixed(1),
          r: String(dotR),
          fill: selectedCityId === pl.id ? "#181411" : roleCol.color,
          stroke: "#fffdf9",
          "stroke-width": "2.4",
        })
      );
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
      dotsLayer.appendChild(g);
    }

    // 5. Render IMMUTABLE precomputed village labels (0.0px shift across all frames!)
    for (const vl of layout.villageLayouts) {
      const { lc, pl, sp, rect, boxW, boxH, titleText, chosenSub, titleSize, subSize, padX, padY, titleLineH } = vl;
      const revealAt = lc.revealAfter || 0;
      if (!reduced && u < revealAt) continue;
      const fade = reduced || revealAt === 0 ? 1 : easeOutCubic(clamp((u - revealAt) / 0.08, 0, 1));
      if (fade <= 0.02) continue;

      const roleCol = ROLE_COLORS[lc.role || pl.role] || ROLE_COLORS.both;
      appendLocalLeader(labelsLayer, sp.x, sp.y, rect, roleCol.color, fade * 0.78);

      const g = svgEl("g", {
        class: "carte-city-label-group",
        "data-label-place": pl.id,
        "data-local-basin": basinId,
        "data-anchor-dir": rect.dir || lc.dir || "e",
        "data-is-new": lc.isNew ? "true" : "false",
        opacity: fade.toFixed(2),
        style: "cursor:pointer;",
      });

      const roleCls = `is-${lc.role || pl.role || "both"}${lc.isNew ? " is-new-step" : ""}`;
      g.appendChild(
        svgEl("rect", {
          class: `carte-city-label-bg ${roleCls}`,
          x: rect.x1.toFixed(1),
          y: rect.y1.toFixed(1),
          width: boxW.toFixed(1),
          height: boxH.toFixed(1),
        })
      );

      const tY = rect.y1 + padY + titleLineH * 0.78;
      const tNode = svgEl("text", {
        class: "carte-city-label-text",
        x: (rect.x1 + padX).toFixed(1),
        y: tY.toFixed(1),
        "font-size": String(titleSize),
      });
      tNode.textContent = titleText;
      g.appendChild(tNode);

      if (chosenSub) {
        const sY = rect.y1 + padY + titleLineH + 14 * 0.78;
        const sNode = svgEl("text", {
          class: `carte-city-label-sub is-${lc.role || pl.role || "both"}`,
          x: (rect.x1 + padX).toFixed(1),
          y: sY.toFixed(1),
          "font-size": String(subSize),
        });
        sNode.textContent = chosenSub;
        g.appendChild(sNode);
      }

      g.addEventListener("click", (e) => {
        e.stopPropagation();
        openCityCard(pl.id);
      });
      labelsLayer.appendChild(g);
    }

    // 6. Render locked moving person pills (1 fixed direction per actor across entire flight -> 0 flips!)
    const peerPlacements = [];
    for (const item of activeActorsToLabel) {
      const { actor, sp, opacity } = item;
      const text = compact ? actor.shortName || actor.name : actor.name;
      const fontSize = compact ? 11.2 : 12.0;
      const boxW = Math.min(compact ? 152 : 196, measureTextWidth(text, fontSize, true) + 23);
      const boxH = 24;
      const lock = getLockedLocalActorDir(basinId, step, actor, boxW, boxH, layout, peerPlacements);
      peerPlacements.push({ actor, boxW, boxH, dir: lock.dir, offset: lock.offset });

      const rect = rawRectInBounds(sp.x, sp.y, boxW, boxH, lock.dir, lock.offset, panel.w, panel.h, 0, 0);
      const col = ROLE_COLORS[actor.role] || ROLE_COLORS.father;
      const pg = svgEl("g", {
        class: "carte-person-label-group",
        "data-actor-label": actor.id,
        "data-anchor-dir": lock.dir,
        opacity: opacity.toFixed(2),
      });
      pg.appendChild(
        svgEl("rect", {
          class: `carte-person-label-bg is-${actor.role}`,
          x: rect.x1.toFixed(1),
          y: rect.y1.toFixed(1),
          width: boxW.toFixed(1),
          height: boxH.toFixed(1),
        })
      );
      pg.appendChild(
        svgEl("circle", {
          cx: (rect.x1 + 9.5).toFixed(1),
          cy: (rect.y1 + boxH / 2).toFixed(1),
          r: "3.4",
          fill: col.color,
        })
      );
      const tn = svgEl("text", {
        class: `carte-person-label-text is-${actor.role}`,
        x: (rect.x1 + 17).toFixed(1),
        y: (rect.y1 + 16).toFixed(1),
        "font-size": String(fontSize),
      });
      tn.textContent = text;
      pg.appendChild(tn);
      labelsLayer.appendChild(pg);
    }

    updateLocalScaleBar(basinId);
  }

  function renderSplitPanels() {
    const step = STEPS[currentStepIdx];
    if (!isSplitStep(step)) return;
    const u = prefersReducedMotion() ? 1 : clamp(stepProgress, 0, 1);
    syncSplitPanelFocus(step, u);
    renderSplitOranieRibbon(step);
    renderOneLocalPanel("vdo", step);
    renderOneLocalPanel("hainaut", step);
  }

  function syncSplitModeUi() {
    const vp = $("#carte-viewport");
    const stage = $("#carte-split-stage");
    const mainSvg = $("#carte-svg");
    const splitActive = isSplitStep();
    if (vp) {
      vp.classList.toggle("is-split-mode", splitActive);
      if (splitActive) vp.classList.remove("is-static-poster");
    }
    if (stage) stage.setAttribute("aria-hidden", splitActive ? "false" : "true");
    if (mainSvg) mainSvg.setAttribute("aria-hidden", splitActive ? "true" : "false");

    if (splitActive) {
      renderSplitOranieRibbon(STEPS[currentStepIdx]);
      measureSplitPanels();
      initSplitMapLibreIfPossible();
    } else if (useMapLibre && map) {
      requestAnimationFrame(() => {
        measureViewport();
        if (map) map.resize();
      });
    }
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
    if (isSplitStep()) {
      renderSplitPanels();
      updateOdometer();
      syncSlider();
      return;
    }
    if (useMapLibre) {
      updateMapLibreGeoSources();
    }
    renderFallbackGeoAndBranches();
    renderActiveBranchesSvg();
    renderWavesHearthsAndActors();
    updateScaleBar();
    updateOdometer();
    syncSlider();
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

    if (isSplitStep(step)) {
      if (!reduced) {
        if (isPlaying) {
          splitRevealAnim = null;
          stepProgress = Math.min(1, stepProgress + dt / (step.durationMs || 9200));
          if (stepProgress >= 1) {
            if (currentStepIdx < STEPS.length - 1) {
              goToStep(currentStepIdx + 2, { instant: false, fromAutoAdvance: true });
            } else {
              setPlaying(false);
            }
          }
        } else if (splitRevealAnim) {
          const rawT = clamp((nowTs - splitRevealAnim.startTs) / splitRevealAnim.durMs, 0, 1);
          stepProgress = rawT;
          if (rawT >= 1) splitRevealAnim = null;
        }
      }
      renderAllLayers();
      const keepSplitRunning = !reduced && (isPlaying || Boolean(splitRevealAnim));
      if (keepSplitRunning && isVisible) {
        rafId = requestAnimationFrame(tickFrame);
      } else {
        rafId = null;
      }
      return;
    }

    if (!isFreeExplore && !reduced) {
      if (isPlaying) {
        if (crossStepTransition) {
          const transT = clamp((nowTs - crossStepTransition.startTs) / crossStepTransition.durMs, 0, 1);
          if (transT >= 1) crossStepTransition = null;
        } else {
          stepProgress = Math.min(1, stepProgress + dt / (step.durationMs || 11800));
          if (stepProgress >= 1) {
            if (currentStepIdx < STEPS.length - 1) {
              goToStep(currentStepIdx + 2, { instant: false, fromAutoAdvance: true });
            } else {
              setPlaying(false);
            }
          }
        }
      } else if (crossStepTransition) {
        const transT = clamp((nowTs - crossStepTransition.startTs) / crossStepTransition.durMs, 0, 1);
        if (transT >= 1) crossStepTransition = null;
      }
    }

    if (!isFreeExplore) {
      const targetPose = evaluateStepCamera(currentStepIdx, stepProgress);
      if (useMapLibre && map) {
        if (crossStepTransition && !reduced) {
          const rawT = clamp((nowTs - crossStepTransition.startTs) / crossStepTransition.durMs, 0, 1);
          const e = easeInOutSine(rawT);
          applyMapLibreCameraPose(interpolatePoseMercator(crossStepTransition.fromPose, targetPose, e));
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
      } else {
        mlPose = { ...targetPose };
        svgCam = poseToSvgCam(targetPose);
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
    const totalVal = Math.round((currentStepIdx + clamp(stepProgress, 0, 1)) * 100);
    slider.value = String(clamp(totalVal, 0, STEPS.length * 100));
    slider.style.setProperty("--attr-min", slider.min || "0");
    slider.style.setProperty("--attr-max", slider.max || String(STEPS.length * 100));
    slider.style.setProperty("--control-value", slider.value);
    const phase = getCurrentPhase(step, stepProgress);
    const phaseLabel =
      phase === "intro-nicole"
        ? "Villers-Cotterêts"
        : phase === "intro-parents"
        ? "Apparition des parents"
        : phase === "move"
        ? "Déplacement vers les lieux de naissance"
        : "Villes de naissance";
    slider.setAttribute("aria-valuetext", `Séquence ${step.index} sur 4 (${step.code}) · ${phaseLabel}`);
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
    if (actEl) actEl.textContent = `ÉTAPE ${step.index} / 4 · ${step.code.replace(/^\d+\s*·\s*/, "").toUpperCase()}`;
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

        const textWrap = document.createElement("span");
        textWrap.className = "carte-roster-text";
        if (item.mobileLabel) {
          const dLbl = document.createElement("span");
          dLbl.className = "carte-label-desktop";
          dLbl.textContent = fmtTypo(item.label);
          const mLbl = document.createElement("span");
          mLbl.className = "carte-label-mobile";
          mLbl.textContent = fmtTypo(item.mobileLabel);
          textWrap.appendChild(dLbl);
          textWrap.appendChild(mLbl);
        } else {
          textWrap.appendChild(document.createTextNode(fmtTypo(item.label)));
        }
        if (item.place) {
          const pl = document.createElement("span");
          pl.className = "carte-roster-place";
          if (item.mobilePlace) {
            const dPl = document.createElement("span");
            dPl.className = "carte-label-desktop";
            dPl.textContent = ` · ${fmtTypo(item.place)}`;
            const mPl = document.createElement("span");
            mPl.className = "carte-label-mobile";
            mPl.textContent = ` · ${fmtTypo(item.mobilePlace)}`;
            pl.appendChild(dPl);
            pl.appendChild(mPl);
          } else {
            pl.textContent = ` · ${fmtTypo(item.place)}`;
          }
          textWrap.appendChild(pl);
        }
        tag.appendChild(textWrap);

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
        const rawKin = p.relation_short || p.relation_to_nicole || "";
        kin.textContent = rawKin
          .replace(/Ton arrière-arrière-GP/gi, "5ᵉ génération")
          .replace(/Ta arrière-arrière-GM/gi, "5ᵉ génération")
          .replace(/Ancêtre · 7e gén\./gi, "7ᵉ génération")
          .replace(/Ancêtre · 6e gén\./gi, "6ᵉ génération")
          .replace(/Ancêtre · 5e gén\./gi, "5ᵉ génération")
          .replace(/\bv\.\s*(\d{4})/g, "vers\u00a0$1");
        const name = document.createElement("span");
        name.className = "carte-person-chip-name";
        name.textContent = `${p.short_name}\u00a0→`;
        btn.appendChild(kin);
        btn.appendChild(name);
        btn.addEventListener("click", () => {
          if (openPersonDialogFn) openPersonDialogFn(p.id);
        });
        peopleHost.appendChild(btn);
      }
    }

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
      n.textContent = step.shortLabel || step.code;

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
    if (label) label.textContent = isPlaying ? "Pause" : "Lancer le voyage";
    if (icon) icon.textContent = isPlaying ? "⏸" : "▶";

    if (isPlaying) {
      isFreeExplore = false;
      updateExploreUi();
      closeCityCard();
      if (currentStepIdx === STEPS.length - 1 && stepProgress >= 0.99) {
        goToStep(1, { instant: false, autoplay: true });
      } else if (stepProgress >= 0.96) {
        goToStep(currentStepIdx + 1, { instant: false, autoplay: true });
      } else {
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
      if (isSplitStep()) {
        measureSplitPanels();
      } else if (useMapLibre && map) {
        map.resize();
      }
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
    splitRevealAnim = null;
    updateExploreUi();

    const step = STEPS[currentStepIdx];
    const reduced = prefersReducedMotion();
    const splitTarget = isSplitStep(step);

    if (hasExplicitProgress) {
      stepProgress = clamp(opts.progress, 0, 1);
    } else if (reduced) {
      stepProgress = 1;
    } else if (autoplay || fromAutoAdvance) {
      stepProgress = 0;
    } else if (idx === 0) {
      // Step 1 always rests zoomed on Nicole's star alone so clicking "Lancer le voyage" flows directly without jumping
      stepProgress = 0;
    } else if (instant) {
      stepProgress = 1;
    } else if (splitTarget) {
      // Clear sequential zoom-by-zoom reveal when clicking Step 3 or Step 4
      stepProgress = 0;
      splitRevealAnim = { startTs: performance.now(), durMs: step.index === 4 ? 6400 : 5200 };
    } else {
      stepProgress = 1;
    }

    if (autoplay && !reduced) {
      isVisible = true;
      showGraceUntil = performance.now() + 1100;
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
      if (label) label.textContent = "Lancer le voyage";
      if (icon) icon.textContent = "▶";
    }

    syncSplitModeUi();

    if (splitTarget) {
      crossStepTransition = null;
      svgCamAnim = null;
      // Ensure panel geometry is fresh on the next frame (especially on mobile where viewport height transitions)
      requestAnimationFrame(() => {
        measureSplitPanels();
        renderAllLayers();
      });
    } else if (useMapLibre && map) {
      const targetPose = evaluateStepCamera(currentStepIdx, stepProgress);
      const isSeamlessAdjacentAuto = fromAutoAdvance && idx === prevIdx + 1;
      const distDeg = Math.hypot(targetPose.lon - prevPose.lon, targetPose.lat - prevPose.lat);
      const dZoom = Math.abs(targetPose.zoom - prevPose.zoom);
      if (instant || reduced || hasExplicitProgress || isSeamlessAdjacentAuto || (distDeg < 0.05 && dZoom < 0.15)) {
        crossStepTransition = null;
        applyMapLibreCameraPose(targetPose);
      } else {
        const durMs = clamp(Math.round(700 + dZoom * 140 + distDeg * 45), 700, 1300);
        crossStepTransition = {
          fromPose: prevPose,
          startTs: performance.now(),
          durMs,
        };
      }
    } else {
      const targetPose = evaluateStepCamera(currentStepIdx, stepProgress);
      mlPose = { ...targetPose };
      const targetCam = poseToSvgCam(targetPose);
      if (instant || reduced || hasExplicitProgress) {
        svgCam = { ...targetCam };
        svgCamAnim = null;
      } else {
        svgCamAnim = {
          from: { ...svgCam },
          to: { ...targetCam },
          startTs: performance.now(),
          durMs: 850,
        };
      }
    }

    renderNarrativeFolio();
    renderAllLayers();
    if (isPlaying || crossStepTransition || svgCamAnim || splitRevealAnim) ensureLoop();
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
    if (
      window.location.protocol === "file:" ||
      window.__CARTE_FORCE_SVG__ ||
      new URLSearchParams(window.location.search).get("map") === "svg"
    ) {
      return false;
    }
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
    const targetPose = evaluateStepCamera(currentStepIdx, stepProgress);
    mlPose = { ...targetPose };
    svgCam = poseToSvgCam(targetPose);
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
        if (
          e.originalEvent &&
          e.originalEvent.target.closest(".carte-city-node, .carte-city-label-group, .carte-person-label-group")
        ) {
          return;
        }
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
      if (e.target.closest("button, aside, .carte-city-node, .carte-city-label-group, .carte-person-label-group")) return;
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
      if (!dragMoved && !e.target.closest(".carte-city-card, .carte-city-node, .carte-city-label-group, .carte-person-label-group, button")) {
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
          if (map.getZoom() > 9.0) {
            map.easeTo({ center: [2.2, 46.8], zoom: 5.2, pitch: 12, bearing: 0, duration: 750 });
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
      if (currentStepIdx > 0) {
        goToStep(currentStepIdx, { instant: false, autoplay: false });
      }
    });

    $("#carte-btn-next")?.addEventListener("click", () => {
      isVisible = true;
      initMapLibreIfPossible();
      if (currentStepIdx < STEPS.length - 1) {
        goToStep(currentStepIdx + 2, { instant: false, autoplay: false });
      }
    });

    const slider = $("#carte-scrubber");
    slider?.addEventListener("input", () => {
      isVisible = true;
      initMapLibreIfPossible();
      setPlaying(false, { userAction: true });
      const raw = clamp(Number(slider.value) || 0, 0, STEPS.length * 100);
      const stepNum = raw >= STEPS.length * 100 ? STEPS.length : Math.floor(raw / 100) + 1;
      const localU = raw >= STEPS.length * 100 ? 1 : (raw % 100) / 100;
      goToStep(stepNum, { instant: true, progress: localU });
    });

    $("#carte-split-stage")?.addEventListener("click", (e) => {
      if (
        !e.target.closest(
          ".carte-city-card, .carte-city-node, .carte-city-label-group, .carte-person-label-group, .carte-split-oranie-link, button"
        )
      ) {
        if (selectedCityId) {
          closeCityCard();
          renderAllLayers();
        }
      }
    });

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => {
        if (!isVisible) return;
        measureViewport();
        if (isSplitStep()) {
          measureSplitPanels();
        } else if (useMapLibre && map) {
          map.resize();
          if (!isFreeExplore && !crossStepTransition) {
            applyMapLibreCameraPose(evaluateStepCamera(currentStepIdx, stepProgress));
          }
        } else if (!isFreeExplore && !svgCamAnim) {
          const targetPose = evaluateStepCamera(currentStepIdx, stepProgress);
          mlPose = { ...targetPose };
          svgCam = poseToSvgCam(targetPose);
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
    if (isSplitStep()) measureSplitPanels();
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

    if (window.location.hash === "#voyage") {
      requestAnimationFrame(() => {
        const carteSec = document.getElementById("carte");
        if (carteSec) {
          carteSec.scrollIntoView({ behavior: "instant", block: "start" });
          onShow(1, false, {});
        }
      });
    }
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
      stepProgress = 0;
      updateOdometer();
      renderNarrativeFolio();
    }
  }

  function onEnterViewport() {
    if (!initialized) return;
    isVisible = true;
    measureViewport();
    initMapLibreIfPossible();
    if (useMapLibre && map) map.resize();
    if (!hasAutoStartedOnce && !isPlaying && !isFreeExplore) {
      hasAutoStartedOnce = true;
      goToStep(1, { instant: true, progress: 0, autoplay: false });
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

      const targetStep = initialFinale ? STEPS.length : initialStep || currentStepIdx + 1;
      const hasProgress = typeof opts.progress === "number" && Number.isFinite(opts.progress);
      const shouldAutoPlay = Boolean(opts.autoplay) && !prefersReducedMotion() && !userPausedManually;
      hasAutoStartedOnce = true;

      const defaultProgress = targetStep === 1 && !initialFinale && !shouldAutoPlay ? 0 : 1;
      goToStep(targetStep, {
        instant: true,
        progress: hasProgress ? opts.progress : defaultProgress,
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
      viewMode: isSplitStep() ? "split-local" : "single-global",
      mapStyleReady,
      splitReady: {
        vdo: splitPanels.vdo.mapReady,
        hainaut: splitPanels.hainaut.mapReady,
      },
      currentStep: currentStepIdx + 1,
      currentAct: currentStepIdx + 1,
      stepCode: STEPS[currentStepIdx].code,
      phase: getCurrentPhase(),
      splitPhase: isSplitStep() ? getActiveSplitPhase() : null,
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
