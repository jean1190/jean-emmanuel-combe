/* Living Heritage 2.5D Cinematic Atlas — « La Carte » (?vue=carte)
 * MapLibre GL JS 2.5D vector+relief cartography (local vendor/maplibre-gl.js, free keyless OpenFreeMap + Esri Shaded Relief)
 * with seamless offline Natural Earth SVG vector fallback (data/carte-geo.js).
 * 7 continuous 60fps documentary acts (~1695 -> 1946) tracing Nicole Moreau's ancestors across 4 territories
 * up to her birth in Villers-Cotterêts (31 December 1946).
 * Single source of truth: data/arbre-nicole.json — zero invented facts, zero excluded names.
 */

(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const EARTH_RADIUS_KM = 6371.0;

  const BRANCH_COLORS = {
    "val-doise-aisne": { color: "#1d3f57", glow: "#3b769e", tint: "#f1f6fa", border: "#82a0b6" },
    "belgique-hainaut": { color: "#234d38", glow: "#3e8b65", tint: "#f0f7f3", border: "#80a993" },
    "oran-tlemcen": { color: "#8c4119", glow: "#d26f32", tint: "#fbf3ec", border: "#c59373" },
    confluence: { color: "#9c7228", glow: "#e0ab43", tint: "#fdf7e7", border: "#c8a35a" },
  };

  // All 12 attested ancestral places with verified WGS84 coordinates
  const PLACES = [
    {
      id: "eragny",
      name: "Éragny-sur-Oise",
      shortName: "Éragny-sur-Oise",
      region: "Val-d'Oise (95) · Boucle de l'Oise",
      lon: 2.0914,
      lat: 49.0178,
      branch: "val-doise-aisne",
      cluster: "vdo",
      prefDir: "se",
      summary:
        "Berceau des vignerons et cultivateurs Moreau, Valleran, Trou, Davion, Mathière et Maillot dès le XVIIIe siècle (sous Louis XV). Germain Valleran y signe le Cahier de doléances du 25 février 1789 ; double mariage en miroir Trou × Davion le 11 octobre 1796 ; double mariage Moreau × Valleran le 28 janvier 1805 ; naissance de Marie Zoé Trou à Neuville en 1838 et de ton grand-père Louis Désiré Moreau en 1862.",
      personIds: [
        "marie-jeanne-leroux",
        "christophe-moreau",
        "germain-valleran",
        "pierre-trou",
        "genevieve-mathiere",
        "philippe-davion",
        "marie-marguerite-genevieve-maillot",
        "louis-moreau-1781",
        "honorine-valleran",
        "jean-francois-trou-1769",
        "marie-marguerite-davion",
        "antoine-hubert-moreau",
        "marie-therese-pincebourde",
        "jean-francois-trou-1797",
        "louis-moreau-1835",
        "marie-zoe-trou",
        "louis-desire-moreau",
      ],
    },
    {
      id: "cergy",
      name: "Cergy",
      shortName: "Cergy",
      region: "Val-d'Oise (95) · Coteaux de l'Oise",
      lon: 2.0631,
      lat: 49.0361,
      branch: "val-doise-aisne",
      cluster: "vdo",
      prefDir: "nw",
      summary:
        "Village vigneron des ancêtres Pincebourde (naissance de Michel Mellon Pincebourde le 23 février 1784, fils de Charles François Mellon Pincebourde, disparu en 1809, et de Geneviève Simon) et chef-lieu du canton où Jean-Louis Petit (23 ans) épouse Marie-Jeanne Naftel (36 ans) au Temple décadaire le 27 août 1799 (10 fructidor an VII).",
      personIds: [
        "charles-francois-mellon-pincebourde",
        "genevieve-simon",
        "michel-mellon-pincebourde",
        "jean-louis-petit",
        "marie-jeanne-naftel",
      ],
    },
    {
      id: "pontoise",
      name: "Pontoise",
      shortName: "Pontoise",
      region: "Val-d'Oise (95) · Vallée de l'Oise",
      lon: 2.1008,
      lat: 49.051,
      branch: "val-doise-aisne",
      cluster: "vdo",
      prefDir: "ne",
      summary:
        "Ville de Louis Delaisse, maître tailleur d'habits (rue de la Savatterie, signataire du Cahier de doléances des Maîtres Tailleurs le 23 février 1789), et de Marie Louise Lastier, où naît Marie Thérèse Delaisse le 22 octobre 1783 avant d'être adoptée à Éragny. Dernier domicile connu de Charles François Mellon Pincebourde avant sa disparition en 1809.",
      personIds: [
        "louis-delaisse",
        "marie-louise-lastier",
        "marie-therese-delaisse",
        "charles-francois-mellon-pincebourde",
      ],
    },
    {
      id: "jouy-le-moutier",
      name: "Jouy-le-Moutier (Vincourt)",
      shortName: "Jouy-le-Moutier",
      region: "Val-d'Oise (95) · Hameaux de Vincourt & Glatigny",
      lon: 2.038,
      lat: 49.011,
      branch: "val-doise-aisne",
      cluster: "vdo",
      prefDir: "sw",
      summary:
        "Hameaux de Vincourt et Glatigny (vignerons Naftel dès ~1732 avec le doyen du Val-d'Oise Philippe Naftel et Marie-Marthe Robert, Jean Petit v. 1742 et Marie-Jeanne Allain, Crosnier). Le 16 novembre 1830, Jean François Trou (de Neuville) y épouse Marie Jeanne Petit (de Glatigny). Le 9 juin 1894, ton grand-père Louis Désiré Moreau y épouse Hortense Delabre venue de Belgique ; leur premier fils, ton oncle Sergent Louis Moreau, y naît en 1896.",
      personIds: [
        "philippe-naftel",
        "marie-marthe-robert",
        "jean-petit",
        "marie-jeanne-allain",
        "jean-louis-petit",
        "marie-jeanne-naftel",
        "marie-jeanne-petit",
        "jean-francois-trou-1797",
        "marie-anne-crosnier",
        "louis-desire-moreau",
        "hortense-delabre",
        "sergent-louis-moreau",
      ],
    },
    {
      id: "ellezelles",
      name: "Ellezelles & Lahamaide",
      shortName: "Ellezelles",
      region: "Hainaut, Belgique · Pays des Collines (La Spilette, la Haissette & Lahamaide)",
      lon: 3.6819,
      lat: 50.7347,
      branch: "belgique-hainaut",
      cluster: null,
      prefDir: "ne",
      summary:
        "Village belge du Hainaut (Pays des Collines) et sa section voisine de Lahamaide, verrouillés à 100 % sur 9 scans originaux AGATHA jusqu'à la fin du XVIIe siècle (~1695–1700) : au hameau de la Haissette vivent la fileuse Élisabeth Lagneau (v. 1741–1809, épouse de Nicolas François Delabre né à Lahamaide v. 1734) et Jeanne Catherine Carlier († 1815), épouse du doyen daté de tout l'arbre, l'ouvrier de bois nonagénaire Jean-Baptiste Cornil (v. 1725–1815, 90 ans, fils de Jean-Baptiste Cornil × Marie Joseph Mansart ~1695–1700) ; au hameau de la Spilette, trois générations de fileurs de lin Hardy–Taverne (v. 1782–1834) mènent au mariage de Vénérand Delabre × Adèle Hardy (3 janvier 1856) et à ta grand-mère Hortense Delabre (1871).",
      personIds: [
        "hortense-delabre",
        "venerand-delabre",
        "adele-hardy",
        "charles-francois-delabre",
        "jeanne-catherine-cornil",
        "marie-augustine-hardy",
        "nicolas-francois-delabre",
        "elisabeth-lagneau",
        "jean-baptiste-cornil",
        "jeanne-catherine-carlier",
        "nicolas-hardy",
        "eleonore-taverne",
        "pierre-delabre",
        "marie-francoise-donfour",
        "philippe-lagneau",
        "marie-anne-hanselin",
        "jean-baptiste-cornil-pere",
        "marie-joseph-mansart",
        "alexis-carlier",
        "marie-francoise-homnoi",
      ],
    },
    {
      id: "tlemcen",
      name: "Tlemcen",
      shortName: "Tlemcen",
      region: "Algérie · Département d'Oran",
      lon: -1.315,
      lat: 34.8783,
      branch: "oran-tlemcen",
      cluster: null,
      prefDir: "sw",
      summary:
        "Ville natale de ton arrière-grand-père maternel Judas Bentata (né vers 1857), qui s'établit ensuite comme commerçant à Oran.",
      personIds: ["judas-bentata"],
    },
    {
      id: "oran",
      name: "Oran",
      shortName: "Oran",
      region: "Algérie · Rive méditerranéenne",
      lon: -0.6331,
      lat: 35.6969,
      branch: "oran-tlemcen",
      cluster: null,
      prefDir: "e",
      summary:
        "Ville natale de tes grands-parents maternels Élie Serfati (13 novembre 1884, fils du brocanteur Abraham Serfati et de Messaouda Consani) et Djohar Bentata (21 novembre 1885, fille de Judas Bentata et de Ricca Cohen). Ils s'y marient le 30 juin 1920 avant de traverser la Méditerranée.",
      personIds: [
        "elie-serfati",
        "djohar-bentata",
        "abraham-serfati",
        "messaouda-consani",
        "judas-bentata",
        "ricca-cohen",
      ],
    },
    {
      id: "silly-la-poterie",
      name: "Silly-la-Poterie",
      shortName: "Silly-la-Poterie",
      region: "Aisne (02) · Valois",
      lon: 3.1497,
      lat: 49.1964,
      branch: "val-doise-aisne",
      cluster: "valois",
      prefDir: "se",
      summary:
        "Commune de l'Aisne où s'installent Louis Désiré Moreau et Hortense Delabre. Ton père Jean André Louis Moreau y naît le 26 août 1913 ; c'est aussi le dernier domicile légal de ton oncle Sergent Louis Moreau.",
      personIds: [
        "jean-andre-louis-moreau",
        "sergent-louis-moreau",
        "louis-desire-moreau",
        "hortense-delabre",
      ],
    },
    {
      id: "filain",
      name: "Filain (Chemin des Dames)",
      shortName: "Filain",
      region: "Aisne (02) · Front de l'Aisne",
      lon: 3.5553,
      lat: 49.4589,
      branch: "val-doise-aisne",
      cluster: null,
      prefDir: "e",
      summary:
        "Lieu où ton oncle paternel, le Sergent Louis Moreau (294e RI, né en 1896 à Jouy-le-Moutier), tombe « Mort pour la France » le 25 mai 1917, à tout juste 20 ans.",
      personIds: ["sergent-louis-moreau"],
    },
    {
      id: "varennes-les-nevers",
      name: "Varennes-lès-Nevers",
      shortName: "Varennes-lès-Nevers",
      region: "Nièvre (58) · Cité Ouvrière (auj. Varennes-Vauzelles)",
      lon: 3.1478,
      lat: 47.0128,
      branch: "oran-tlemcen",
      cluster: null,
      prefDir: "e",
      summary:
        "Cité Ouvrière (40 avenue des Marronniers en 1923, puis 1 avenue des Pruniers en 1925) : point d'ancrage en métropole de tes grands-parents maternels Élie Serfati (rectifieur) et Djohar Bentata, où naissent ton oncle Léon Serfati le 19 avril 1923 puis ta mère Louise Serfati le 10 avril 1925.",
      personIds: ["louise-serfati", "leon-serfati", "elie-serfati", "djohar-bentata"],
    },
    {
      id: "oigny-en-valois",
      name: "Oigny-en-Valois",
      shortName: "Oigny-en-Valois",
      region: "Aisne (02) · Forêt de Retz",
      lon: 3.1364,
      lat: 49.2206,
      branch: "confluence",
      cluster: "valois",
      prefDir: "e",
      summary:
        "Village de l'Aisne où tes parents Jean André Louis Moreau et Louise Serfati se marient le 5 décembre 1942 en pleine Occupation, suivis par ton oncle Léon Serfati le 13 novembre 1943, et où tes parents résident lors de ta naissance en 1946.",
      personIds: ["jean-andre-louis-moreau", "louise-serfati", "leon-serfati"],
    },
    {
      id: "villers-cotterets",
      name: "Villers-Cotterêts",
      shortName: "Villers-Cotterêts",
      region: "Aisne (02) · 32, rue du 18 Juillet",
      lon: 3.0906,
      lat: 49.2533,
      branch: "confluence",
      cluster: "valois",
      prefDir: "nw",
      isNicole: true,
      summary:
        "Point d'aboutissement des quatre terres familiales : tu y nais le 31 décembre 1946 à 12 h 45, 32 rue du 18 Juillet, fille de Jean André Louis Moreau et de Louise Serfati.",
      personIds: ["nicole-moreau", "jean-andre-louis-moreau", "louise-serfati"],
    },
  ];

  // Historical migration & convergence trajectories with realistic geographic splines
  const ARCS = [
    {
      id: "cergy-eragny",
      from: "cergy",
      to: "eragny",
      branch: "val-doise-aisne",
      act: 1,
      curve: -0.22,
      km: 3,
      label: "Pincebourde · Cergy → Éragny",
    },
    {
      id: "pontoise-eragny",
      from: "pontoise",
      to: "eragny",
      branch: "val-doise-aisne",
      act: 1,
      curve: 0.25,
      km: 4,
      label: "Delaisse · Pontoise → Éragny",
    },
    {
      id: "tlemcen-oran",
      from: "tlemcen",
      to: "oran",
      branch: "oran-tlemcen",
      act: 2,
      waypoints: [
        [-1.315, 34.8783],
        [-1.12, 35.18],
        [-0.90, 35.47],
        [-0.6331, 35.6969],
      ],
      km: 110,
      label: "Bentata · Tlemcen → Oran",
    },
    {
      id: "ellezelles-jouy",
      from: "ellezelles",
      to: "jouy-le-moutier",
      branch: "belgique-hainaut",
      act: 3,
      waypoints: [
        [3.6819, 50.7347],
        [3.38, 50.28],
        [2.98, 49.84],
        [2.56, 49.42],
        [2.038, 49.011],
      ],
      km: 225,
      label: "Hortense Delabre · Ellezelles → Jouy-le-Moutier",
    },
    {
      id: "eragny-jouy",
      from: "eragny",
      to: "jouy-le-moutier",
      branch: "val-doise-aisne",
      act: 3,
      curve: 0.24,
      km: 4,
      subtle: true,
      label: "Louis Désiré Moreau · Éragny → Vincourt",
    },
    {
      id: "jouy-silly",
      from: "jouy-le-moutier",
      to: "silly-la-poterie",
      branch: "val-doise-aisne",
      act: 4,
      waypoints: [
        [2.038, 49.011],
        [2.42, 49.13],
        [2.82, 49.17],
        [3.1497, 49.1964],
      ],
      km: 84,
      label: "Moreau–Delabre · Jouy-le-Moutier → Silly-la-Poterie",
    },
    {
      id: "silly-filain",
      from: "silly-la-poterie",
      to: "filain",
      branch: "val-doise-aisne",
      act: 4,
      waypoints: [
        [3.1497, 49.1964],
        [3.30, 49.31],
        [3.44, 49.40],
        [3.5553, 49.4589],
      ],
      km: 41,
      memorial: true,
      label: "Sergent Louis Moreau · Silly → Filain (1917)",
    },
    {
      id: "oran-varennes",
      from: "oran",
      to: "varennes-les-nevers",
      branch: "oran-tlemcen",
      act: 5,
      // Credible Mediterranean maritime corridor: Oran -> open sea east of Balearics -> Gulf of Lion -> Marseille coast -> Rhône valley -> Varennes-lès-Nevers
      waypoints: [
        [-0.6331, 35.6969],
        [0.45, 37.05],
        [2.15, 38.85],
        [3.85, 40.75],
        [4.92, 42.35],
        [5.34, 43.28],
        [4.84, 44.85],
        [4.55, 45.88],
        [3.88, 46.52],
        [3.1478, 47.0128],
      ],
      seaUntilT: 0.62,
      km: 1297,
      maritime: true,
      label: "Élie Serfati & Djohar Bentata · Traversée de la Méditerranée",
    },
    {
      id: "varennes-oigny",
      from: "varennes-les-nevers",
      to: "oigny-en-valois",
      branch: "oran-tlemcen",
      act: 6,
      waypoints: [
        [3.1478, 47.0128],
        [2.92, 47.62],
        [2.85, 48.24],
        [2.98, 48.80],
        [3.1364, 49.2206],
      ],
      km: 245,
      label: "Louise Serfati · Varennes-lès-Nevers → Oigny-en-Valois",
    },
    {
      id: "silly-oigny",
      from: "silly-la-poterie",
      to: "oigny-en-valois",
      branch: "val-doise-aisne",
      act: 6,
      // Subtle eastern arc so Jean Moreau's arrival from Silly stays visually distinct from Louise ascending from south
      waypoints: [
        [3.1497, 49.1964],
        [3.24, 49.195],
        [3.26, 49.22],
        [3.1364, 49.2206],
      ],
      km: 3,
      label: "Jean Moreau · Silly-la-Poterie → Oigny-en-Valois",
    },
    {
      id: "oigny-villers",
      from: "oigny-en-valois",
      to: "villers-cotterets",
      branch: "confluence",
      act: 7,
      waypoints: [
        [3.1364, 49.2206],
        [3.122, 49.236],
        [3.108, 49.246],
        [3.0906, 49.2533],
      ],
      km: 5,
      golden: true,
      label: "Oigny-en-Valois → Villers-Cotterêts (31/12/1946)",
    },
  ];

  // 7 Chronological Cinematic Acts (~1732 -> 1946)
  const ACTS = [
    {
      index: 1,
      roman: "I",
      yearStart: 1732,
      yearEnd: 1810,
      eraLabel: "vers 1732 – 1810",
      shortYear: "1732–1810",
      shortPlace: "Val-d'Oise",
      distanceLabel: "env. 4 km · Oise",
      mobileDist: "4 km",
      branch: "val-doise-aisne",
      title: "Les racines vigneronnes du Val-d'Oise",
      kinship:
        "Tes seize ancêtres paternels du Val-d'Oise (7ᵉ génération complète, vers 1732 sous Louis XV) : Moreau, Valleran, Pincebourde, Delaisse, Trou, Davion, Petit et Naftel.",
      text: "Tout commence sur les coteaux de l'Oise, vers 1732 sous Louis XV avec Philippe Naftel (doyen du Val-d'Oise, vigneron à Glatigny) et Marie-Marthe Robert († 1794), ainsi que Jean Petit (vers 1742) et Marie-Jeanne Allain à Vincourt : leurs enfants Jean-Louis Petit (23 ans) et Marie-Jeanne Naftel (36 ans) se marient au Temple décadaire de Cergy le 27 août 1799. À Éragny et Neuville vivent Christophe Moreau (vers 1745), Germain Valleran (signataire du Cahier de 1789), Marie Jeanne Leroux (vers 1741–1788), Pierre Trou × Geneviève Mathière et Philippe Davion × Marie Marguerite Geneviève Maillot, dont les enfants célèbrent un double mariage en miroir le 11 octobre 1796. À Pontoise, le maître tailleur Louis Delaisse signe le 23 février 1789 le cahier de sa corporation ; sa fille orpheline Marie Thérèse, adoptée à Éragny, y épouse en 1810 Michel Mellon Pincebourde, venu de Cergy.",
      note: null,
      bounds: { minLon: 1.985, maxLon: 2.165, minLat: 48.982, maxLat: 49.076 },
      primaryPlaces: ["eragny", "cergy", "pontoise", "jouy-le-moutier"],
      secondaryPlaces: [],
      activeArcs: ["cergy-eragny", "pontoise-eragny"],
      pastArcs: [],
      ripplePlaces: ["eragny", "jouy-le-moutier", "cergy", "pontoise"],
      legs: [
        {
          arcId: "cergy-eragny",
          personId: "michel-mellon-pincebourde",
          startU: 0.14,
          endU: 0.72,
          label: "Pincebourde · 1784–1810",
          mode: "land",
        },
        {
          arcId: "pontoise-eragny",
          personId: "marie-therese-delaisse",
          startU: 0.22,
          endU: 0.78,
          label: "Delaisse · 1783–1810",
          mode: "land",
        },
      ],
      arrivalCard: {
        showFromU: 0.76,
        date: "1805 – 1810 · Éragny-sur-Oise",
        title: "Unions des familles vigneronnes de l'Oise",
        accent: "#1d3f57",
      },
      peopleIds: [
        "philippe-naftel",
        "marie-marthe-robert",
        "jean-petit",
        "marie-jeanne-allain",
        "pierre-trou",
        "genevieve-mathiere",
        "philippe-davion",
        "marie-marguerite-genevieve-maillot",
        "marie-jeanne-leroux",
        "christophe-moreau",
        "germain-valleran",
        "louis-delaisse",
        "louis-moreau-1781",
        "honorine-valleran",
        "michel-mellon-pincebourde",
        "marie-therese-delaisse",
        "jean-francois-trou-1769",
        "marie-marguerite-davion",
        "jean-louis-petit",
        "marie-jeanne-naftel",
        "charles-francois-mellon-pincebourde",
      ],
      durationMs: 9000,
    },
    {
      index: 2,
      roman: "II",
      yearStart: 1821,
      yearEnd: 1885,
      eraLabel: "1821 – 1885 (racines dès 1695)",
      shortYear: "1821–1885",
      shortPlace: "Hainaut et Oranie",
      distanceLabel: "env. 110 km · Double foyer",
      mobileDist: "110 km",
      branch: "confluence",
      title: "Deux autres lignées : le Hainaut belge et l’Oranie",
      kinship:
        "Au sud, tes ancêtres maternels d’Algérie (Serfati, Consani, Bentata et Cohen). Au nord, tes ancêtres belges d’Ellezelles et de Lahamaide établis jusque vers 1695–1725 (dont le doyen nonagénaire Jean-Baptiste Cornil et les fileurs de lin).",
      text: "De l’autre côté de la Méditerranée, Judas Bentata quitte Tlemcen pour s’établir comme commerçant à Oran, où naissent tes grands-parents maternels Élie Serfati (13 novembre 1884) et Djohar Bentata (21 novembre 1885).\n\nPendant ce temps, à 1 700 km au nord dans le Hainaut belge, tes ancêtres d’Ellezelles et de Lahamaide remontent jusqu’à la fin du XVIIᵉ siècle (vers 1695–1700) : au hameau de la Haissette vivent Nicolas François Delabre × Élisabeth Lagneau et le doyen daté de tout l’arbre, l’ouvrier de bois nonagénaire Jean-Baptiste Cornil (né vers 1725, † 1815 à 90 ans) ; puis Vénérand Delabre (1821–1893) épouse Adèle Hardy (trois générations de fileurs de lin à la Spilette) — parents de ta grand-mère Hortense (1871).",
      note: null,
      bounds: { minLon: -3.2, maxLon: 6.4, minLat: 34.0, maxLat: 52.3 },
      primaryPlaces: ["ellezelles", "tlemcen", "oran"],
      secondaryPlaces: ["eragny"],
      activeArcs: ["tlemcen-oran"],
      pastArcs: [],
      ripplePlaces: ["ellezelles", "oran"],
      legs: [
        {
          arcId: "tlemcen-oran",
          personId: "judas-bentata",
          startU: 0.06,
          endU: 0.36,
          label: "Judas Bentata · Tlemcen → Oran",
          mode: "land",
        },
      ],
      midCard: {
        showFromU: 0.04,
        showUntilU: 0.48,
        date: "1857 – 1885 · Oran et Tlemcen",
        title: "Judas Bentata, puis naissances d’Élie Serfati et Djohar Bentata",
        accent: "#8c4119",
      },
      arrivalCard: {
        showFromU: 0.72,
        date: "vers 1695 – 1871 · Ellezelles et Lahamaide",
        title: "Doyen vers 1725, fileurs de lin et famille Delabre",
        accent: "#234d38",
      },
      peopleIds: [
        "hortense-delabre",
        "venerand-delabre",
        "adele-hardy",
        "charles-francois-delabre",
        "jeanne-catherine-cornil",
        "marie-augustine-hardy",
        "nicolas-francois-delabre",
        "elisabeth-lagneau",
        "jean-baptiste-cornil",
        "jeanne-catherine-carlier",
        "nicolas-hardy",
        "eleonore-taverne",
        "pierre-delabre",
        "marie-francoise-donfour",
        "philippe-lagneau",
        "marie-anne-hanselin",
        "jean-baptiste-cornil-pere",
        "marie-joseph-mansart",
        "alexis-carlier",
        "marie-francoise-homnoi",
        "judas-bentata",
        "abraham-serfati",
        "elie-serfati",
        "djohar-bentata",
      ],
      durationMs: 12500,
    },
    {
      index: 3,
      roman: "III",
      yearStart: 1894,
      yearEnd: 1894,
      eraLabel: "9 juin 1894",
      shortYear: "1894",
      shortPlace: "Ellezelles → Oise",
      distanceLabel: "env. 225 km",
      mobileDist: "225 km",
      branch: "belgique-hainaut",
      title: "La descente depuis la Belgique",
      kinship:
        "Ta grand-mère paternelle Hortense Delabre (23 ans, issue des journaliers Delabre et des fileurs de lin d'Ellezelles) rejoint la région parisienne et épouse ton grand-père paternel Louis Désiré Moreau.",
      text: "Née au cœur du Pays des Collines à Ellezelles — fille du journalier Vénérand Delabre et de la fileuse Adèle Hardy, issue de trois générations de fileurs de lin du hameau de la Spilette —, Hortense Delabre descend de plus de 220 km vers le sud pour travailler comme domestique en Seine-et-Oise. Le samedi 9 juin 1894, à la mairie de Jouy-le-Moutier (où Louis Désiré Moreau vit au hameau de Vincourt avec sa mère Marie Zoé Trou), le couple s'unit et scelle la rencontre entre le Hainaut belge et les laboureurs d'Éragny.",
      note: null,
      bounds: { minLon: 1.0, maxLon: 4.9, minLat: 48.55, maxLat: 51.15 },
      primaryPlaces: ["ellezelles", "jouy-le-moutier"],
      secondaryPlaces: ["eragny"],
      activeArcs: ["ellezelles-jouy", "eragny-jouy"],
      pastArcs: [],
      ripplePlaces: ["jouy-le-moutier"],
      legs: [
        {
          arcId: "ellezelles-jouy",
          personId: "hortense-delabre",
          startU: 0.06,
          endU: 0.80,
          label: "Hortense Delabre · 1894",
          mode: "land",
        },
        {
          arcId: "eragny-jouy",
          personId: "louis-desire-moreau",
          startU: 0.68,
          endU: 0.82,
          label: null,
          mode: "land",
        },
      ],
      arrivalCard: {
        showFromU: 0.80,
        date: "9 juin 1894 · Jouy-le-Moutier",
        title: "Mariage d'Hortense Delabre et Louis Désiré Moreau",
        accent: "#234d38",
      },
      peopleIds: [
        "hortense-delabre",
        "louis-desire-moreau",
        "louis-moreau-1835",
        "marie-zoe-trou",
      ],
      durationMs: 9400,
    },
    {
      index: 4,
      roman: "IV",
      yearStart: 1896,
      yearEnd: 1917,
      eraLabel: "1896 – 1917",
      shortYear: "1896–1917",
      shortPlace: "Aisne et Filain",
      distanceLabel: "84 km + 41 km",
      mobileDist: "125 km",
      branch: "val-doise-aisne",
      title: "L'installation dans l'Aisne et le Chemin des Dames",
      kinship:
        "Ton père Jean André Louis Moreau naît dans l'Aisne en 1913 ; son grand frère, ton oncle le Sergent Louis Moreau, tombe au combat à Filain en 1917.",
      text: "Après la naissance de leur aîné Louis à Jouy-le-Moutier en 1896, tes grands-parents Louis Désiré Moreau et Hortense Delabre s'installent 84 km plus à l'est, à Silly-la-Poterie (Aisne). C'est là que naît ton père Jean le 26 août 1913. Quatre ans plus tard, le 25 mai 1917, son frère aîné le Sergent Louis Moreau (294ᵉ RI) tombe « Mort pour la France » à Filain, sur le secteur du Chemin des Dames, à seulement 20 ans.",
      note: null,
      bounds: { minLon: 1.72, maxLon: 3.92, minLat: 48.86, maxLat: 49.68 },
      primaryPlaces: ["jouy-le-moutier", "silly-la-poterie", "filain"],
      secondaryPlaces: ["eragny"],
      activeArcs: ["jouy-silly", "silly-filain"],
      pastArcs: ["ellezelles-jouy"],
      ripplePlaces: ["silly-la-poterie", "filain"],
      legs: [
        {
          arcId: "jouy-silly",
          personId: "jean-andre-louis-moreau",
          startU: 0.06,
          endU: 0.46,
          label: "Famille Moreau · 1896–1913",
          mode: "land",
        },
        {
          arcId: "silly-filain",
          personId: "sergent-louis-moreau",
          startU: 0.52,
          endU: 0.86,
          label: "Sergent Louis Moreau · 1917",
          mode: "land",
        },
      ],
      midCard: {
        showFromU: 0.44,
        showUntilU: 0.56,
        date: "26 août 1913 · Silly-la-Poterie",
        title: "Naissance de Jean Moreau (ton père)",
        accent: "#1d3f57",
      },
      arrivalCard: {
        showFromU: 0.84,
        date: "25 mai 1917 · Filain (Chemin des Dames)",
        title: "Sergent Louis Moreau, Mort pour la France à 20 ans",
        accent: "#1d3f57",
      },
      peopleIds: [
        "jean-andre-louis-moreau",
        "sergent-louis-moreau",
        "louis-desire-moreau",
        "hortense-delabre",
      ],
      durationMs: 10200,
    },
    {
      index: 5,
      roman: "V",
      yearStart: 1920,
      yearEnd: 1925,
      eraLabel: "1920 – 1925",
      shortYear: "1920–1925",
      shortPlace: "Méditerranée",
      distanceLabel: "env. 1 300 km · Traversée",
      mobileDist: "1 300 km",
      branch: "oran-tlemcen",
      title: "La traversée de la Méditerranée",
      kinship:
        "Tes grands-parents maternels Élie Serfati et Djohar Bentata quittent Oran pour la Nièvre, où naît ta mère Louise Serfati en 1925.",
      text: "Mariés à Oran le 30 juin 1920, Élie Serfati et Djohar Bentata entreprennent la grande traversée de la Méditerranée vers la métropole — près de 1 300 km jusqu'au cœur de la France. Élie exerce comme rectifieur à la Cité Ouvrière de Varennes-lès-Nevers (Nièvre) : ils vivent au 40, avenue des Marronniers à la naissance de ton oncle Léon Serfati (19 avril 1923), puis au 1, avenue des Pruniers où naît ta mère Louise Serfati le 10 avril 1925.",
      note: null,
      bounds: { minLon: -2.8, maxLon: 6.8, minLat: 34.4, maxLat: 48.3 },
      primaryPlaces: ["oran", "varennes-les-nevers"],
      secondaryPlaces: ["tlemcen"],
      activeArcs: ["oran-varennes"],
      pastArcs: ["tlemcen-oran"],
      ripplePlaces: ["oran", "varennes-les-nevers"],
      legs: [
        {
          arcId: "oran-varennes",
          personId: "elie-serfati",
          startU: 0.06,
          endU: 0.80,
          label: "Élie et Djohar · 1920–1925",
          mode: "maritime",
        },
      ],
      arrivalCard: {
        showFromU: 0.80,
        date: "1923 – 1925 · Varennes-lès-Nevers",
        title: "Naissances de Léon (1923) puis Louise Serfati (1925)",
        accent: "#8c4119",
      },
      peopleIds: ["elie-serfati", "djohar-bentata", "leon-serfati", "louise-serfati"],
      durationMs: 10400,
    },
    {
      index: 6,
      roman: "VI",
      yearStart: 1942,
      yearEnd: 1942,
      eraLabel: "5 décembre 1942",
      shortYear: "1942",
      shortPlace: "Oigny-en-Valois",
      distanceLabel: "env. 245 km · Convergence",
      mobileDist: "245 km",
      branch: "confluence",
      title: "La rencontre en pleine Occupation",
      kinship:
        "Ta mère Louise Serfati (17 ans, venue de la Nièvre) et ton père Jean André Louis Moreau (29 ans, venu de Silly-la-Poterie) s'unissent à Oigny-en-Valois.",
      text: "Deux histoires parties des rives d'Oran et des coteaux du Val-d'Oise convergent enfin. En pleine Occupation, Louise Serfati remonte de Varennes-lès-Nevers sur près de 245 km tandis que Jean Moreau quitte le village voisin de Silly-la-Poterie : ils se marient le 5 décembre 1942 à Oigny-en-Valois, en lisière de la forêt de Retz — où le frère aîné de Louise, ton oncle Léon Serfati, se marie à son tour le 13 novembre 1943.",
      note: null,
      bounds: { minLon: 1.55, maxLon: 4.85, minLat: 46.65, maxLat: 49.62 },
      primaryPlaces: ["varennes-les-nevers", "silly-la-poterie", "oigny-en-valois"],
      secondaryPlaces: ["jouy-le-moutier"],
      activeArcs: ["varennes-oigny", "silly-oigny"],
      pastArcs: ["jouy-silly", "oran-varennes"],
      ripplePlaces: ["oigny-en-valois"],
      legs: [
        {
          arcId: "varennes-oigny",
          personId: "louise-serfati",
          startU: 0.08,
          endU: 0.78,
          label: "Louise Serfati · 1942",
          mode: "land",
        },
        {
          arcId: "silly-oigny",
          personId: "jean-andre-louis-moreau",
          startU: 0.08,
          endU: 0.78,
          label: "Jean Moreau · 1942",
          mode: "land",
        },
      ],
      arrivalCard: {
        showFromU: 0.78,
        date: "5 décembre 1942 · Oigny-en-Valois",
        title: "Mariage de Jean Moreau et Louise Serfati",
        accent: "#9c7228",
      },
      peopleIds: ["jean-andre-louis-moreau", "louise-serfati", "leon-serfati"],
      durationMs: 9200,
    },
    {
      index: 7,
      roman: "VII",
      yearStart: 1946,
      yearEnd: 1946,
      eraLabel: "31 décembre 1946",
      shortYear: "1946 ★",
      shortPlace: "Villers-Cotterêts",
      distanceLabel: "4 terres · 1 800 km",
      mobileDist: "1 800 km",
      branch: "confluence",
      title: "Villers-Cotterêts : la naissance de Nicole",
      kinship:
        "Toi, Nicole Moreau — née le 31 décembre 1946 à 12 h 45 au 32, rue du 18 Juillet, au point de rencontre de sept générations et quatre terres.",
      text: "Quatre ans après leur mariage à Oigny-en-Valois, tes parents Jean Moreau et Louise Serfati parcourent les cinq kilomètres qui les mènent à Villers-Cotterêts, où tu nais le 31 décembre 1946. En prenant de la hauteur, toutes les trajectoires des quatre terres — Val-d'Oise, Hainaut belge, Oranie, Nièvre et Aisne — convergent vers cette étoile dorée.",
      note: null,
      bounds: { minLon: 3.01, maxLon: 3.22, minLat: 49.165, maxLat: 49.295 },
      finaleBounds: { minLon: -3.2, maxLon: 6.4, minLat: 33.9, maxLat: 52.5 },
      primaryPlaces: ["villers-cotterets", "oigny-en-valois"],
      finalePrimaryPlaces: [
        "villers-cotterets",
        "oran",
        "ellezelles",
        "varennes-les-nevers",
        "eragny",
        "tlemcen",
      ],
      secondaryPlaces: ["silly-la-poterie"],
      activeArcs: ["oigny-villers"],
      pastArcs: [
        "cergy-eragny",
        "pontoise-eragny",
        "tlemcen-oran",
        "ellezelles-jouy",
        "jouy-silly",
        "silly-filain",
        "oran-varennes",
        "varennes-oigny",
        "silly-oigny",
      ],
      ripplePlaces: ["villers-cotterets"],
      legs: [
        {
          arcId: "oigny-villers",
          personId: "nicole-moreau",
          startU: 0.04,
          endU: 0.28,
          label: "Jean et Louise · 1946",
          mode: "land",
        },
      ],
      arrivalCard: {
        showFromU: 0.25,
        date: "31 décembre 1946 · Villers-Cotterêts",
        title: "Naissance de Nicole Moreau ★ · 3 lignées réunies",
        accent: "#9c7228",
      },
      peopleIds: [
        "nicole-moreau",
        "jean-andre-louis-moreau",
        "louise-serfati",
        "hortense-delabre",
        "elie-serfati",
        "djohar-bentata",
      ],
      durationMs: 13500,
    },
  ];

  // Runtime state
  let GEO = null;
  let DATA = null;
  let personsById = new Map();
  let openPersonDialogFn = null;
  let placesById = new Map();
  let arcsById = new Map();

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

  let currentActIdx = 0; // 0..6
  let act7InFinale = false;
  let activeBranchFilter = "all";
  let isPlaying = false;
  let isFreeExplore = false;
  let isCinemaMode = false;
  let isFolioHiddenInCinema = false;
  let selectedCityId = null;

  // Timeline & camera animation state
  let viewW = 900;
  let viewH = 540;
  let actProgress = 0; // 0..1 continuous timeline within active act
  let lastFrameTs = 0;
  let rafId = null;

  // MapLibre 2.5D camera state
  let mlPose = { lon: 2.075, lat: 49.028, zoom: 12.2, pitch: 50, bearing: -14 };
  let crossActTransition = null; // { fromPose, startTs, durMs }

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

  function lerpAngle(a, b, t) {
    let diff = ((b - a + 540) % 360) - 180;
    return a + diff * t;
  }

  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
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

  function buildArcPolyline(arc) {
    const fromPl = placesById.get(arc.from);
    const toPl = placesById.get(arc.to);
    if (!fromPl || !toPl) return [];

    const raw = [];
    if (arc.waypoints && arc.waypoints.length >= 2) {
      const pts = arc.waypoints;
      const segSamples = 20;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        const steps = i === pts.length - 2 ? segSamples : segSamples;
        for (let s = 0; s < steps; s++) {
          raw.push(catmullRomPoint(p0, p1, p2, p3, s / steps));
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
      const c = arc.curve || 0;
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

    // Compute cumulative arc length in weighted lon/lat space for uniform-velocity sampling
    const cum = [0];
    let total = 0;
    for (let i = 1; i < raw.length; i++) {
      const cosLat = Math.cos(((raw[i][1] + raw[i - 1][1]) * 0.5 * Math.PI) / 180);
      const d = Math.hypot((raw[i][0] - raw[i - 1][0]) * cosLat, raw[i][1] - raw[i - 1][1]);
      total += d;
      cum.push(total);
    }

    // Resample to 96 uniform-speed coordinates
    const uniform = [];
    const M = 96;
    if (total <= 1e-9) {
      return raw;
    }
    let idx = 0;
    for (let k = 0; k <= M; k++) {
      const target = (k / M) * total;
      while (idx < cum.length - 2 && cum[idx + 1] < target) idx++;
      const segSpan = Math.max(1e-9, cum[idx + 1] - cum[idx]);
      const localT = clamp((target - cum[idx]) / segSpan, 0, 1);
      uniform.push([
        lerp(raw[idx][0], raw[idx + 1][0], localT),
        lerp(raw[idx][1], raw[idx + 1][1], localT),
      ]);
    }
    return uniform;
  }

  function sampleArcAtT(arc, t) {
    const coords = arc.coords;
    if (!coords || coords.length === 0) return { lon: 2.09, lat: 49.02, headingDeg: 0 };
    const u = clamp(t, 0, 1);
    const fIdx = u * (coords.length - 1);
    const i0 = Math.min(coords.length - 2, Math.floor(fIdx));
    const frac = fIdx - i0;
    const p0 = coords[i0];
    const p1 = coords[i0 + 1];
    const lon = lerp(p0[0], p1[0], frac);
    const lat = lerp(p0[1], p1[1], frac);
    const cosLat = Math.cos((lat * Math.PI) / 180);
    const headingDeg = (Math.atan2((p1[0] - p0[0]) * cosLat, p1[1] - p0[1]) * 180) / Math.PI;
    return { lon, lat, headingDeg };
  }

  function sliceArcCoords(arc, tStart, tEnd) {
    const coords = arc.coords;
    if (!coords || coords.length < 2) return [];
    const a = clamp(tStart, 0, 1);
    const b = clamp(tEnd, 0, 1);
    if (b <= a + 0.001) return [];
    const out = [];
    const sPt = sampleArcAtT(arc, a);
    out.push([sPt.lon, sPt.lat]);
    const iStart = Math.floor(a * (coords.length - 1)) + 1;
    const iEnd = Math.floor(b * (coords.length - 1));
    for (let i = iStart; i <= iEnd; i++) {
      out.push(coords[i]);
    }
    const ePt = sampleArcAtT(arc, b);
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

  // Unified lon/lat -> screen px projection for both MapLibre 2.5D and offline SVG fallback
  function projectGeoToScreen(lon, lat) {
    if (useMapLibre && map) {
      const pt = map.project([lon, lat]);
      return { x: pt.x, y: pt.y };
    }
    const m = projectLonLatToMerc(lon, lat);
    return mercToScreen(m.x, m.y);
  }

  // ==================== MAPLIBRE 2.5D HERITAGE STYLE ====================

  function buildHeritageStyle() {
    // Names excluded from basemap labels because our crisp heritage nameplates own them
    const excludedBasemapNames = [
      "Éragny",
      "Éragny-sur-Oise",
      "Cergy",
      "Pontoise",
      "Jouy-le-Moutier",
      "Ellezelles",
      "Tlemcen",
      "Oran",
      "Silly-la-Poterie",
      "Filain",
      "Varennes-Vauzelles",
      "Varennes-lès-Nevers",
      "Oigny-en-Valois",
      "Villers-Cotterêts",
    ];
    const frName = ["coalesce", ["get", "name:fr"], ["get", "name:latin"], ["get", "name"]];
    const emptyFc = { type: "FeatureCollection", features: [] };

    return {
      version: 8,
      name: "NOUS Atlas Patrimonial 2.5D",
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
        "nous-past-arcs": { type: "geojson", data: emptyFc },
        "nous-past-arcs-dashed": { type: "geojson", data: emptyFc },
        "nous-active-ghosts": { type: "geojson", data: emptyFc },
        "nous-active-wake": { type: "geojson", data: emptyFc },
        "nous-active-trails": { type: "geojson", data: emptyFc },
        "nous-active-trails-dashed": { type: "geojson", data: emptyFc },
        "nous-ripples-geo": { type: "geojson", data: emptyFc },
        "nous-flow-particles": { type: "geojson", data: emptyFc },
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
            "raster-opacity": ["interpolate", ["linear"], ["zoom"], 3, 0.56, 8, 0.50, 12, 0.44, 14, 0.34],
            "raster-saturation": -0.35,
            "raster-contrast": 0.34,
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
            "fill-opacity": ["interpolate", ["linear"], ["zoom"], 7, 0.32, 11, 0.56],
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
            "fill-opacity": 0.48,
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
            "fill-opacity": ["interpolate", ["linear"], ["zoom"], 9, 0.3, 12, 0.62],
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
            "line-width": ["interpolate", ["linear"], ["zoom"], 5, 0.85, 9, 1.6, 13, 2.8],
            "line-opacity": 0.86,
          },
        },
        {
          id: "buildings-25d",
          type: "fill-extrusion",
          source: "openmaptiles",
          "source-layer": "building",
          minzoom: 12.1,
          paint: {
            "fill-extrusion-color": "#e3d6bf",
            "fill-extrusion-height": ["coalesce", ["get", "render_height"], 7],
            "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
            "fill-extrusion-opacity": ["interpolate", ["linear"], ["zoom"], 12.1, 0, 12.9, 0.56],
          },
        },
        {
          id: "road-minor",
          type: "line",
          source: "openmaptiles",
          "source-layer": "transportation",
          minzoom: 11.5,
          filter: [
            "all",
            ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false],
            ["match", ["get", "class"], ["minor", "service", "track"], true, false],
          ],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#dfd4c1",
            "line-width": ["interpolate", ["linear"], ["zoom"], 11.5, 0.5, 14, 1.6],
            "line-opacity": 0.72,
          },
        },
        {
          id: "road-major",
          type: "line",
          source: "openmaptiles",
          "source-layer": "transportation",
          minzoom: 8,
          filter: [
            "all",
            ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false],
            ["match", ["get", "class"], ["primary", "secondary", "tertiary", "trunk"], true, false],
          ],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#d4c5aa",
            "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.55, 12, 1.8, 14, 2.8],
            "line-opacity": 0.78,
          },
        },
        {
          id: "road-motorway",
          type: "line",
          source: "openmaptiles",
          "source-layer": "transportation",
          minzoom: 6,
          filter: [
            "all",
            ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false],
            ["==", ["get", "class"], "motorway"],
          ],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#cbb99c",
            "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.65, 11, 1.9],
            "line-opacity": 0.65,
          },
        },
        {
          id: "rail-heritage",
          type: "line",
          source: "openmaptiles",
          "source-layer": "transportation",
          minzoom: 10.5,
          filter: [
            "all",
            ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false],
            ["==", ["get", "class"], "rail"],
          ],
          paint: {
            "line-color": "#b09d80",
            "line-width": 1.0,
            "line-dasharray": [4, 3],
            "line-opacity": 0.55,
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
            "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.6, 10, 1.15],
            "line-dasharray": [4, 3],
            "line-opacity": 0.58,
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
          id: "waterway-label",
          type: "symbol",
          source: "openmaptiles",
          "source-layer": "waterway",
          minzoom: 9.5,
          filter: ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false],
          layout: {
            "symbol-placement": "line",
            "symbol-spacing": 320,
            "text-field": frName,
            "text-font": ["Noto Sans Italic"],
            "text-letter-spacing": 0.14,
            "text-size": ["interpolate", ["linear"], ["zoom"], 9.5, 11, 13, 13.5],
          },
          paint: {
            "text-color": "#38627a",
            "text-halo-color": "rgba(246, 240, 228, 0.92)",
            "text-halo-width": 1.6,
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
            "text-letter-spacing": 0.18,
            "text-max-width": 8,
            "text-size": ["interpolate", ["linear"], ["zoom"], 3, 11, 8, 14],
          },
          paint: {
            "text-color": "#3d667c",
            "text-halo-color": "rgba(201, 220, 228, 0.82)",
            "text-halo-width": 1.4,
          },
        },
        {
          id: "water-name-line",
          type: "symbol",
          source: "openmaptiles",
          "source-layer": "water_name",
          filter: ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false],
          layout: {
            "symbol-placement": "line",
            "symbol-spacing": 340,
            "text-field": frName,
            "text-font": ["Noto Sans Italic"],
            "text-letter-spacing": 0.16,
            "text-size": 12.5,
          },
          paint: {
            "text-color": "#38627a",
            "text-halo-color": "rgba(246, 240, 228, 0.9)",
            "text-halo-width": 1.5,
          },
        },
        {
          id: "place-country",
          type: "symbol",
          source: "openmaptiles",
          "source-layer": "place",
          maxzoom: 8.2,
          filter: ["all", ["==", ["get", "class"], "country"], ["<=", ["get", "rank"], 2]],
          layout: {
            "text-field": ["upcase", frName],
            "text-font": ["Noto Sans Bold"],
            "text-letter-spacing": 0.22,
            "text-max-width": 8,
            "text-size": ["interpolate", ["linear"], ["zoom"], 3, 10, 6, 13.5],
          },
          paint: {
            "text-color": "#6f604e",
            "text-opacity": 0.68,
            "text-halo-color": "rgba(244, 237, 224, 0.85)",
            "text-halo-width": 1.6,
          },
        },
        {
          id: "place-city-ref",
          type: "symbol",
          source: "openmaptiles",
          "source-layer": "place",
          minzoom: 6.4,
          maxzoom: 11.4,
          filter: [
            "all",
            ["==", ["get", "class"], "city"],
            ["<=", ["coalesce", ["get", "rank"], 10], 5],
            ["!", ["in", ["get", "name"], ["literal", excludedBasemapNames]]],
          ],
          layout: {
            "text-field": frName,
            "text-font": ["Noto Sans Regular"],
            "text-size": ["interpolate", ["linear"], ["zoom"], 6.4, 10.5, 9, 12, 11, 13],
            "text-max-width": 8,
          },
          paint: {
            "text-color": "#7c6f60",
            "text-opacity": 0.44,
            "text-halo-color": "rgba(248, 243, 233, 0.88)",
            "text-halo-width": 1.4,
          },
        },
        // ===== NOUS 2.5D DRAPED VECTOR TRAJECTORIES, RIPPLES & FLOW PARTICLES =====
        {
          id: "nous-past-arcs-layer",
          type: "line",
          source: "nous-past-arcs",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": ["get", "color"],
            "line-width": ["get", "width"],
            "line-opacity": ["get", "opacity"],
          },
        },
        {
          id: "nous-past-arcs-dashed-layer",
          type: "line",
          source: "nous-past-arcs-dashed",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": ["get", "color"],
            "line-width": ["get", "width"],
            "line-opacity": ["get", "opacity"],
            "line-dasharray": [3.5, 2.5],
          },
        },
        {
          id: "nous-active-ghost-layer",
          type: "line",
          source: "nous-active-ghosts",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": ["get", "color"],
            "line-width": ["get", "width"],
            "line-opacity": 0.24,
            "line-dasharray": [2.2, 2.2],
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
            "line-blur": 4.5,
            "line-opacity": ["get", "opacity"],
          },
        },
        {
          id: "nous-active-trails-layer",
          type: "line",
          source: "nous-active-trails",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": ["get", "color"],
            "line-width": ["get", "width"],
            "line-opacity": ["get", "opacity"],
          },
        },
        {
          id: "nous-active-trails-dashed-layer",
          type: "line",
          source: "nous-active-trails-dashed",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": ["get", "color"],
            "line-width": ["get", "width"],
            "line-opacity": ["get", "opacity"],
            "line-dasharray": [2.6, 2.0],
          },
        },
        {
          id: "nous-ripples-geo-layer",
          type: "circle",
          source: "nous-ripples-geo",
          paint: {
            "circle-pitch-alignment": "map",
            "circle-pitch-scale": "map",
            "circle-radius": ["get", "radius"],
            "circle-color": ["get", "fillColor"],
            "circle-opacity": ["get", "fillOpacity"],
            "circle-stroke-width": ["get", "strokeWidth"],
            "circle-stroke-color": ["get", "color"],
            "circle-stroke-opacity": ["get", "opacity"],
          },
        },
        {
          id: "nous-flow-particles-glow",
          type: "circle",
          source: "nous-flow-particles",
          paint: {
            "circle-pitch-alignment": "map",
            "circle-radius": ["get", "glowRadius"],
            "circle-color": ["get", "glowColor"],
            "circle-blur": 0.75,
            "circle-opacity": ["get", "glowOpacity"],
          },
        },
        {
          id: "nous-flow-particles-core",
          type: "circle",
          source: "nous-flow-particles",
          paint: {
            "circle-pitch-alignment": "map",
            "circle-radius": ["get", "radius"],
            "circle-color": "#fffdf6",
            "circle-stroke-width": 1.6,
            "circle-stroke-color": ["get", "color"],
            "circle-opacity": ["get", "opacity"],
          },
        },
      ],
    };
  }

  // ==================== 2.5D CINEMATIC CAMERA TRACKS (C1-CONTINUOUS, ZERO WHIPLASH) ====================

  function evaluateActCamera25D(actIdx, u, nowTs) {
    const isMobile = viewW < 520;
    const zMob = isMobile ? -0.58 : 0;
    const zMobTight = isMobile ? -0.82 : 0;

    if (actIdx === 0) {
      // Acte I (Val-d'Oise): serene flyover across the looping Oise river (all 4 villages comfortably framed, gentle bearing drift)
      const e = easeInOutSine(u);
      return {
        lon: lerp(2.066, 2.075, e),
        lat: lerp(49.031, 49.026, e),
        zoom: lerp(11.35, 11.65, e) + zMobTight,
        pitch: lerp(46, 44, e),
        bearing: lerp(-8, 4, e),
      };
    }

    if (actIdx === 1) {
      // Acte II (Oranie puis Hainaut belge): Tlemcen -> Oran FIRST, then majestic smooth glide north to Ellezelles
      // so Acte III ("La descente depuis la Belgique") starts RIGHT AT Ellezelles with ZERO 1,700 km ping-pong!
      const tlemArc = arcsById.get("tlemcen-oran");
      const endOranPt = sampleArcAtT(tlemArc, 1);
      const oranEndLon = lerp(endOranPt.lon, -0.97, 0.55);
      const oranEndLat = lerp(endOranPt.lat, 35.29, 0.55);

      // Exact Acte III starting pose (so Acte II -> Acte III handoff is 0 km!)
      const ellezStart = sampleArcAtT(arcsById.get("ellezelles-jouy"), 0);
      const ellezEndLon = lerp(ellezStart.lon, 2.86, 0.18);
      const ellezEndLat = lerp(ellezStart.lat, 49.85, 0.14);

      if (u < 0.44) {
        const legT = easeInOutSine(clamp((u - 0.06) / 0.30, 0, 1));
        const pt = sampleArcAtT(tlemArc, legT);
        const t1 = easeInOutSine(u / 0.44);
        return {
          lon: lerp(pt.lon, -0.97, 0.55),
          lat: lerp(pt.lat, 35.29, 0.55),
          zoom: lerp(7.15, 7.30, t1) + zMob,
          pitch: lerp(45, 46, t1),
          bearing: lerp(-6, 2, t1),
        };
      }
      if (u < 0.80) {
        const t = easeInOutSine((u - 0.44) / 0.36);
        const gentleLift = Math.sin(t * Math.PI) * 1.9;
        return {
          lon: lerp(oranEndLon, ellezEndLon, t),
          lat: lerp(oranEndLat, ellezEndLat, t),
          zoom: lerp(7.30, 7.25, t) - gentleLift + zMob,
          pitch: lerp(46, 47, t) - Math.sin(t * Math.PI) * 3.0,
          bearing: lerp(2, 6, t),
        };
      }
      const t3 = easeInOutSine((u - 0.80) / 0.20);
      return {
        lon: lerp(ellezEndLon, 3.6819, t3 * 0.45),
        lat: lerp(ellezEndLat, 50.7347, t3 * 0.45),
        zoom: lerp(7.25, 7.85, t3) + zMob,
        pitch: 47,
        bearing: 6,
      };
    }

    if (actIdx === 2) {
      // Acte III (1894, Belgique -> Oise): tracks Hortense south with generous west/south margin so Jouy-le-Moutier is NEVER clipped at the border!
      const arc = arcsById.get("ellezelles-jouy");
      const legT = easeInOutSine(clamp((u - 0.06) / 0.74, 0, 1));
      const pt = sampleArcAtT(arc, legT);
      const trackLon = lerp(pt.lon, 2.74, 0.22);
      const trackLat = lerp(pt.lat, 49.82, 0.16);

      if (u < 0.80) {
        return {
          lon: trackLon,
          lat: trackLat,
          zoom: lerp(7.05, 7.42, legT) + zMob,
          pitch: lerp(46, 45, legT),
          bearing: lerp(5, -4, legT),
        };
      }
      const endPt = sampleArcAtT(arc, 1);
      const endLon = lerp(endPt.lon, 2.74, 0.22);
      const endLat = lerp(endPt.lat, 49.82, 0.16);
      const settle = easeInOutSine((u - 0.80) / 0.20);
      return {
        lon: lerp(endLon, 2.18, settle),
        lat: lerp(endLat, 49.06, settle),
        zoom: lerp(7.42, 8.15, settle) + zMob,
        pitch: lerp(45, 46, settle),
        bearing: lerp(-4, -6, settle),
      };
    }

    if (actIdx === 3) {
      // Acte IV (1896-1917, Aisne & Chemin des Dames): C1-continuous Jouy -> Silly-la-Poterie -> brief 1913 pause -> Filain -> calm Aisne framing
      const silly = placesById.get("silly-la-poterie");
      const sillyLon = silly ? silly.lon : 3.1497;
      const sillyLat = silly ? silly.lat : 49.1964;

      if (u < 0.46) {
        const legT = easeInOutSine(clamp((u - 0.06) / 0.40, 0, 1));
        const pt = sampleArcAtT(arcsById.get("jouy-silly"), legT);
        return {
          lon: pt.lon + (1 - legT) * 0.162,
          lat: pt.lat + (1 - legT) * 0.069,
          zoom: lerp(8.20, 8.95, legT) + zMob,
          pitch: lerp(46, 48, legT),
          bearing: lerp(-6, 4, legT),
        };
      }
      if (u < 0.52) {
        return {
          lon: sillyLon,
          lat: sillyLat,
          zoom: 8.95 + zMob,
          pitch: 48,
          bearing: 4,
        };
      }
      if (u < 0.86) {
        const legT = easeInOutSine(clamp((u - 0.52) / 0.34, 0, 1));
        const pt = sampleArcAtT(arcsById.get("silly-filain"), legT);
        return {
          lon: lerp(sillyLon, pt.lon, 0.72),
          lat: lerp(sillyLat, pt.lat, 0.72),
          zoom: lerp(8.95, 9.05, legT) + zMob,
          pitch: lerp(48, 49, legT),
          bearing: lerp(4, 10, legT),
        };
      }
      const filainPt = sampleArcAtT(arcsById.get("silly-filain"), 1);
      const p3EndLon = lerp(sillyLon, filainPt.lon, 0.72);
      const p3EndLat = lerp(sillyLat, filainPt.lat, 0.72);
      const settle = easeInOutSine((u - 0.86) / 0.14);
      return {
        lon: lerp(p3EndLon, 2.86, settle),
        lat: lerp(p3EndLat, 49.22, settle),
        zoom: lerp(9.05, 8.20, settle) + zMob,
        pitch: lerp(49, 45, settle),
        bearing: lerp(10, 2, settle),
      };
    }

    if (actIdx === 4) {
      // Acte V (1920-1925, Traversée de la Méditerranée): tilted maritime camera gliding along with Élie & Djohar
      const arc = arcsById.get("oran-varennes");
      const legT = easeInOutSine(clamp((u - 0.06) / 0.74, 0, 1));
      const pt = sampleArcAtT(arc, legT);
      if (u < 0.80) {
        return {
          lon: lerp(pt.lon, 2.5, 0.14),
          lat: lerp(pt.lat, 40.8, 0.08),
          zoom: lerp(6.45, 6.05, legT) + zMob,
          pitch: lerp(51, 48, legT),
          bearing: lerp(-12, 4, legT),
        };
      }
      // Pull back cleanly by u=0.94 so BOTH Oran (south) and Varennes-lès-Nevers (north) stay framed inside the 2.5D tilt
      const endPt = sampleArcAtT(arc, 1);
      const settle = easeInOutSine(clamp((u - 0.80) / 0.14, 0, 1));
      return {
        lon: lerp(lerp(endPt.lon, 2.5, 0.14), 1.65, settle),
        lat: lerp(lerp(endPt.lat, 40.8, 0.08), 39.85, settle),
        zoom: lerp(6.05 + zMob, 4.52 + (isMobile ? -0.45 : 0), settle),
        pitch: lerp(48, 43, settle),
        bearing: lerp(4, 0, settle),
      };
    }

    if (actIdx === 5) {
      // Acte VI (1942, Double convergence): accompanies Louise northbound & Jean from Silly meeting at Oigny-en-Valois
      const arc = arcsById.get("varennes-oigny");
      const legT = easeInOutSine(clamp((u - 0.08) / 0.70, 0, 1));
      const ptL = sampleArcAtT(arc, legT);
      const endPtL = sampleArcAtT(arc, 1);
      const endTrackLat = lerp(endPtL.lat, 49.02, 0.40);
      if (u < 0.78) {
        return {
          lon: lerp(3.08, 3.12, legT),
          lat: lerp(47.92, lerp(ptL.lat, 49.02, 0.40), legT),
          zoom: lerp(6.8, 7.55, legT) + zMob,
          pitch: lerp(47, 50, legT),
          bearing: lerp(-8, 4, legT),
        };
      }
      const settle = easeInOutSine((u - 0.78) / 0.22);
      return {
        lon: 3.12,
        lat: lerp(endTrackLat, 48.10, settle),
        zoom: lerp(7.55, 6.70, settle) + zMob,
        pitch: lerp(50, 45, settle),
        bearing: lerp(4, -2, settle),
      };
    }

    // Acte VII (31 décembre 1946, Villers-Cotterêts & Grand 2.5D Orbital Pull-back framing ALL 4 territories incl. Oran & Ellezelles!)
    if (act7InFinale || u >= 0.36) {
      const pullT = act7InFinale ? 1 : easeInOutSine(clamp((u - 0.36) / 0.44, 0, 1));
      const orbitPhase =
        prefersReducedMotion() || !isPlaying
          ? 0
          : Math.sin(((nowTs || 0) * 0.00024) % (Math.PI * 2)) * 8;
      const baseBearing = lerp(4, -5, pullT) + (pullT > 0.85 ? orbitPhase * ((pullT - 0.85) / 0.15) : 0);
      return {
        lon: lerp(3.095, 1.38, pullT),
        lat: lerp(49.250, 41.30, pullT),
        zoom: lerp(11.6 + zMobTight, isMobile ? 3.82 : 4.22, pullT),
        pitch: lerp(50, 42, pullT),
        bearing: baseBearing,
      };
    }
    const closeT = easeInOutSine(u / 0.36);
    return {
      lon: lerp(3.124, 3.095, closeT),
      lat: lerp(49.228, 49.250, closeT),
      zoom: lerp(11.2, 11.6, closeT) + zMobTight,
      pitch: lerp(48, 50, closeT),
      bearing: lerp(-10, 4, closeT),
    };
  }

  // ==================== UPDATE 2.5D MAPLIBRE GEOJSON SOURCES ====================

  function isBranchVisible(branchId) {
    return activeBranchFilter === "all" || branchId === activeBranchFilter || branchId === "confluence";
  }

  function updateMapLibreGeoSources(nowTs) {
    if (!useMapLibre || !map || !mapStyleReady) return;

    const act = ACTS[currentActIdx];
    const reduced = prefersReducedMotion();
    const isFinale = act.index === 7 && (act7InFinale || actProgress >= 0.45);

    const pastSolid = [];
    const pastDashed = [];
    const activeGhosts = [];
    const activeWake = [];
    const activeSolid = [];
    const activeDashed = [];
    const ripplesFeatures = [];
    const particleFeatures = [];

    const pastIds = isFreeExplore ? ARCS.map((a) => a.id) : act.pastArcs || [];
    const activeIds = new Set(isFreeExplore ? [] : act.activeArcs || []);

    // 1. Past arcs
    for (const aid of pastIds) {
      if (activeIds.has(aid) && !isFreeExplore) continue;
      const arc = arcsById.get(aid);
      if (!arc || !arc.coords || arc.coords.length < 2) continue;
      const br = BRANCH_COLORS[arc.branch] || BRANCH_COLORS.confluence;
      const visible = isBranchVisible(arc.branch);
      const feat = {
        type: "Feature",
        properties: {
          color: arc.golden ? "#c28b26" : br.color,
          width: isFinale ? (arc.maritime ? 3.8 : 3.0) : 2.3,
          opacity: visible ? (isFinale ? 0.88 : 0.56) : 0.14,
        },
        geometry: { type: "LineString", coordinates: arc.coords },
      };
      if (arc.memorial || (arc.maritime && !isFinale)) pastDashed.push(feat);
      else pastSolid.push(feat);
    }

    // 2. Active legs (progressive glowing drawing + maritime wake)
    const activeLegs = isFreeExplore ? [] : act.legs || [];
    for (const leg of activeLegs) {
      const arc = arcsById.get(leg.arcId);
      if (!arc || !arc.coords) continue;
      const br = BRANCH_COLORS[arc.branch] || BRANCH_COLORS.confluence;
      const visible = isBranchVisible(arc.branch);
      const col = arc.golden ? "#c28b26" : br.color;
      const glowCol = arc.golden ? "#f2c14e" : br.glow;

      // Subtle guide ghost
      if (visible) {
        activeGhosts.push({
          type: "Feature",
          properties: { color: col, width: arc.maritime ? 3.0 : 2.2 },
          geometry: { type: "LineString", coordinates: arc.coords },
        });
      }

      const rawLegT = reduced ? 1 : clamp((actProgress - leg.startU) / Math.max(0.01, leg.endU - leg.startU), 0, 1);
      const legT = reduced ? 1 : easeInOutSine(rawLegT);

      if (legT > 0.005) {
        const sliced = sliceArcCoords(arc, 0, legT);
        if (sliced.length >= 2) {
          // Luminous glow aura under progressive trail
          if (visible) {
            activeWake.push({
              type: "Feature",
              properties: {
                color: arc.maritime ? "#4f8fb3" : glowCol,
                width: arc.golden ? 12 : arc.maritime ? 11 : 9,
                opacity: 0.42,
              },
              geometry: { type: "LineString", coordinates: sliced },
            });
          }

          const feat = {
            type: "Feature",
            properties: {
              color: col,
              width: arc.golden ? 4.6 : arc.maritime ? 4.0 : arc.subtle ? 2.6 : 3.6,
              opacity: visible ? 0.96 : 0.16,
            },
            geometry: { type: "LineString", coordinates: sliced },
          };
          if (arc.memorial) activeDashed.push(feat);
          else activeSolid.push(feat);
        }
      }
    }

    // 3. Directional animated flow particles (all 4 converging territories in Act VII finale, + live pulse along completed active arcs)
    if (!reduced) {
      const flowArcs = isFinale
        ? [
            "ellezelles-jouy",
            "jouy-silly",
            "silly-oigny",
            "oigny-villers",
            "tlemcen-oran",
            "oran-varennes",
            "varennes-oigny",
          ]
        : isFreeExplore
          ? []
          : activeLegs.filter((l) => actProgress >= l.endU).map((l) => l.arcId);

      const sec = nowTs * 0.001;
      for (const aid of flowArcs) {
        const arc = arcsById.get(aid);
        if (!arc || !isBranchVisible(arc.branch)) continue;
        const br = BRANCH_COLORS[arc.branch] || BRANCH_COLORS.confluence;
        const col = arc.golden ? "#c28b26" : br.color;
        const glowCol = arc.golden ? "#f2c14e" : br.glow;
        const count = arc.maritime ? 6 : arc.km >= 100 ? 4 : 2;
        const speed = arc.maritime ? 0.19 : 0.24;
        for (let i = 0; i < count; i++) {
          const pT = (sec * speed + i / count) % 1;
          const pt = sampleArcAtT(arc, pT);
          const fadeEdge = Math.sin(pT * Math.PI);
          particleFeatures.push({
            type: "Feature",
            properties: {
              color: col,
              glowColor: glowCol,
              radius: arc.golden ? 4.2 : 3.4,
              glowRadius: arc.golden ? 11 : 9,
              opacity: 0.95 * Math.min(1, fadeEdge * 3.5),
              glowOpacity: 0.55 * Math.min(1, fadeEdge * 3.5),
            },
            geometry: { type: "Point", coordinates: [pt.lon, pt.lat] },
          });
        }
      }
    }

    // 4. 3D ground-projected expanding concentric ripples on active/arrived places
    const rippleIds = isFreeExplore ? ["villers-cotterets"] : act.ripplePlaces || [];
    const pulseSec = nowTs * 0.001;
    for (let idx = 0; idx < rippleIds.length; idx++) {
      const pid = rippleIds[idx];
      const pl = placesById.get(pid);
      if (!pl || !isBranchVisible(pl.branch)) continue;
      // Delay arrival ripples slightly until traveler arrives when appropriate
      const col = pl.isNicole ? "#c98f24" : (BRANCH_COLORS[pl.branch] || BRANCH_COLORS.confluence).color;
      const rings = reduced ? [0.45] : [(pulseSec * 0.42 + idx * 0.27) % 1, (pulseSec * 0.42 + idx * 0.27 + 0.5) % 1];
      for (const phase of rings) {
        const maxR = pl.isNicole ? 40 : 28;
        ripplesFeatures.push({
          type: "Feature",
          properties: {
            color: col,
            fillColor: col,
            fillOpacity: reduced ? 0.12 : (1 - phase) * 0.14,
            radius: 7 + phase * maxR,
            strokeWidth: pl.isNicole ? 2.6 : 2.0,
            opacity: reduced ? 0.55 : (1 - phase) * 0.85,
          },
          geometry: { type: "Point", coordinates: [pl.lon, pl.lat] },
        });
      }
    }

    const setSrc = (id, features) => {
      const src = map.getSource(id);
      if (src) src.setData({ type: "FeatureCollection", features });
    };

    setSrc("nous-past-arcs", pastSolid);
    setSrc("nous-past-arcs-dashed", pastDashed);
    setSrc("nous-active-ghosts", activeGhosts);
    setSrc("nous-active-wake", activeWake);
    setSrc("nous-active-trails", activeSolid);
    setSrc("nous-active-trails-dashed", activeDashed);
    setSrc("nous-ripples-geo", ripplesFeatures);
    setSrc("nous-flow-particles", particleFeatures);
  }

  // ==================== SVG SKELETON & FALLBACK ENGINE ====================

  function buildSvgSkeleton() {
    const svg = $("#carte-svg");
    svg.innerHTML = "";

    const defs = svgEl("defs");

    const seaGrad = svgEl("linearGradient", { id: "carte-sea-grad", x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
    seaGrad.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#e7eef1" }));
    seaGrad.appendChild(svgEl("stop", { offset: "55%", "stop-color": "#dce6ea" }));
    seaGrad.appendChild(svgEl("stop", { offset: "100%", "stop-color": "#d3dfe4" }));
    defs.appendChild(seaGrad);

    const glow = svgEl("filter", { id: "carte-glow", x: "-60%", y: "-60%", width: "220%", height: "220%" });
    glow.appendChild(svgEl("feGaussianBlur", { stdDeviation: "2.8", result: "blur" }));
    const merge = svgEl("feMerge");
    merge.appendChild(svgEl("feMergeNode", { in: "blur" }));
    merge.appendChild(svgEl("feMergeNode", { in: "SourceGraphic" }));
    glow.appendChild(merge);
    defs.appendChild(glow);

    svg.appendChild(defs);

    // Offline fallback sea & vector map layers (hidden cleanly when MapLibre 2.5D is active)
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
    fallbackRoot.appendChild(svgEl("g", { id: "carte-ripples-layer" }));
    svg.appendChild(fallbackRoot);

    // Unified 1:1 crisp screen-space overlay layers (active in BOTH MapLibre 2.5D and fallback SVG modes!)
    svg.appendChild(svgEl("g", { id: "carte-cities-layer" }));
    svg.appendChild(svgEl("g", { id: "carte-travelers-layer" }));
  }

  function computeSvgCameraForBounds(bounds) {
    const nw = projectLonLatToMerc(bounds.minLon, bounds.maxLat);
    const se = projectLonLatToMerc(bounds.maxLon, bounds.minLat);
    const bw = Math.max(1.2, Math.abs(se.x - nw.x));
    const bh = Math.max(1.2, Math.abs(se.y - nw.y));

    const isMobile = viewW < 520;
    const padLeft = isMobile ? 28 : 56;
    const padRight = isMobile ? 28 : 56;
    const padTop = isMobile ? 84 : 76;
    const padBottom = isMobile ? 56 : 64;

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

  function renderFallbackGeoAndArcs(nowTs) {
    const fallbackRoot = $("#carte-fallback-root");
    if (!fallbackRoot) return;
    if (useMapLibre) {
      fallbackRoot.setAttribute("display", "none");
      return;
    }
    fallbackRoot.removeAttribute("display");

    // 1. Update geo transform
    const geoLayer = $("#carte-geo-layer");
    if (geoLayer) {
      const tx = viewW / 2 - svgCam.cx * svgCam.scale;
      const ty = viewH / 2 - svgCam.cy * svgCam.scale;
      geoLayer.setAttribute("transform", `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${svgCam.scale.toFixed(5)})`);
    }

    // 2. Geo labels
    const labelsHost = $("#carte-geo-labels-layer");
    if (labelsHost) {
      labelsHost.innerHTML = "";
      const k = svgCam.scale;
      for (const gl of GEO.geo_labels) {
        if (gl.kind === "country" && (k < 0.25 || k > 4.2)) continue;
        if (gl.kind === "sea" && (k < 0.25 || k > 3.6)) continue;
        if (gl.kind === "river" && (k < 0.9 || (gl.minZoom && k < gl.minZoom) || (gl.maxZoom && k > gl.maxZoom))) continue;
        if (gl.kind === "ref" && (k < 0.9 || k > 20)) continue;

        const sp = mercToScreen(gl.x, gl.y);
        if (sp.x < -60 || sp.x > viewW + 60 || sp.y < -30 || sp.y > viewH + 30) continue;

        if (gl.kind === "ref") {
          labelsHost.appendChild(
            svgEl("rect", {
              x: (sp.x - 2.2).toFixed(1),
              y: (sp.y - 2.2).toFixed(1),
              width: "4.4",
              height: "4.4",
              fill: "#7c7061",
              opacity: "0.7",
            })
          );
        }
        const txt = svgEl("text", {
          class: `carte-geo-label is-${gl.kind}`,
          x: (sp.x + (gl.kind === "ref" ? 6 : 0)).toFixed(1),
          y: (sp.y + (gl.kind === "ref" ? 3.5 : 0)).toFixed(1),
          "text-anchor": gl.kind === "ref" ? "start" : "middle",
        });
        txt.textContent = gl.text;
        labelsHost.appendChild(txt);
      }
    }

    // 3. Spline arcs & ripples in SVG fallback mode
    const arcsHost = $("#carte-arcs-layer");
    const ripplesHost = $("#carte-ripples-layer");
    if (!arcsHost || !ripplesHost) return;
    arcsHost.innerHTML = "";
    ripplesHost.innerHTML = "";

    const act = ACTS[currentActIdx];
    const reduced = prefersReducedMotion();
    const isFinale = act.index === 7 && (act7InFinale || actProgress >= 0.45);
    const pastIds = new Set(act.pastArcs || []);
    const activeIds = new Set(act.activeArcs || []);

    const coordsToPathD = (coords) => {
      if (!coords || coords.length < 2) return "";
      const pts = coords.map(([lon, lat]) => {
        const sp = projectGeoToScreen(lon, lat);
        return `${sp.x.toFixed(1)},${sp.y.toFixed(1)}`;
      });
      return `M${pts.join(" L")}`;
    };

    const drawPastIds = isFreeExplore ? ARCS.map((a) => a.id) : [...pastIds];
    for (const aid of drawPastIds) {
      if (activeIds.has(aid) && !isFreeExplore) continue;
      const arc = arcsById.get(aid);
      if (!arc) continue;
      const d = coordsToPathD(arc.coords);
      if (!d) continue;
      const br = BRANCH_COLORS[arc.branch] || BRANCH_COLORS.confluence;
      const dimmed = !isBranchVisible(arc.branch);
      const p = svgEl("path", {
        class: "carte-arc-ink",
        d,
        stroke: arc.golden ? "#b98427" : br.color,
        "stroke-width": isFinale ? "3" : "2.1",
        opacity: dimmed ? "0.14" : isFinale ? "0.86" : "0.56",
      });
      if (arc.memorial || (arc.maritime && !isFinale)) {
        p.setAttribute("stroke-dasharray", "8 4");
      }
      arcsHost.appendChild(p);
    }

    for (const leg of isFreeExplore ? [] : act.legs || []) {
      const arc = arcsById.get(leg.arcId);
      if (!arc) continue;
      const br = BRANCH_COLORS[arc.branch] || BRANCH_COLORS.confluence;
      const dimmed = !isBranchVisible(arc.branch);
      const col = arc.golden ? "#b98427" : br.color;

      const fullD = coordsToPathD(arc.coords);
      if (fullD && !dimmed) {
        arcsHost.appendChild(
          svgEl("path", {
            class: "carte-arc-ghost",
            d: fullD,
            stroke: col,
            "stroke-width": arc.maritime ? "4" : "3",
          })
        );
      }

      const rawLegT = reduced ? 1 : clamp((actProgress - leg.startU) / Math.max(0.01, leg.endU - leg.startU), 0, 1);
      const legT = reduced ? 1 : easeInOutSine(rawLegT);
      const sliced = sliceArcCoords(arc, 0, legT);
      const drawD = coordsToPathD(sliced);
      if (drawD) {
        const inkPath = svgEl("path", {
          class: "carte-arc-ink",
          d: drawD,
          stroke: col,
          "stroke-width": arc.golden ? "4.2" : arc.maritime ? "3.6" : "3.1",
          opacity: dimmed ? "0.14" : "0.94",
        });
        if (arc.memorial) inkPath.setAttribute("stroke-dasharray", "6 4");
        arcsHost.appendChild(inkPath);
      }
    }

    // Ripples
    const rippleIds = isFreeExplore ? ["villers-cotterets"] : act.ripplePlaces || [];
    for (const pid of rippleIds) {
      const pl = placesById.get(pid);
      if (!pl || !isBranchVisible(pl.branch)) continue;
      const sp = projectGeoToScreen(pl.lon, pl.lat);
      if (sp.x < -30 || sp.x > viewW + 30 || sp.y < -30 || sp.y > viewH + 30) continue;
      const bCol = pl.isNicole ? "#c28e2c" : (BRANCH_COLORS[pl.branch] || BRANCH_COLORS.confluence).color;
      ripplesHost.appendChild(
        svgEl("circle", {
          class: `carte-ripple${reduced ? "" : " is-animated"}`,
          cx: sp.x.toFixed(1),
          cy: sp.y.toFixed(1),
          r: pl.isNicole ? "13" : "9",
          stroke: bCol,
          "stroke-width": pl.isNicole ? "2.4" : "1.8",
          opacity: reduced ? "0.45" : "0.8",
        })
      );
    }
  }

  // ==================== LIVING TRAVELERS & ARRIVAL EVENT BANNER ====================

  function renderTravelersAndBanner() {
    const host = $("#carte-travelers-layer");
    if (!host) return [];
    host.innerHTML = "";

    const act = ACTS[currentActIdx];
    const reduced = prefersReducedMotion();
    const compactMode = viewW < 520;
    const travelerBoxes = [];

    // 1. Update arrival / mid-act event carton
    const banner = $("#carte-event-banner");
    const dateEl = $("#carte-event-date");
    const titleEl = $("#carte-event-title");
    let activeCard = null;
    if (!isFreeExplore && !selectedCityId) {
      if (act.arrivalCard && (reduced || actProgress >= act.arrivalCard.showFromU)) {
        activeCard = act.arrivalCard;
      } else if (act.midCard && !reduced && actProgress >= act.midCard.showFromU && actProgress <= act.midCard.showUntilU) {
        activeCard = act.midCard;
      }
    }
    if (banner && dateEl && titleEl) {
      if (activeCard) {
        banner.style.setProperty("--event-accent", activeCard.accent || "#9c7228");
        dateEl.textContent = activeCard.date;
        titleEl.textContent = activeCard.title;
        banner.hidden = false;
      } else {
        banner.hidden = true;
      }
    }

    if (isFreeExplore) return travelerBoxes;

    // 2. Render live moving travelers along active legs (pre-seed ALL traveler marker footprints first so no pill ever covers a sibling traveler's dot!)
    const activeLegs = act.legs || [];
    const activeTravelers = [];
    for (let i = 0; i < activeLegs.length; i++) {
      const leg = activeLegs[i];
      const arc = arcsById.get(leg.arcId);
      if (!arc || !isBranchVisible(arc.branch)) continue;
      const rawLegT = reduced ? 1 : (actProgress - leg.startU) / Math.max(0.01, leg.endU - leg.startU);
      const inTransit = rawLegT >= 0 && rawLegT <= (act.index === 7 ? 1.05 : 1.08);
      if (!inTransit || reduced) continue;
      const legT = easeInOutSine(clamp(rawLegT, 0, 1));
      const pos = sampleArcAtT(arc, legT);
      const sp = projectGeoToScreen(pos.lon, pos.lat);
      if (sp.x < -30 || sp.x > viewW + 30 || sp.y < -30 || sp.y > viewH + 30) continue;
      activeTravelers.push({ i, leg, arc, legT, sp });
      travelerBoxes.push({ x1: sp.x - 16, y1: sp.y - 16, x2: sp.x + 16, y2: sp.y + 16 });
    }

    for (const item of activeTravelers) {
      const { i, leg, arc, legT, sp } = item;

      const br = BRANCH_COLORS[arc.branch] || BRANCH_COLORS.confluence;
      const accent = arc.golden ? "#c28b26" : br.color;
      const isShip = arc.maritime && legT < (arc.seaUntilT || 0.62);

      const g = svgEl("g", {
        class: "carte-traveler-group",
        "data-traveler": leg.arcId,
        ...(leg.personId
          ? {
              role: "button",
              tabindex: "0",
              "aria-label": `Ouvrir le dossier d'archive : ${leg.label || leg.personId}`,
              style: "cursor:pointer;",
            }
          : {}),
      });
      if (leg.personId) {
        const openTraveler = (e) => {
          e.stopPropagation();
          if (openPersonDialogFn) openPersonDialogFn(leg.personId);
        };
        g.addEventListener("click", openTraveler);
        g.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openTraveler(e);
          }
        });
      }

      // Luminous pulsing halo behind traveler
      g.appendChild(
        svgEl("circle", {
          cx: sp.x.toFixed(1),
          cy: sp.y.toFixed(1),
          r: isShip ? "18" : "15",
          fill: isShip ? "#4b8ab0" : br.glow,
          opacity: "0.34",
          filter: "url(#carte-glow)",
        })
      );

      // Medallion disc
      g.appendChild(
        svgEl("circle", {
          cx: sp.x.toFixed(1),
          cy: sp.y.toFixed(1),
          r: isShip ? "12.5" : "10.5",
          fill: "#181411",
          stroke: "#f6e7c6",
          "stroke-width": "2.2",
        })
      );

      if (isShip) {
        // Heritage maritime steamship/boat icon centered at (sp.x, sp.y)
        const shipG = svgEl("g", {
          transform: `translate(${sp.x.toFixed(1)}, ${sp.y.toFixed(1)})`,
        });
        shipG.appendChild(
          svgEl("path", {
            d: "M-6.5,2.2 L6.5,2.2 L4.6,5.4 L-4.8,5.4 Z",
            fill: "#f8e2b0",
          })
        );
        shipG.appendChild(
          svgEl("path", {
            d: "M-1.2,1.6 L-1.2,-5.6 L4.6,1.6 Z",
            fill: "#fffdf6",
          })
        );
        shipG.appendChild(
          svgEl("path", {
            d: "M-2.2,1.6 L-2.2,-4.0 L-5.6,1.6 Z",
            fill: "#d7ecfa",
          })
        );
        g.appendChild(shipG);
      } else {
        // Heritage traveler compass diamond inside medallion
        const pinG = svgEl("g", {
          transform: `translate(${sp.x.toFixed(1)}, ${sp.y.toFixed(1)})`,
        });
        pinG.appendChild(
          svgEl("circle", {
            cx: "0",
            cy: "0",
            r: "5.2",
            fill: accent,
            stroke: "#fffaf0",
            "stroke-width": "1.6",
          })
        );
        pinG.appendChild(
          svgEl("circle", {
            cx: "0",
            cy: "0",
            r: "2.0",
            fill: "#fffdf6",
          })
        );
        g.appendChild(pinG);
      }

      // Floating readable traveler pill — crisp stadium capsule with deterministic non-overlap between concurrent travelers
      if (leg.label) {
        const fontSize = compactMode ? 11 : 12.5;
        const textW = Math.ceil(leg.label.length * fontSize * 0.59);
        const pillW = textW + 22;
        const pillH = compactMode ? 24 : 27;
        const pillR = pillH / 2;

        const candidates =
          i % 2 === 0
            ? [
                [sp.x - pillW / 2, sp.y - pillH - 16],
                [sp.x - pillW / 2, sp.y + 18],
                [sp.x - pillW - 18, sp.y - pillH / 2],
                [sp.x + 18, sp.y - pillH / 2],
                [sp.x - pillW / 2, sp.y - pillH * 2 - 24],
                [sp.x - pillW / 2, sp.y + pillH + 26],
              ]
            : [
                [sp.x - pillW / 2, sp.y + 18],
                [sp.x - pillW / 2, sp.y - pillH - 16],
                [sp.x + 18, sp.y - pillH / 2],
                [sp.x - pillW - 18, sp.y - pillH / 2],
                [sp.x - pillW / 2, sp.y + pillH + 26],
                [sp.x - pillW / 2, sp.y - pillH * 2 - 24],
              ];

        let chosenRect = null;
        for (const [cx0, cy0] of candidates) {
          const px = clamp(cx0, 10, viewW - pillW - 10);
          const py = clamp(cy0, 68, viewH - pillH - 54);
          const r = { x1: px, y1: py, x2: px + pillW, y2: py + pillH };
          if (!travelerBoxes.some((b) => boxesOverlap(r, b, 5))) {
            chosenRect = r;
            break;
          }
        }
        if (!chosenRect) {
          const px = clamp(sp.x - pillW / 2, 10, viewW - pillW - 10);
          const py = clamp(sp.y + (i % 2 === 0 ? -pillH - 16 : 22), 68, viewH - pillH - 54);
          chosenRect = { x1: px, y1: py, x2: px + pillW, y2: py + pillH };
        }

        travelerBoxes.push(chosenRect);
        travelerBoxes.push({ x1: sp.x - 14, y1: sp.y - 14, x2: sp.x + 14, y2: sp.y + 14 });

        g.appendChild(
          svgEl("rect", {
            class: "carte-traveler-pill-bg",
            x: chosenRect.x1.toFixed(1),
            y: chosenRect.y1.toFixed(1),
            width: pillW.toFixed(1),
            height: pillH.toFixed(1),
            rx: pillR.toFixed(1),
            ry: pillR.toFixed(1),
          })
        );
        const t = svgEl("text", {
          class: "carte-traveler-pill-text",
          x: (chosenRect.x1 + pillW / 2).toFixed(1),
          y: (chosenRect.y1 + (compactMode ? 15.6 : 17.5)).toFixed(1),
          "text-anchor": "middle",
        });
        t.textContent = leg.label;
        g.appendChild(t);
      }

      host.appendChild(g);
    }

    return travelerBoxes;
  }

  // ==================== COLLISION-FREE CITIES & LABELS ====================

  function boxesOverlap(a, b, pad = 6) {
    return !(
      a.x2 + pad <= b.x1 ||
      b.x2 + pad <= a.x1 ||
      a.y2 + pad <= b.y1 ||
      b.y2 + pad <= a.y1
    );
  }

  function segmentIntersectsBox(x1, y1, x2, y2, box) {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    if (maxX < box.x1 || minX > box.x2 || maxY < box.y1 || minY > box.y2) return false;
    // Sample 7 interior points along leader segment (fast, exact enough for short leader segments)
    for (let k = 1; k <= 7; k++) {
      const t = k / 8;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      if (px >= box.x1 - 2 && px <= box.x2 + 2 && py >= box.y1 - 2 && py <= box.y2 + 2) {
        return true;
      }
    }
    return false;
  }

  function getHudExclusionZones() {
    const isMobile = viewW < 520;
    const zones = isMobile
      ? [
          { x1: 6, y1: 6, x2: 148, y2: 66 }, // Top-left odometer
          { x1: viewW - 188, y1: 6, x2: viewW - 6, y2: 78 }, // Top-right Cinéma + Explorer + Zoom
          { x1: 6, y1: viewH - 44, x2: 112, y2: viewH - 6 }, // Bottom-left scale bar
          { x1: viewW - 52, y1: viewH - 52, x2: viewW - 6, y2: viewH - 6 }, // Bottom-right compass
        ]
      : [
          { x1: 6, y1: 6, x2: 190, y2: 88 }, // Top-left odometer
          { x1: viewW - 355, y1: 6, x2: viewW - 6, y2: 96 }, // Top-right Cinema + Explore + Zoom
          { x1: 6, y1: viewH - 54, x2: 145, y2: viewH - 6 }, // Bottom-left scale bar
          { x1: viewW - 82, y1: viewH - 82, x2: viewW - 6, y2: viewH - 6 }, // Bottom-right compass
        ];

    // Also reserve the live arrival event banner box if visible so labels never collide with it
    const banner = $("#carte-event-banner");
    const vp = $("#carte-viewport");
    if (banner && !banner.hidden && vp) {
      const vr = vp.getBoundingClientRect();
      const br = banner.getBoundingClientRect();
      if (br.width > 0 && br.height > 0) {
        zones.push({
          x1: br.left - vr.left - 4,
          y1: br.top - vr.top - 4,
          x2: br.right - vr.left + 4,
          y2: br.bottom - vr.top + 4,
        });
      }
    }
    return zones;
  }

  function starPath(cx, cy, outerR, innerR) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return `M${pts.join(" L")} Z`;
  }

  function renderCities(extraExclusions = []) {
    const host = $("#carte-cities-layer");
    if (!host) return;
    host.innerHTML = "";

    const act = ACTS[currentActIdx];
    const isFinale = act.index === 7 && (act7InFinale || actProgress >= 0.45);
    const primarySet = new Set(
      isFreeExplore
        ? PLACES.map((p) => p.id)
        : isFinale && act.finalePrimaryPlaces
          ? act.finalePrimaryPlaces
          : act.primaryPlaces || []
    );
    const secondarySet = new Set(isFreeExplore ? [] : act.secondaryPlaces || []);

    const visiblePlaces = [];
    for (const pl of PLACES) {
      const inAct = primarySet.has(pl.id) || secondarySet.has(pl.id) || isFreeExplore;
      if (!inAct) continue;
      const sp = projectGeoToScreen(pl.lon, pl.lat);
      if (sp.x < -12 || sp.x > viewW + 12 || sp.y < -12 || sp.y > viewH + 12) continue;
      visiblePlaces.push({
        pl,
        sx: sp.x,
        sy: sp.y,
        isPrimary: primarySet.has(pl.id),
      });
    }

    const eragnyPt = projectGeoToScreen(placesById.get("eragny").lon, placesById.get("eragny").lat);
    const pontoisePt = projectGeoToScreen(placesById.get("pontoise").lon, placesById.get("pontoise").lat);
    const vdoSpreadPx = Math.hypot(eragnyPt.x - pontoisePt.x, eragnyPt.y - pontoisePt.y);

    const villersPt = projectGeoToScreen(
      placesById.get("villers-cotterets").lon,
      placesById.get("villers-cotterets").lat
    );
    const sillyPt = projectGeoToScreen(
      placesById.get("silly-la-poterie").lon,
      placesById.get("silly-la-poterie").lat
    );
    const valoisSpreadPx = Math.hypot(villersPt.x - sillyPt.x, villersPt.y - sillyPt.y);

    // 1. Render clickable city dots / golden star AND seed their exact footprints into placedBoxes
    // (Root-cause fix: prevents ANY city label from overlapping ANY city dot, including Jouy-le-Moutier vs Éragny!)
    const dotFootprints = [];

    for (const item of visiblePlaces) {
      const { pl, sx, sy, isPrimary } = item;
      const bCol = pl.isNicole ? "#b58024" : (BRANCH_COLORS[pl.branch] || BRANCH_COLORS.confluence).color;
      const dimmed = !isBranchVisible(pl.branch);

      const dotPad = pl.isNicole ? 16 : isPrimary ? 11 : 8;
      dotFootprints.push({
        x1: sx - dotPad,
        y1: sy - dotPad,
        x2: sx + dotPad,
        y2: sy + dotPad,
      });

      const g = svgEl("g", {
        class: "carte-city-node",
        role: "button",
        tabindex: "0",
        "data-place-id": pl.id,
        "aria-label": `${pl.name} (${pl.region}) — ouvrir les ancêtres liés`,
        opacity: dimmed ? "0.26" : "1",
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
            class: "carte-star-glow",
            cx: sx.toFixed(1),
            cy: sy.toFixed(1),
            r: "22",
            fill: "#e7bf5e",
            opacity: "0.52",
            filter: "url(#carte-glow)",
          })
        );
        g.appendChild(
          svgEl("path", {
            d: starPath(sx, sy, 15.5, 7.0),
            fill: "#d49b2a",
            stroke: "#4f3816",
            "stroke-width": "1.6",
          })
        );
      } else {
        const r = isPrimary ? 6.6 : 4.5;
        g.appendChild(
          svgEl("circle", {
            class: "carte-city-dot",
            cx: sx.toFixed(1),
            cy: sy.toFixed(1),
            r: String(r),
            fill: selectedCityId === pl.id ? "#181411" : bCol,
            stroke: "#fffdf9",
            "stroke-width": isPrimary ? "2.6" : "2.0",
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

    // 2. Build candidate label list
    const labelTasks = [];
    let vdoClusterUsed = false;
    let valoisClusterUsed = false;

    const sorted = [...visiblePlaces].sort((a, b) => {
      if (a.pl.isNicole !== b.pl.isNicole) return a.pl.isNicole ? -1 : 1;
      if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
      return 0;
    });

    for (const item of sorted) {
      const { pl, sx, sy, isPrimary } = item;
      if (!isBranchVisible(pl.branch)) continue;
      if (!isPrimary && !isFreeExplore && viewW < 520) continue;

      let title = pl.shortName;
      let sub = "";

      if (pl.cluster === "vdo" && vdoSpreadPx < 28) {
        if (vdoClusterUsed) continue;
        vdoClusterUsed = true;
        if (act.index === 3 || act.index === 4) {
          title = "Jouy-le-Moutier";
          sub = "Val-d'Oise (95)";
        } else {
          title = "Val-d'Oise · Éragny";
          sub = "1732 – 1894";
        }
      } else if (pl.cluster === "valois" && valoisSpreadPx < 28) {
        if (valoisClusterUsed) continue;
        valoisClusterUsed = true;
        if (pl.isNicole) {
          title = "Villers-Cotterêts ★";
          sub = "31 déc. 1946";
        } else if (act.index === 6) {
          title = "Oigny-en-Valois";
          sub = "Mariage · 1942";
        } else if (act.index === 4) {
          title = "Silly-la-Poterie";
          sub = "Naissance Jean · 1913";
        }
      } else {
        if (pl.isNicole) {
          title = "Villers-Cotterêts ★";
          sub = "31 déc. 1946";
        } else if (pl.id === "ellezelles") {
          sub = "Hainaut · 1695–1871";
        } else if (pl.id === "oran") {
          sub = "1884 – 1920";
        } else if (pl.id === "tlemcen") {
          sub = "vers 1857";
        } else if (pl.id === "varennes-les-nevers") {
          sub = "Nièvre · 1925";
        } else if (pl.id === "filain") {
          sub = "25 mai 1917";
        } else if (pl.id === "oigny-en-valois") {
          sub = "5 déc. 1942";
        } else if (pl.id === "silly-la-poterie") {
          sub = "1913";
        } else if (pl.id === "eragny") {
          sub = "1741 – 1862";
        } else if (pl.id === "cergy") {
          sub = "1784 – 1799";
        } else if (pl.id === "pontoise") {
          sub = "1783 – 1809";
        } else if (pl.id === "jouy-le-moutier") {
          sub = "vers 1732 – 1894";
        }
      }

      labelTasks.push({ pl, sx, sy, title, sub, isPrimary });
    }

    // 3. Deterministic 2D collision-free label placement (against HUD + ALL city dots + travelers + other labels)
    const placedBoxes = [...getHudExclusionZones(), ...dotFootprints, ...extraExclusions];
    const compactMode = viewW < 520;

    const DIRS = {
      ne: [1, -1],
      nw: [-1, -1],
      se: [1, 1],
      sw: [-1, 1],
      e: [1.15, 0],
      w: [-1.15, 0],
      n: [0, -1.15],
      s: [0, 1.15],
    };
    const ALL_DIR_KEYS = ["e", "ne", "se", "w", "nw", "sw", "n", "s"];

    for (const task of labelTasks) {
      const { pl, sx, sy, title, sub, isPrimary } = task;
      const showSub = Boolean(sub) && (!compactMode || isPrimary);
      const fontSize = pl.isNicole ? (compactMode ? 12.5 : 14) : compactMode ? 11.5 : 13;
      const charW = fontSize * 0.61;
      const textW = Math.max(title.length * charW, showSub ? sub.length * 6.5 : 0);
      const boxW = Math.ceil(textW + 16);
      const boxH = showSub ? (compactMode ? 32 : 36) : compactMode ? 22 : 25;

      let pref = pl.prefDir || "e";
      if (compactMode && pl.id === "eragny") pref = "s";
      if (pl.cluster === "vdo" && vdoSpreadPx < 28) pref = "w";
      const orderedDirs = [pref, ...ALL_DIR_KEYS.filter((d) => d !== pref)];
      // Keep labels anchored close to their city dot (prevents orphaned 350px leader lines on mobile!)
      const radii = compactMode ? [11, 20, 32] : isPrimary ? [14, 24, 38, 52] : [14, 28, 42];

      let chosen = null;
      for (const dist of radii) {
        for (const dKey of orderedDirs) {
          const [vx, vy] = DIRS[dKey];
          let x1;
          let y1;
          if (vx > 0.2) x1 = sx + dist;
          else if (vx < -0.2) x1 = sx - dist - boxW;
          else x1 = sx - boxW / 2;

          if (vy > 0.2) y1 = sy + dist;
          else if (vy < -0.2) y1 = sy - dist - boxH;
          else y1 = sy - boxH / 2;

          const rect = { x1, y1, x2: x1 + boxW, y2: y1 + boxH };
          if (rect.x1 < 8 || rect.x2 > viewW - 8 || rect.y1 < 8 || rect.y2 > viewH - 8) continue;
          const hitsAny = placedBoxes.some((b) => boxesOverlap(rect, b, 5));
          if (hitsAny) continue;
          // Also forbid any leader line from cutting across an already-placed label box!
          const ax = clamp(sx, rect.x1, rect.x2);
          const ay = clamp(sy, rect.y1, rect.y2);
          const leaderCrosses = placedBoxes.some(
            (b) => (b.x2 - b.x1 > 34) && segmentIntersectsBox(sx, sy, ax, ay, b)
          );
          if (!leaderCrosses) {
            chosen = { rect, dist };
            break;
          }
        }
        if (chosen) break;
      }

      if (!chosen) continue;

      placedBoxes.push(chosen.rect);
      const { rect } = chosen;

      const cx = (rect.x1 + rect.x2) / 2;
      const cy = (rect.y1 + rect.y2) / 2;
      const edgeDist = Math.hypot(cx - sx, cy - sy);
      if (edgeDist > 24) {
        const anchorX = clamp(sx, rect.x1, rect.x2);
        const anchorY = clamp(sy, rect.y1, rect.y2);
        host.appendChild(
          svgEl("line", {
            class: "carte-leader-line",
            x1: sx.toFixed(1),
            y1: sy.toFixed(1),
            x2: anchorX.toFixed(1),
            y2: anchorY.toFixed(1),
          })
        );
      }

      const labelG = svgEl("g", {
        class: "carte-city-label-group",
        "data-label-place": pl.id,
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
        x: (rect.x1 + 8).toFixed(1),
        y: (rect.y1 + (showSub ? (compactMode ? 14.5 : 16) : compactMode ? 15 : 16.5)).toFixed(1),
        "font-size": String(fontSize),
      });
      tNode.textContent = title;
      labelG.appendChild(tNode);

      if (showSub) {
        const sNode = svgEl("text", {
          class: "carte-city-label-sub",
          x: (rect.x1 + 8).toFixed(1),
          y: (rect.y1 + (compactMode ? 26.5 : 30)).toFixed(1),
        });
        sNode.textContent = sub;
        labelG.appendChild(sNode);
      }

      labelG.addEventListener("click", (e) => {
        e.stopPropagation();
        openCityCard(pl.id);
      });

      host.appendChild(labelG);
    }
  }

  // ==================== HUD: ODOMETER, SCALE BAR, COMPASS ====================

  function updateOdometer() {
    const act = ACTS[currentActIdx];
    const yearEl = $("#carte-odo-year");
    const actEl = $("#carte-odo-act");
    const distEl = $("#carte-odo-dist");
    if (!yearEl || !actEl || !distEl) return;

    const p = clamp(actProgress, 0, 1);
    const isFinale = act.index === 7 && (act7InFinale || p >= 0.45);
    let displayEra = act.eraLabel;
    let distText = viewW < 520 && act.mobileDist ? act.mobileDist : act.distanceLabel;

    // Display authentic historical event dates rather than arbitrary interpolated middle years
    if (act.index === 1) {
      displayEra = "1732 – 1810";
    } else if (act.index === 2) {
      if (p < 0.44) {
        displayEra = "1857 – 1885";
        distText = viewW < 520 ? "Oranie" : "env. 110 km · Oranie";
      } else {
        displayEra = "1695 – 1871";
        distText = viewW < 520 ? "Hainaut" : "Hainaut belge";
      }
      // Highlight the paragraph in the sidebar folio matching what is currently on screen
      const paras = $$("#carte-folio-text .carte-folio-para");
      if (paras.length >= 2) {
        paras[0].classList.toggle("is-active-para", p < 0.44);
        paras[1].classList.toggle("is-active-para", p >= 0.44);
      }
    } else if (act.index === 3) {
      displayEra = "9 juin 1894";
    } else if (act.index === 4) {
      displayEra = p < 0.50 ? "1896 – 1913" : "25 mai 1917";
    } else if (act.index === 5) {
      displayEra = "1920 – 1925";
    } else if (act.index === 6) {
      displayEra = "5 déc. 1942";
    } else if (act.index === 7) {
      displayEra = isFinale ? "1695 → 1946" : "31 déc. 1946";
    }

    yearEl.textContent = displayEra;
    actEl.textContent = `Acte ${act.roman} / VII`;
    distEl.textContent = distText;
  }

  function updateScaleBarAndCompass() {
    const labelEl = $("#carte-scale-label");
    const trackEl = $("#carte-scale-track");
    let kmPerPx = 1;

    if (useMapLibre && map) {
      const center = map.getCenter();
      const zoom = map.getZoom();
      const cosLat = Math.max(0.25, Math.cos((center.lat * Math.PI) / 180));
      // Standard Web Mercator 512px tile meters-per-pixel -> km/px
      kmPerPx = (78.27151696 * cosLat) / Math.pow(2, zoom);

      const compassSvg = document.querySelector(".carte-compass svg");
      if (compassSvg) {
        const b = map.getBearing() || 0;
        compassSvg.style.transform = `rotate(${(-b).toFixed(1)}deg)`;
      }
    } else if (GEO) {
      const latDeg = unprojectYToLat(svgCam.cy);
      const cosLat = Math.max(0.25, Math.cos((latDeg * Math.PI) / 180));
      kmPerPx = (EARTH_RADIUS_KM * cosLat) / (GEO.projection.scale * svgCam.scale);
      const compassSvg = document.querySelector(".carte-compass svg");
      if (compassSvg) compassSvg.style.transform = "";
    }

    if (!labelEl || !trackEl) return;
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

  // ==================== 60FPS MAIN CHOREOGRAPHY LOOP ====================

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

  function renderAllLayers(nowTs) {
    if (useMapLibre) {
      updateMapLibreGeoSources(nowTs);
    }
    renderFallbackGeoAndArcs(nowTs);
    const travelerBoxes = renderTravelersAndBanner();
    renderCities(travelerBoxes);
    updateScaleBarAndCompass();
    updateOdometer();
  }

  function tickFrame(nowTs) {
    if (!isVisible) {
      rafId = null;
      return;
    }

    const dt = lastFrameTs > 0 ? Math.min(64, Math.max(0, nowTs - lastFrameTs)) : 16;
    lastFrameTs = nowTs;

    const act = ACTS[currentActIdx];
    const reduced = prefersReducedMotion();

    // 1. Advance continuous choreography timeline when playing (or during one-shot manual act entrance)
    if (!isFreeExplore && !reduced) {
      if (isPlaying) {
        if (crossActTransition) {
          const transT = clamp((nowTs - crossActTransition.startTs) / crossActTransition.durMs, 0, 1);
          if (transT >= 1) {
            crossActTransition = null;
          }
        } else {
          actProgress = Math.min(1, actProgress + dt / (act.durationMs || 9000));
          if (act.index === 7 && actProgress >= 0.45 && !act7InFinale) {
            act7InFinale = true;
            renderNarrativeFolio();
          }
          if (actProgress >= 1) {
            if (currentActIdx < ACTS.length - 1) {
              goToAct(currentActIdx + 2, { instant: false, fromAutoAdvance: true });
            } else {
              // Stay alive in Act VII orbital finale while playing, gently orbiting!
              act7InFinale = true;
            }
          }
        }
      } else if (crossActTransition) {
        const transT = clamp((nowTs - crossActTransition.startTs) / crossActTransition.durMs, 0, 1);
        if (transT >= 1) {
          crossActTransition = null;
        }
      }
    }

    // 2. Drive 2.5D MapLibre camera OR offline SVG camera
    if (!isFreeExplore) {
      if (useMapLibre && map) {
        const targetPose = evaluateActCamera25D(currentActIdx, actProgress, nowTs);
        if (crossActTransition && !reduced) {
          const rawT = clamp((nowTs - crossActTransition.startTs) / crossActTransition.durMs, 0, 1);
          const fp = crossActTransition.fromPose;
          const distDeg = Math.hypot(targetPose.lon - fp.lon, targetPose.lat - fp.lat);
          const zoomDelta = targetPose.zoom - fp.zoom;

          // Tile-friendly asymmetric glide:
          // - When lifting out of a close village (zoomDelta < -1.2), lift altitude first so cached regional tiles take over seamlessly before panning.
          // - When descending into a close village (zoomDelta > 1.2), pan first at regional altitude then descend smoothly.
          // - Keep max altitude dip mild (<= 1.85 zoom levels) so vector tiles stay crisp with zero blank beige flashes.
          const panEase = easeInOutSine(rawT);
          let zoomEase = easeInOutSine(rawT);
          if (zoomDelta < -1.2) {
            zoomEase = lerp(easeOutCubic(rawT), panEase, 0.55);
          } else if (zoomDelta > 1.2) {
            zoomEase = lerp(panEase, rawT * rawT * rawT, 0.28);
          }
          const baseZoom = lerp(fp.zoom, targetPose.zoom, zoomEase);
          const minEndZoom = Math.min(fp.zoom, targetPose.zoom);
          const desiredDip = distDeg > 2.6 ? Math.min(1.85, (distDeg - 2.0) * 0.13) : 0;
          const safeDip = Math.max(0, Math.min(desiredDip, minEndZoom - 4.7));
          const zoomDip = Math.sin(panEase * Math.PI) * safeDip;

          applyMapLibreCameraPose({
            lon: lerp(fp.lon, targetPose.lon, panEase),
            lat: lerp(fp.lat, targetPose.lat, panEase),
            zoom: Math.max(3.8, baseZoom - zoomDip),
            pitch: lerp(fp.pitch, targetPose.pitch, panEase),
            bearing: lerpAngle(fp.bearing, targetPose.bearing, panEase),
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
          const e = easeInOutCubic(clamp(tRaw, 0, 1));
          svgCam.scale = Math.exp(lerp(Math.log(svgCamAnim.from.scale), Math.log(svgCamAnim.to.scale), e));
          svgCam.cx = lerp(svgCamAnim.from.cx, svgCamAnim.to.cx, e);
          svgCam.cy = lerp(svgCamAnim.from.cy, svgCamAnim.to.cy, e);
        }
      }
    }

    renderAllLayers(nowTs);

    const keepRunning =
      !reduced &&
      (isPlaying ||
        Boolean(crossActTransition) ||
        Boolean(svgCamAnim) ||
        (useMapLibre && mapStyleReady && !isFreeExplore));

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

  // ==================== NARRATIVE FOLIO & CONTROLS ====================

  function syncSlider() {
    const slider = $("#carte-scrubber");
    if (!slider) return;
    const act = ACTS[currentActIdx];
    slider.value = String(act.index);
    slider.style.setProperty("--attr-min", slider.min || "1");
    slider.style.setProperty("--attr-max", slider.max || "7");
    slider.style.setProperty("--control-value", slider.value);
    slider.setAttribute("aria-valuetext", `Acte ${act.roman} sur 7 : ${act.title} (${act.eraLabel})`);
  }

  function renderNarrativeFolio() {
    const act = ACTS[currentActIdx];
    const bCol = (BRANCH_COLORS[act.branch] || BRANCH_COLORS.confluence).color;
    $("#carte-folio-accent").style.background = bCol;
    $("#carte-folio-act").textContent = `ACTE ${act.roman} / VII`;
    $("#carte-folio-era").textContent = act.eraLabel.replace(/'/g, "’");
    const fmtTypo = (s) =>
      String(s || "")
        .replace(/'/g, "’")
        .replace(/\b7e\b/g, "7ᵉ")
        .replace(/\b6e\b/g, "6ᵉ")
        .replace(/Val-d’Oise/g, "Val\u2011d’Oise")
        .replace(/Villers-Cotterêts/g, "Villers\u2011Cotterêts")
        .replace(/Éragny-sur-Oise/g, "Éragny\u2011sur\u2011Oise");
    $("#carte-folio-title").textContent = fmtTypo(act.title);
    $("#carte-folio-kinship").textContent = fmtTypo(act.kinship);
    const textHost = $("#carte-folio-text");
    textHost.innerHTML = "";
    const rawParas = String(act.text || "").split("\n\n").filter(Boolean);
    const paras =
      rawParas.length > 1
        ? rawParas
        : String(act.text || "")
            .split(/(?<=\.)\s+(?=[A-ZÉÀÂÊÎÔÛÇ])/)
            .reduce((acc, sent, i) => {
              const bucket = Math.floor(i / 2);
              acc[bucket] = acc[bucket] ? `${acc[bucket]} ${sent}` : sent;
              return acc;
            }, []);
    paras.forEach((paraText, idx) => {
      const sp = document.createElement("span");
      sp.className = `carte-folio-para${idx === 0 ? " is-active-para" : ""}`;
      sp.textContent = fmtTypo(paraText);
      textHost.appendChild(sp);
    });

    const MOBILE_ACT_DIGEST = {
      1: "16 ancêtres paternels · Val\u2011d’Oise",
      2: "Hainaut belge & Oranie (racines 1695)",
      3: "Hortense Delabre rejoint l’Oise (1894)",
      4: "Silly\u2011la\u2011Poterie et Filain (1896\u20131917)",
      5: "D’Oran à la Nièvre (1920\u20131925)",
      6: "Jean Moreau et Louise Serfati (1942)",
      7: "Villers\u2011Cotterêts · 31 décembre 1946 ★",
    };
    const mobTitle = $("#carte-mobile-digest-title");
    const mobKin = $("#carte-mobile-digest-kinship");
    if (mobTitle) mobTitle.textContent = fmtTypo(`Acte ${act.roman} · ${act.title}`);
    if (mobKin) {
      const fullKin = fmtTypo(act.kinship).split(":")[0].trim();
      const shortMob = fmtTypo(MOBILE_ACT_DIGEST[act.index] || fullKin);
      mobKin.innerHTML = `<span class="carte-label-desktop">${fullKin}</span><span class="carte-label-mobile">${shortMob}</span>`;
    }

    const noteEl = $("#carte-folio-note");
    if (act.note) {
      noteEl.textContent = act.note;
      noteEl.hidden = false;
    } else {
      noteEl.hidden = true;
    }

    const peopleHost = $("#carte-people-chips");
    peopleHost.innerHTML = "";
    for (const pid of act.peopleIds) {
      const p = personsById.get(pid);
      if (!p) continue;
      const br = BRANCH_COLORS[p.branch] || BRANCH_COLORS.confluence;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "carte-person-chip";
      btn.style.setProperty("--chip-color", br.color);
      btn.style.setProperty("--chip-border", br.border);
      const kin = document.createElement("span");
      kin.className = "carte-person-chip-kin";
      kin.textContent = p.relation_short || p.relation_to_nicole;
      const name = document.createElement("span");
      name.className = "carte-person-chip-name";
      name.textContent = p.certainty < 99 ? `${p.short_name} (~95 %)` : p.short_name;
      btn.appendChild(kin);
      btn.appendChild(name);
      btn.addEventListener("click", () => {
        if (openPersonDialogFn) openPersonDialogFn(p.id);
      });
      peopleHost.appendChild(btn);
    }

    const placesHost = $("#carte-places-chips");
    placesHost.innerHTML = "";
    const isFinale = act.index === 7 && (act7InFinale || actProgress >= 0.45);
    const shownPlaces =
      isFinale && act.finalePrimaryPlaces
        ? act.finalePrimaryPlaces
        : [...act.primaryPlaces, ...(act.secondaryPlaces || [])];

    for (const plId of shownPlaces) {
      const pl = placesById.get(plId);
      if (!pl) continue;
      const br = BRANCH_COLORS[pl.branch] || BRANCH_COLORS.confluence;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "carte-place-chip";
      const dot = document.createElement("span");
      dot.className = "carte-place-dot";
      dot.style.background = br.color;
      btn.appendChild(dot);
      btn.appendChild(document.createTextNode(pl.name));
      btn.addEventListener("click", () => {
        const detailsDlg = document.getElementById("carte-details-dialog");
        if (detailsDlg && detailsDlg.open) detailsDlg.close();
        openCityCard(pl.id);
      });
      placesHost.appendChild(btn);
    }

    for (const pill of $$(".carte-act-pill")) {
      const isActive = Number(pill.dataset.actIndex) === act.index;
      pill.classList.toggle("is-active", isActive);
      pill.setAttribute("aria-current", isActive ? "step" : "false");
    }
    $("#carte-btn-prev").disabled = currentActIdx <= 0;
    $("#carte-btn-next").disabled = currentActIdx >= ACTS.length - 1;
    syncSlider();
  }

  function renderActsStrip() {
    const strip = $("#carte-acts-strip");
    if (!strip) return;
    strip.innerHTML = "";
    for (const act of ACTS) {
      const br = BRANCH_COLORS[act.branch] || BRANCH_COLORS.confluence;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "carte-act-pill";
      btn.dataset.actIndex = String(act.index);
      btn.style.setProperty("--act-color", br.color);

      const n = document.createElement("span");
      n.className = "carte-act-pill-num";
      n.innerHTML = `<span class="carte-label-desktop">Acte ${act.roman}</span><span class="carte-label-mobile">${act.roman}</span>`;
      const y = document.createElement("span");
      y.className = "carte-act-pill-year";
      const startYear = (act.shortYear || "").match(/\d{4}/)?.[0] || act.shortYear;
      y.innerHTML = `<span class="carte-label-desktop">${act.shortYear}</span><span class="carte-label-mobile">${startYear}</span>`;
      const p = document.createElement("span");
      p.className = "carte-act-pill-place";
      p.textContent = act.shortPlace;

      btn.appendChild(n);
      btn.appendChild(y);
      btn.appendChild(p);
      btn.addEventListener("click", () => {
        goToAct(act.index, { instant: false, autoplay: !prefersReducedMotion() });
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
      if (currentActIdx === ACTS.length - 1 && actProgress >= 0.99 && act7InFinale) {
        goToAct(1, { instant: false, fromPlay: true });
      } else {
        if (actProgress >= 0.95) actProgress = 0;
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
    const folioToggle = $("#carte-btn-folio-toggle");

    if (panel) {
      panel.classList.toggle("is-cinema", isCinemaMode);
      if (isCinemaMode) {
        isFolioHiddenInCinema = true;
        panel.classList.add("is-folio-hidden");
      } else {
        isFolioHiddenInCinema = false;
        panel.classList.remove("is-folio-hidden");
      }
    }
    if (btn) btn.classList.toggle("is-active", isCinemaMode);
    if (desk) desk.textContent = isCinemaMode ? "Quitter cinéma" : "Mode cinéma";
    if (mob) mob.textContent = isCinemaMode ? "Quitter" : "Cinéma";
    if (folioToggle) {
      folioToggle.hidden = !isCinemaMode;
      const lbl = $("#carte-folio-toggle-label");
      if (lbl) lbl.textContent = isFolioHiddenInCinema ? "Récit" : "Masquer";
    }

    // Attempt native Fullscreen API gracefully (falls back seamlessly to full-viewport CSS Cinema Mode)
    if (isCinemaMode && panel && panel.requestFullscreen && !document.fullscreenElement) {
      panel.requestFullscreen().catch(() => {});
    } else if (!isCinemaMode && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }

    syncMapScrollZoom();
    requestAnimationFrame(() => {
      measureViewport();
      if (useMapLibre && map) map.resize();
      renderAllLayers(performance.now());
    });
  }

  function goToAct(actNumber, opts = {}) {
    if (onShowRafId !== null) {
      cancelAnimationFrame(onShowRafId);
      onShowRafId = null;
    }
    const idx = clamp(Number(actNumber) - 1, 0, ACTS.length - 1);
    const instant = Boolean(opts.instant);
    const forceFinale = Boolean(opts.finale);
    const hasExplicitProgress = typeof opts.progress === "number" && Number.isFinite(opts.progress);
    const fromAutoAdvance = Boolean(opts.fromAutoAdvance);
    const autoplay = Boolean(opts.autoplay);

    const prevPose = { ...mlPose };
    closeCityCard();
    currentActIdx = idx;
    act7InFinale = idx === 6 && forceFinale;
    isFreeExplore = false;
    updateExploreUi();

    const act = ACTS[currentActIdx];
    const reduced = prefersReducedMotion();

    if (hasExplicitProgress) {
      actProgress = clamp(opts.progress, 0, 1);
      if (idx === 6 && actProgress >= 0.45) act7InFinale = true;
    } else if (forceFinale && idx === 6) {
      actProgress = 1;
    } else if (instant || reduced) {
      actProgress = idx === 6 ? 0.30 : 0.92;
    } else {
      actProgress = 0;
    }

    if (autoplay && !reduced) {
      isPlaying = true;
      userPausedManually = false;
      const label = $("#carte-play-label");
      const icon = $("#carte-play-icon");
      if (label) label.textContent = "Pause";
      if (icon) icon.textContent = "⏸";
    }

    if (useMapLibre && map) {
      const targetPose = evaluateActCamera25D(currentActIdx, actProgress, performance.now());
      const distDeg = Math.hypot(targetPose.lon - prevPose.lon, targetPose.lat - prevPose.lat);
      const dZoom = Math.abs(targetPose.zoom - prevPose.zoom);
      const alreadyThere = distDeg < 0.05 && dZoom < 0.2;
      if (instant || reduced || hasExplicitProgress || alreadyThere) {
        crossActTransition = null;
        applyMapLibreCameraPose(targetPose);
      } else {
        const durMs = clamp(Math.round(1350 + distDeg * 110 + dZoom * 240), 1400, 3200);
        crossActTransition = {
          fromPose: prevPose,
          startTs: performance.now(),
          durMs: fromAutoAdvance ? durMs : Math.min(durMs, 2600),
        };
      }
    } else {
      const targetBounds = act.index === 7 && act7InFinale ? act.finaleBounds : act.bounds;
      const targetCam = computeSvgCameraForBounds(targetBounds);
      if (instant || reduced || hasExplicitProgress) {
        svgCam = { ...targetCam };
        svgCamAnim = null;
      } else {
        svgCamAnim = {
          from: { ...svgCam },
          to: { ...targetCam },
          startTs: performance.now(),
          durMs: 1200,
        };
      }
    }

    renderNarrativeFolio();
    renderAllLayers(performance.now());
    ensureLoop();
  }

  function triggerAct7Finale(animated = true) {
    if (currentActIdx !== 6) currentActIdx = 6;
    act7InFinale = true;
    actProgress = 1;
    if (useMapLibre && map) {
      const targetPose = evaluateActCamera25D(6, 1, performance.now());
      if (animated && !prefersReducedMotion()) {
        crossActTransition = { fromPose: { ...mlPose }, startTs: performance.now(), durMs: 1600 };
      } else {
        crossActTransition = null;
        applyMapLibreCameraPose(targetPose);
      }
    } else {
      const targetCam = computeSvgCameraForBounds(ACTS[6].finaleBounds);
      svgCam = { ...targetCam };
      svgCamAnim = null;
    }
    renderNarrativeFolio();
    renderAllLayers(performance.now());
    ensureLoop();
  }

  function openCityCard(placeId) {
    const pl = placesById.get(placeId);
    if (!pl) return;
    selectedCityId = placeId;
    const card = $("#carte-city-card");
    const br = BRANCH_COLORS[pl.branch] || BRANCH_COLORS.confluence;
    card.style.borderLeftColor = br.color;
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
    renderAllLayers(performance.now());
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
      crossActTransition = null;
      svgCamAnim = null;
      updateExploreUi();
    }
  }

  function zoomMap(factor, anchorX = viewW / 2, anchorY = viewH / 2) {
    enterFreeExplore();
    if (useMapLibre && map) {
      const delta = factor > 1 ? 0.85 : -0.85;
      map.easeTo({ zoom: clamp(map.getZoom() + delta, 3.2, 15.5), duration: 280 });
      return;
    }
    const nextScale = clamp(svgCam.scale * factor, 0.24, 95);
    const worldX = (anchorX - viewW / 2) / svgCam.scale + svgCam.cx;
    const worldY = (anchorY - viewH / 2) / svgCam.scale + svgCam.cy;
    svgCam.scale = nextScale;
    svgCam.cx = worldX - (anchorX - viewW / 2) / svgCam.scale;
    svgCam.cy = worldY - (anchorY - viewH / 2) / svgCam.scale;
    renderAllLayers(performance.now());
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
    const act = ACTS[currentActIdx];
    const b = act.index === 7 && act7InFinale ? act.finaleBounds : act.bounds;
    svgCam = computeSvgCameraForBounds(b);
    renderAllLayers(performance.now());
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

      const initialPose = evaluateActCamera25D(currentActIdx, actProgress, performance.now());
      mlPose = { ...initialPose };

      map = new window.maplibregl.Map({
        container: host,
        style: buildHeritageStyle(),
        center: [initialPose.lon, initialPose.lat],
        zoom: initialPose.zoom,
        pitch: initialPose.pitch,
        bearing: initialPose.bearing,
        maxPitch: 60,
        minZoom: 3.2,
        maxZoom: 15.5,
        maxTileCacheSize: 240,
        maxTileCacheZoomLevels: 8,
        scrollZoom: false,
        attributionControl: { compact: true },
        preserveDrawingBuffer: true,
        fadeDuration: 180,
      });

      map.on("load", () => {
        mapStyleReady = true;
        if (vp) {
          vp.classList.remove("is-static-poster");
          vp.classList.add("is-maplibre-ready");
        }
        syncMapScrollZoom();
        // Keep compact attribution collapsed so mobile scale bar & compass stay spacious
        const attrib = host.querySelector(".maplibregl-ctrl-attrib");
        if (attrib) attrib.classList.remove("maplibregl-compact-show");
        map.resize();
        renderAllLayers(performance.now());
        if (isVisible) ensureLoop();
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
          renderAllLayers(performance.now());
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
        if (e.originalEvent && e.originalEvent.target.closest(".carte-city-node, .carte-city-label-group, .carte-traveler-group")) return;
        if (selectedCityId) {
          closeCityCard();
          renderAllLayers(performance.now());
        }
      });

      let fatalErrors = 0;
      map.on("error", (ev) => {
        // Suppress transient tile abort errors during rapid camera glides; fall back cleanly if style itself cannot load offline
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

    // Offline SVG fallback drag/pan interactions (in MapLibre mode MapLibre handles drag/zoom/pitch natively)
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
        renderAllLayers(performance.now());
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
        renderAllLayers(performance.now());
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

    $("#carte-zoom-in").addEventListener("click", () => zoomMap(1.4));
    $("#carte-zoom-out").addEventListener("click", () => zoomMap(1 / 1.4));

    $("#carte-btn-cinema").addEventListener("click", () => setCinemaMode(!isCinemaMode));

    $("#carte-btn-folio-toggle").addEventListener("click", () => {
      isFolioHiddenInCinema = !isFolioHiddenInCinema;
      const panel = $("#panel-carte");
      if (panel) panel.classList.toggle("is-folio-hidden", isFolioHiddenInCinema);
      const lbl = $("#carte-folio-toggle-label");
      if (lbl) lbl.textContent = isFolioHiddenInCinema ? "Récit" : "Masquer";
      requestAnimationFrame(() => {
        measureViewport();
        if (useMapLibre && map) map.resize();
        renderAllLayers(performance.now());
      });
    });

    document.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement && isCinemaMode) {
        setCinemaMode(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isCinemaMode && !document.querySelector("dialog[open]")) {
        setCinemaMode(false);
      }
    });

    $("#carte-btn-explore").addEventListener("click", () => {
      if (isFreeExplore) {
        goToAct(currentActIdx + 1, { instant: false, finale: act7InFinale });
      } else {
        enterFreeExplore();
        if (useMapLibre && map) {
          if (map.getZoom() > 10.5) {
            map.easeTo({ center: [2.2, 46.5], zoom: 5.4, pitch: 38, bearing: 0, duration: 900 });
          } else {
            renderAllLayers(performance.now());
          }
        } else {
          if (svgCam.scale > 15) {
            svgCamAnim = {
              from: { ...svgCam },
              to: computeSvgCameraForBounds({ minLon: -3.2, maxLon: 6.4, minLat: 33.9, maxLat: 51.7 }),
              startTs: performance.now(),
              durMs: 850,
            };
            ensureLoop();
          } else {
            renderAllLayers(performance.now());
          }
        }
      }
    });

    $("#carte-btn-refocus").addEventListener("click", () => {
      goToAct(currentActIdx + 1, { instant: false, finale: act7InFinale });
    });

    $("#carte-city-close").addEventListener("click", () => {
      closeCityCard();
      renderAllLayers(performance.now());
    });

    $("#carte-btn-play").addEventListener("click", () => {
      isVisible = true;
      initMapLibreIfPossible();
      setPlaying(!isPlaying, { userAction: true });
    });
    $("#carte-btn-prev").addEventListener("click", () => {
      isVisible = true;
      initMapLibreIfPossible();
      setPlaying(false);
      if (currentActIdx > 0) goToAct(currentActIdx, { instant: false, autoplay: !prefersReducedMotion() });
    });
    $("#carte-btn-next").addEventListener("click", () => {
      isVisible = true;
      initMapLibreIfPossible();
      setPlaying(false);
      if (currentActIdx < ACTS.length - 1) {
        goToAct(currentActIdx + 2, { instant: false, autoplay: !prefersReducedMotion() });
      }
    });

    const slider = $("#carte-scrubber");
    slider.addEventListener("input", () => {
      isVisible = true;
      initMapLibreIfPossible();
      setPlaying(false, { userAction: true });
      goToAct(Number(slider.value), { instant: true });
    });

    for (const pill of $$("#carte-branch-filters .filter-pill")) {
      pill.addEventListener("click", () => {
        activeBranchFilter = pill.dataset.carteBranch || "all";
        for (const p of $$("#carte-branch-filters .filter-pill")) {
          p.classList.toggle("is-active", p.dataset.carteBranch === activeBranchFilter);
        }
        renderAllLayers(performance.now());
      });
    }

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => {
        if (!isVisible) return;
        measureViewport();
        if (useMapLibre && map) {
          map.resize();
          // Root-cause fix: never clobber an active cross-act glide when the folio height reflows!
          if (!isFreeExplore && !crossActTransition) {
            applyMapLibreCameraPose(evaluateActCamera25D(currentActIdx, actProgress, performance.now()));
          }
        } else if (!isFreeExplore && !svgCamAnim) {
          const act = ACTS[currentActIdx];
          const b = act.index === 7 && act7InFinale ? act.finaleBounds : act.bounds;
          svgCam = computeSvgCameraForBounds(b);
        }
        renderAllLayers(performance.now());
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

    arcsById = new Map();
    for (const a of ARCS) {
      a.coords = buildArcPolyline(a);
      arcsById.set(a.id, a);
    }

    buildSvgSkeleton();
    renderActsStrip();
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
    if (!hasAutoStartedOnce && !isPlaying && actProgress === 0) {
      actProgress = 0.92;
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
      goToAct(currentActIdx + 1, { instant: false, autoplay: true });
    } else {
      renderAllLayers(performance.now());
      if (isPlaying || crossActTransition || svgCamAnim) ensureLoop();
    }
  }

  function onLeaveViewport() {
    if (isCinemaMode || performance.now() < showGraceUntil) return;
    isVisible = false;
    if (isPlaying) {
      setPlaying(false);
    }
    stopLoop();
  }

  function onShow(initialAct, initialFinale = false, opts = {}) {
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

      const targetAct = initialAct || currentActIdx + 1;
      const hasProgress = typeof opts.progress === "number" && Number.isFinite(opts.progress);
      const explicitInspect = Boolean(opts.explicitAct || initialFinale || hasProgress || opts.instant);
      const shouldAutoPlay = !explicitInspect && !prefersReducedMotion() && !userPausedManually;
      if (shouldAutoPlay) hasAutoStartedOnce = true;

      goToAct(targetAct, {
        instant: explicitInspect || prefersReducedMotion(),
        finale: initialFinale,
        progress: hasProgress ? opts.progress : undefined,
        autoplay: shouldAutoPlay,
      });
      ensureLoop();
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
    goToAct,
    triggerAct7Finale,
    setPlaying,
    setCinemaMode,
    openCityCard,
    getState: () => ({
      engine: useMapLibre ? "maplibre-2.5d" : "svg-fallback",
      mapStyleReady,
      currentAct: currentActIdx + 1,
      actProgress,
      act7InFinale,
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
