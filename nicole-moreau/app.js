/* Fine-Press Heritage Editorial Landing Page — Nicole Moreau (80 ans)
 * 1946 -> vers 1695 · 250 ans d'histoire · 7 générations · 59 ancêtres directs établis sur actes originaux.
 * Progressive disclosure architecture: lean high-impact showcase on the One-Page,
 * full depth in native <dialog> drawers & readers.
 */

(function () {
  "use strict";

  const WORLD_W = 2680;
  const WORLD_H = 4720;
  const ROMAN_GEN = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII" };
  const ROMAN_STORY = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII", 8: "VIII", 9: "IX" };

  // Complete, natural editorial summaries (each with a conjugated verb, never repeating titles)
  const STORY_HOOKS = {
    1: "Mariés à Oran en juin 1920, Élie Serfati et Djohar Bentata traversent la Méditerranée pour s’installer dans la Nièvre, où naît ta mère Louise cinq ans plus tard.",
    2: "Ton oncle Louis Moreau, frère aîné de ton père, tombe à vingt ans dans l’Aisne le 25 mai 1917 et reste gravé dans la mémoire familiale.",
    3: "Dans les collines du Hainaut belge, les familles Hardy, Delabre et Cornil se transmettent le travail du lin sur plusieurs générations, jusqu’à ta grand-mère Hortense.",
    4: "En octobre 1810, son fils Michel doit déclarer sa disparition sous serment à la mairie d’Éragny pour obtenir le droit de se marier.",
    5: "Le 28 janvier 1805 à Éragny, le vigneron Germain Valleran marie ses deux enfants dans la même matinée, unissant sa fille Honorine à ton aïeul Louis Moreau.",
    6: "Le 27 août 1799 à midi, Jean\u2011Louis Petit et Marie\u2011Jeanne Naftel s’unissent lors d’une cérémonie civile collective imposée par le calendrier républicain.",
    7: "À une heure d’intervalle, le 11 octobre 1796, les familles Trou et Davion échangent leurs alliances lors de deux mariages célébrés en miroir.",
    8: "Devenue orpheline à Pontoise, la jeune fille est recueillie de l’autre côté de l’Oise par un couple de vignerons qui l’élève comme sa propre enfant.",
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
        { text: "FRANCE", x: 645, y: 775 },
        { text: "ALGÉRIE", x: 875, y: 1745 },
        { text: "Méditerranée", x: 905, y: 1355, kind: "sea" },
      ],
      routes: [
        { from: [-0.6331, 35.6969], to: [3.1478, 47.0128], cx: 810, cy: 1140, color: "#6e2424" },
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

  // G1..G3 framed tightly on y=72..656 (all 7 cards Sosa 1..7 + headers visible whole, zero top/bottom/right clipping!)
  // G4 starts at x=1320 so it sits cleanly off-canvas on initial desktop/tablet load until panned or clicked.
  const NODE_POS = {
    "nicole-moreau": { x: 28, y: 244, w: 304, h: 242 },
    "jean-andre-louis-moreau": { x: 420, y: 148, w: 312, h: 136 },
    "louise-serfati": { x: 420, y: 446, w: 312, h: 136 },

    "louis-desire-moreau": { x: 820, y: 74, w: 316, h: 136 },
    "hortense-delabre": { x: 820, y: 222, w: 316, h: 136 },
    "elie-serfati": { x: 820, y: 372, w: 316, h: 136 },
    "djohar-bentata": { x: 820, y: 520, w: 316, h: 136 },

    "louis-moreau-1835": { x: 1320, y: 74, w: 296, h: 146 },
    "marie-zoe-trou": { x: 1320, y: 236, w: 296, h: 146 },
    "venerand-delabre": { x: 1320, y: 406, w: 296, h: 146 },
    "adele-hardy": { x: 1320, y: 568, w: 296, h: 146 },
    "abraham-serfati": { x: 1320, y: 748, w: 296, h: 142 },
    "messaouda-consani": { x: 1320, y: 904, w: 296, h: 142 },
    "judas-bentata": { x: 1320, y: 1076, w: 296, h: 142 },
    "ricca-cohen": { x: 1320, y: 1232, w: 296, h: 142 },

    "antoine-hubert-moreau": { x: 1666, y: 74, w: 292, h: 150 },
    "marie-therese-pincebourde": { x: 1666, y: 242, w: 292, h: 154 },
    "jean-francois-trou-1797": { x: 1666, y: 422, w: 292, h: 146 },
    "marie-jeanne-petit": { x: 1666, y: 584, w: 292, h: 146 },
    "charles-francois-delabre": { x: 1666, y: 756, w: 292, h: 148 },
    "jeanne-catherine-cornil": { x: 1666, y: 920, w: 292, h: 148 },
    "marie-augustine-hardy": { x: 1666, y: 1094, w: 292, h: 152 },

    "louis-moreau-1781": { x: 2006, y: 74, w: 292, h: 152 },
    "honorine-valleran": { x: 2006, y: 244, w: 292, h: 152 },
    "michel-mellon-pincebourde": { x: 2006, y: 680, w: 292, h: 160 },
    "marie-therese-delaisse": { x: 2006, y: 950, w: 292, h: 160 },
    "jean-francois-trou-1769": { x: 2006, y: 1460, w: 292, h: 152 },
    "marie-marguerite-davion": { x: 2006, y: 1800, w: 292, h: 152 },
    "jean-louis-petit": { x: 2006, y: 2140, w: 292, h: 152 },
    "marie-jeanne-naftel": { x: 2006, y: 2480, w: 292, h: 152 },
    "nicolas-francois-delabre": { x: 2006, y: 2840, w: 292, h: 152 },
    "elisabeth-lagneau": { x: 2006, y: 3180, w: 292, h: 152 },
    "jean-baptiste-cornil": { x: 2006, y: 3520, w: 292, h: 152 },
    "jeanne-catherine-carlier": { x: 2006, y: 3860, w: 292, h: 152 },
    "nicolas-hardy": { x: 2006, y: 4120, w: 292, h: 152 },
    "eleonore-taverne": { x: 2006, y: 4300, w: 292, h: 152 },

    "christophe-moreau": { x: 2344, y: 74, w: 312, h: 142 },
    "marie-anne-crosnier": { x: 2344, y: 230, w: 312, h: 142 },
    "germain-valleran": { x: 2344, y: 392, w: 312, h: 142 },
    "marie-jeanne-leroux": { x: 2344, y: 548, w: 312, h: 142 },
    "charles-francois-mellon-pincebourde": { x: 2344, y: 714, w: 312, h: 154 },
    "genevieve-simon": { x: 2344, y: 884, w: 312, h: 142 },
    "louis-delaisse": { x: 2344, y: 1046, w: 312, h: 142 },
    "marie-louise-lastier": { x: 2344, y: 1202, w: 312, h: 142 },
    "pierre-trou": { x: 2344, y: 1384, w: 312, h: 142 },
    "genevieve-mathiere": { x: 2344, y: 1540, w: 312, h: 142 },
    "philippe-davion": { x: 2344, y: 1724, w: 312, h: 142 },
    "marie-marguerite-genevieve-maillot": { x: 2344, y: 1880, w: 312, h: 154 },
    "jean-petit": { x: 2344, y: 2064, w: 312, h: 142 },
    "marie-jeanne-allain": { x: 2344, y: 2220, w: 312, h: 142 },
    "philippe-naftel": { x: 2344, y: 2404, w: 312, h: 142 },
    "marie-marthe-robert": { x: 2344, y: 2560, w: 312, h: 142 },
    "pierre-delabre": { x: 2344, y: 2764, w: 312, h: 142 },
    "marie-francoise-donfour": { x: 2344, y: 2920, w: 312, h: 142 },
    "philippe-lagneau": { x: 2344, y: 3104, w: 312, h: 142 },
    "marie-anne-hanselin": { x: 2344, y: 3260, w: 312, h: 142 },
    "jean-baptiste-cornil-pere": { x: 2344, y: 3444, w: 312, h: 142 },
    "marie-joseph-mansart": { x: 2344, y: 3600, w: 312, h: 142 },
    "alexis-carlier": { x: 2344, y: 3784, w: 312, h: 142 },
    "marie-francoise-homnoi": { x: 2344, y: 3940, w: 312, h: 142 },
  };

  const GEN_COLUMNS = [
    { gen: 1, x: 28, w: 304, bandX: 0, bandW: 376, title: "Gén. I · Nicole", era: "1946" },
    { gen: 2, x: 420, w: 312, bandX: 376, bandW: 400, title: "Gén. II · Tes parents", era: "1913\u20131925" },
    { gen: 3, x: 820, w: 316, bandX: 776, bandW: 444, title: "Gén. III · Grands\u2011parents", era: "1862\u20131885" },
    { gen: 4, x: 1320, w: 296, bandX: 1220, bandW: 422, title: "Gén. IV · Arrière\u2011grands\u2011parents", era: "1821\u20131862" },
    { gen: 5, x: 1666, w: 292, bandX: 1642, bandW: 340, title: "Gén. V · 5ᵉ génération", era: "vers 1781\u20131811" },
    { gen: 6, x: 2006, w: 292, bandX: 1982, bandW: 340, title: "Gén. VI · Doyen vers 1725", era: "vers 1725\u20131784" },
    { gen: 7, x: 2344, w: 312, bandX: 2322, bandW: 358, title: "Gén. VII · Fin XVIIᵉ et XVIIIᵉ", era: "vers 1695\u20131760" },
  ];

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
  let activeBranch = "all";
  let treeQuery = "";
  let explorerGen = 1; // 1..7 or 0 for all
  let explorerBranch = "all";
  let explorerQuery = "";
  let registreQuery = "";
  let registreCertFilter = "all";
  let activeStoryIndex = 0;
  let currentCarouselIndex = 0;
  let isTreeFullscreen = false;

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
      .replace(/\bv\.\s*(\d{4})/g, "vers\u00a0$1")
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

  function appendSafeArchiveText(container, text) {
    if (!text) return;
    // Defensive shift-left guard: convert any raw URL or standalone ARK token into a short clickable link
    const tokenRe = /(https?:\/\/[^\s)]+|ark:\/[0-9]+\/[^\s).,;]+)/gi;
    let lastIdx = 0;
    let m;
    while ((m = tokenRe.exec(text)) !== null) {
      if (m.index > lastIdx) {
        container.appendChild(document.createTextNode(text.slice(lastIdx, m.index)));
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
      container.appendChild(document.createTextNode(text.slice(lastIdx)));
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
      bigPlay.hidden = playing;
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
    $("#story-dialog-accent").style.background = b ? b.color : "var(--brass)";
    $("#story-dialog-meta").textContent = `Chronique\u00a0${ROMAN_STORY[s.number] || s.number}/IX · ${compactEra}`;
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
    if (locator) {
      host.appendChild(locator);
    }

    const bodyText = cleanDisplayText(s.body);
    for (const para of bodyText.split(/\n+/).filter(Boolean)) {
      host.appendChild(el("p", { class: "story-reader-prose" }, para));
    }

    if (s.archive_ref) {
      const archDiv = el("div", { class: "story-reader-archive" });
      archDiv.appendChild(document.createTextNode("Source d’archive\u202f: "));
      appendSafeArchiveText(archDiv, s.archive_ref);
      host.appendChild(archDiv);
    }

    const actions = el("div", { class: "story-reader-actions" });
    if (vis && vis.scan_src && vis.scan_src !== readerImgSrc) {
      const scanBtn = el("button", { type: "button", class: "btn-outline btn-sm" }, vis.scan_label || "Voir le fac\u2011similé original");
      scanBtn.addEventListener("click", () =>
        openSingleLightbox({
          kicker: `Fac\u2011similé original · ${compactEra}`,
          title: vis.scan_label || cleanDisplayText(s.title),
          src: vis.scan_src,
          caption: s.archive_ref,
        })
      );
      actions.appendChild(scanBtn);
    }
    for (const pid of s.person_ids || []) {
      const p = personsById.get(pid);
      if (!p) continue;
      const chip = el(
        "button",
        { type: "button", class: "person-chip" },
        p.relation_short ? `${p.short_name} (${cleanDisplayText(p.relation_short)})` : p.short_name
      );
      chip.addEventListener("click", () => openPersonDialog(pid));
      actions.appendChild(chip);
    }
    host.appendChild(actions);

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

  // ==================== DESKTOP INTERACTIVE TREE CANVAS ====================

  function syncCanvasCardVisibility() {
    const stage = $("#tree-stage");
    if (!stage || stage.clientWidth === 0) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight || 550;
    for (const card of $$(".tree-card")) {
      const box = NODE_POS[card.dataset.personId];
      if (!box) continue;
      const sx1 = tx + box.x * scale;
      const sy1 = ty + box.y * scale;
      const sx2 = sx1 + box.w * scale;
      const sy2 = sy1 + box.h * scale;
      const isOutside = sx2 <= 4 || sx1 >= sw - 4 || sy2 <= 4 || sy1 >= sh - 4;
      card.style.visibility = isOutside ? "hidden" : "visible";
      card.tabIndex = isOutside ? -1 : 0;
    }
  }

  function applyTransform() {
    const world = $("#tree-world");
    if (!world) return;
    world.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    const readout = $("#zoom-readout");
    if (readout) readout.textContent = `${Math.round(scale * 100)} %`;
    syncCanvasCardVisibility();
  }

  function fitToStage() {
    const stage = $("#tree-stage");
    if (!stage || stage.clientWidth === 0) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight || 550;
    const pad = 20;
    scale = Math.max(0.24, Math.min(1.0, Math.min((sw - pad * 2) / WORLD_W, (sh - pad * 2) / WORLD_H)));
    tx = Math.round((sw - WORLD_W * scale) / 2);
    ty = Math.round((sh - WORLD_H * scale) / 2);
    applyTransform();
  }

  function focusOnNode(personId, targetScale) {
    const box = NODE_POS[personId];
    const stage = $("#tree-stage");
    if (!box || !stage || stage.clientWidth === 0) return;
    scale = targetScale || 0.96;
    tx = Math.round(stage.clientWidth / 2 - (box.x + box.w / 2) * scale);
    ty = Math.round((stage.clientHeight || 550) / 2 - (box.y + box.h / 2) * scale);
    applyTransform();
  }

  function focusOnNicole() {
    const stage = $("#tree-stage");
    if (!stage || stage.clientWidth === 0) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight || 560;
    const nic = NODE_POS["nicole-moreau"];
    // Tablet portrait (740..899px): frame G1 + G2 tightly (zero empty wasteland & zero right-edge G3 slivers)
    // Desktop / Tablet landscape (>= 900px): frame G1 + G2 + G3 (all 7 Sosa 1..7 cards + column headers, zero cut-off!)
    const compactTablet = sw < 920;
    const targetRight = compactTablet ? 734 : 1136;
    const spanX = targetRight - nic.x;
    const minY = compactTablet ? 16 : 16;
    const maxY = compactTablet ? 592 : 668;
    const spanY = maxY - minY;
    const fitScaleX = (sw - 40) / spanX;
    const fitScaleY = (sh - 24) / spanY;
    scale = Math.max(0.66, Math.min(compactTablet ? 0.96 : 0.91, Math.min(fitScaleX, fitScaleY)));
    tx = Math.round((sw - spanX * scale) / 2 - nic.x * scale);
    ty = Math.round((sh - spanY * scale) / 2 - minY * scale);
    applyTransform();
    for (const btn of $$(".depth-stop")) {
      btn.classList.toggle("is-active", Number(btn.dataset.gen) === 1);
    }
  }

  function focusOnGeneration(genLevel) {
    for (const btn of $$(".depth-stop")) {
      btn.classList.toggle("is-active", Number(btn.dataset.gen) === genLevel);
    }
    if (genLevel === 1) {
      focusOnNicole();
      return;
    }
    const col = GEN_COLUMNS.find((c) => c.gen === genLevel);
    const stage = $("#tree-stage");
    if (!col || !stage || stage.clientWidth === 0) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight || 550;
    scale = sw < 960 ? 0.82 : 0.92;
    const members = DATA.persons.filter((p) => p.generation === genLevel && NODE_POS[p.id]);
    const minY = members.length ? Math.min(...members.map((p) => NODE_POS[p.id].y)) : 80;
    const maxY = members.length ? Math.max(...members.map((p) => NODE_POS[p.id].y + NODE_POS[p.id].h)) : WORLD_H / 2;
    const targetY = members.length > 6 ? minY + 230 : (minY + maxY) / 2;
    tx = Math.round(sw / 2 - (col.x + col.w / 2) * scale);
    ty = Math.round(sh / 2 - targetY * scale);
    applyTransform();
  }

  function zoomAroundCenter(factor) {
    const stage = $("#tree-stage");
    if (!stage || stage.clientWidth === 0) return;
    const cx = stage.clientWidth / 2;
    const cy = (stage.clientHeight || 550) / 2;
    const next = Math.max(0.26, Math.min(1.45, scale * factor));
    const ratio = next / scale;
    tx = cx - (cx - tx) * ratio;
    ty = cy - (cy - ty) * ratio;
    scale = next;
    applyTransform();
  }

  function renderTreeCanvas() {
    const world = $("#tree-world");
    if (!world) return;
    world.style.width = `${WORLD_W}px`;
    world.style.height = `${WORLD_H}px`;

    const bandsHost = $("#tree-depth-bands");
    bandsHost.innerHTML = "";
    for (const col of GEN_COLUMNS) {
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
    for (const col of GEN_COLUMNS) {
      const hdr = el("div", {
        class: "gen-col-header",
        style: `left:${col.x}px;width:${col.w}px;`,
      });
      hdr.appendChild(el("span", { class: "gen-col-title" }, col.title));
      hdr.appendChild(el("span", { class: "gen-col-era" }, col.era));
      headersHost.appendChild(hdr);
    }

    const svg = $("#tree-links");
    svg.setAttribute("width", String(WORLD_W));
    svg.setAttribute("height", String(WORLD_H));
    svg.setAttribute("viewBox", `0 0 ${WORLD_W} ${WORLD_H}`);
    svg.innerHTML = "";

    const ns = "http://www.w3.org/2000/svg";
    const addPath = (d, branchId, width = 2.4) => {
      const b = branchesById.get(branchId);
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", d);
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", b ? b.color : "#5c5145");
      p.setAttribute("stroke-width", String(width));
      p.setAttribute("stroke-linecap", "round");
      p.setAttribute("stroke-linejoin", "round");
      p.setAttribute("opacity", "0.86");
      p.setAttribute("data-branch", branchId);
      svg.appendChild(p);
    };

    const addDot = (x, y, branchId) => {
      const b = branchesById.get(branchId);
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", String(x));
      c.setAttribute("cy", String(y));
      c.setAttribute("r", "4");
      c.setAttribute("fill", b ? b.color : "#5c5145");
      c.setAttribute("opacity", "0.9");
      c.setAttribute("data-branch", branchId);
      svg.appendChild(c);
    };

    const cy = (id) => NODE_POS[id].y + NODE_POS[id].h / 2;
    const right = (id) => NODE_POS[id].x + NODE_POS[id].w;
    const left = (id) => NODE_POS[id].x;

    const elbow = (childId, parentIds, spineX, branchId, yOff = 0) => {
      const x0 = right(childId);
      const y0 = cy(childId) + yOff;
      const ys = parentIds.map(cy);
      addPath(`M ${x0} ${y0} H ${spineX}`, branchId);
      addPath(`M ${spineX} ${Math.min(y0, ...ys)} V ${Math.max(y0, ...ys)}`, branchId);
      addDot(spineX, y0, branchId);
      for (const pid of parentIds) addPath(`M ${spineX} ${cy(pid)} H ${left(pid)}`, branchId);
    };

    const nic = NODE_POS["nicole-moreau"];
    const nx = nic.x + nic.w;
    addPath(`M ${nx} ${cy("nicole-moreau") - 22} H 376 V ${cy("jean-andre-louis-moreau")} H ${left("jean-andre-louis-moreau")}`, "val-doise-aisne", 2.4);
    addPath(`M ${nx} ${cy("nicole-moreau") + 22} H 376 V ${cy("louise-serfati")} H ${left("louise-serfati")}`, "oran-tlemcen", 2.4);

    addPath(`M ${right("jean-andre-louis-moreau")} ${cy("jean-andre-louis-moreau")} H 776 V ${cy("louis-desire-moreau")} H ${left("louis-desire-moreau")}`, "val-doise-aisne", 2.2);
    addPath(`M 776 ${cy("jean-andre-louis-moreau")} V ${cy("hortense-delabre")} H ${left("hortense-delabre")}`, "belgique-hainaut", 2.2);
    addDot(776, cy("jean-andre-louis-moreau"), "val-doise-aisne");
    elbow("louise-serfati", ["elie-serfati", "djohar-bentata"], 776, "oran-tlemcen");

    elbow("louis-desire-moreau", ["louis-moreau-1835", "marie-zoe-trou"], 1228, "val-doise-aisne");
    elbow("hortense-delabre", ["venerand-delabre", "adele-hardy"], 1244, "belgique-hainaut");
    elbow("elie-serfati", ["abraham-serfati", "messaouda-consani"], 1260, "oran-tlemcen");
    elbow("djohar-bentata", ["judas-bentata", "ricca-cohen"], 1276, "oran-tlemcen");

    elbow("louis-moreau-1835", ["antoine-hubert-moreau", "marie-therese-pincebourde"], 1646, "val-doise-aisne");
    elbow("marie-zoe-trou", ["jean-francois-trou-1797", "marie-jeanne-petit"], 1640, "val-doise-aisne", 20);
    elbow("venerand-delabre", ["charles-francois-delabre", "jeanne-catherine-cornil"], 1634, "belgique-hainaut");
    elbow("adele-hardy", ["marie-augustine-hardy"], 1628, "belgique-hainaut");

    elbow("antoine-hubert-moreau", ["louis-moreau-1781", "honorine-valleran"], 1988, "val-doise-aisne");
    elbow("marie-therese-pincebourde", ["michel-mellon-pincebourde", "marie-therese-delaisse"], 1982, "val-doise-aisne", 20);
    elbow("jean-francois-trou-1797", ["jean-francois-trou-1769", "marie-marguerite-davion"], 1976, "val-doise-aisne");
    elbow("marie-jeanne-petit", ["jean-louis-petit", "marie-jeanne-naftel"], 1970, "val-doise-aisne");
    elbow("charles-francois-delabre", ["nicolas-francois-delabre", "elisabeth-lagneau"], 1964, "belgique-hainaut");
    elbow("jeanne-catherine-cornil", ["jean-baptiste-cornil", "jeanne-catherine-carlier"], 1958, "belgique-hainaut");
    elbow("marie-augustine-hardy", ["nicolas-hardy", "eleonore-taverne"], 1952, "belgique-hainaut");

    elbow("louis-moreau-1781", ["christophe-moreau", "marie-anne-crosnier"], 2320, "val-doise-aisne");
    elbow("honorine-valleran", ["germain-valleran", "marie-jeanne-leroux"], 2320, "val-doise-aisne");
    elbow("michel-mellon-pincebourde", ["charles-francois-mellon-pincebourde", "genevieve-simon"], 2320, "val-doise-aisne");
    elbow("marie-therese-delaisse", ["louis-delaisse", "marie-louise-lastier"], 2320, "val-doise-aisne");
    elbow("jean-francois-trou-1769", ["pierre-trou", "genevieve-mathiere"], 2320, "val-doise-aisne");
    elbow("marie-marguerite-davion", ["philippe-davion", "marie-marguerite-genevieve-maillot"], 2320, "val-doise-aisne");
    elbow("jean-louis-petit", ["jean-petit", "marie-jeanne-allain"], 2320, "val-doise-aisne");
    elbow("marie-jeanne-naftel", ["philippe-naftel", "marie-marthe-robert"], 2320, "val-doise-aisne");
    elbow("nicolas-francois-delabre", ["pierre-delabre", "marie-francoise-donfour"], 2320, "belgique-hainaut");
    elbow("elisabeth-lagneau", ["philippe-lagneau", "marie-anne-hanselin"], 2320, "belgique-hainaut");
    elbow("jean-baptiste-cornil", ["jean-baptiste-cornil-pere", "marie-joseph-mansart"], 2320, "belgique-hainaut");
    elbow("jeanne-catherine-carlier", ["alexis-carlier", "marie-francoise-homnoi"], 2320, "belgique-hainaut");

    const nodesHost = $("#tree-nodes");
    nodesHost.innerHTML = "";
    for (const p of DATA.persons) {
      const box = NODE_POS[p.id];
      if (!box) continue;
      const b = branchesById.get(p.branch);
      const isHero = p.id === "nicole-moreau";

      const btn = el("button", {
        type: "button",
        class: `tree-card${isHero ? " is-hero" : ""}`,
        "data-person-id": p.id,
        "data-branch": p.branch,
        style: `left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px;--card-accent:${b.color};--card-border:${b.border};`,
      });

      btn.appendChild(el("span", { class: "tree-card-top", "aria-hidden": "true" }));
      const body = el("span", { class: "tree-card-body" });

      if (isHero) {
        const ring = el("span", { class: "hero-portrait-ring" });
        ring.appendChild(buildNicolePortraitPicture({ lazy: true, className: "hero-portrait-img" }));
        body.appendChild(ring);
        body.appendChild(el("span", { class: "hero-sosa-line" }, "Sosa\u00a01 · Point de départ"));
        body.appendChild(el("span", { class: "tree-card-name is-nicole-name" }, p.full_name));
        body.appendChild(el("span", { class: "tree-card-dates" }, "31\u00a0décembre\u00a01946 · Villers\u2011Cotterêts"));
        body.appendChild(el("span", { class: "tree-card-occ" }, "Ouvrir le dossier →"));
      } else {
        const folio = el("span", { class: "tree-card-folio" });
        folio.appendChild(el("span", { class: "kinship-label" }, p.relation_short || p.relation_to_nicole));
        folio.appendChild(el("span", { class: "sosa-badge" }, `Sosa ${p.sosa}`));
        body.appendChild(folio);
        body.appendChild(el("span", { class: "tree-card-name" }, p.full_name));
        const birthClean = p.birth_date ? cleanDisplayText(p.birth_date) : "";
        const deathClean = p.death_date ? cleanDisplayText(p.death_date) : "";
        let unifiedDate = cleanDisplayText(p.dates_compact);
        if (birthClean) {
          unifiedDate = deathClean ? `${birthClean} – ${deathClean}` : birthClean;
        }
        body.appendChild(el("span", { class: "tree-card-dates" }, unifiedDate));
        body.appendChild(el("span", { class: "tree-card-place" }, cleanDisplayText(p.place_compact)));
        const occ = p.occupation_short || p.occupation;
        if (occ) body.appendChild(el("span", { class: "tree-card-occ" }, occ.length > 34 ? occ.slice(0, 33) + "…" : occ));
      }

      btn.appendChild(body);
      btn.addEventListener("click", () => openPersonDialog(p.id));
      nodesHost.appendChild(btn);
    }
  }

  function applyTreeFilters(focusFirstMatch = false) {
    const qNorm = normalize(treeQuery.trim());
    let matchCount = 0;
    let firstMatchId = null;

    for (const pill of $$("#tree-desktop-shell .filter-pill")) {
      pill.classList.toggle("is-active", pill.dataset.branch === activeBranch);
    }

    for (const card of $$(".tree-card")) {
      const pid = card.dataset.personId;
      const p = personsById.get(pid);
      const branchOk = activeBranch === "all" || card.dataset.branch === activeBranch || card.dataset.branch === "confluence";
      const searchOk = !qNorm || (p && matchesQuery(p, qNorm));
      const keep = branchOk && searchOk;
      card.classList.toggle("is-dimmed", !keep);
      card.classList.toggle("is-match", Boolean(qNorm && keep));
      if (qNorm && keep) {
        matchCount += 1;
        if (!firstMatchId) firstMatchId = pid;
      }
    }

    for (const node of $$("#tree-links path, #tree-links circle")) {
      const br = node.getAttribute("data-branch");
      const keep = (activeBranch === "all" || br === activeBranch) && !qNorm;
      node.setAttribute("opacity", keep ? "0.86" : "0.14");
    }

    const status = $("#tree-search-status");
    if (status) {
      if (qNorm) {
        status.textContent = matchCount === 0 ? "0 résultat" : `${matchCount} trouvé${matchCount > 1 ? "s" : ""}`;
        status.hidden = false;
      } else {
        status.hidden = true;
      }
    }

    if (focusFirstMatch && firstMatchId) {
      focusOnNode(firstMatchId, 0.98);
    }
  }

  function setTreeFullscreen(enable) {
    isTreeFullscreen = Boolean(enable);
    const shell = $("#tree-desktop-shell");
    const exitBtn = $("#btn-tree-exit-fs");
    const fsLabel = $("#tree-fs-label");
    if (shell) shell.classList.toggle("is-fullscreen", isTreeFullscreen);
    if (exitBtn) exitBtn.hidden = !isTreeFullscreen;
    if (fsLabel) fsLabel.textContent = isTreeFullscreen ? "Quitter" : "Plein écran";
    requestAnimationFrame(() => focusOnNicole());
  }

  // ==================== FULL-SCREEN ANCESTOR EXPLORER MODAL (G1 -> G7 TABS) ====================

  function renderExplorerTabs() {
    const host = $("#explorer-gen-tabs");
    if (!host) return;
    host.innerHTML = "";
    const tabs = [
      { gen: 0, label: "Tous (59 + toi)" },
      ...DATA.meta.generations.map((g) => {
        const cnt = DATA.persons.filter((p) => p.generation === g.level).length;
        return { gen: g.level, label: `G${g.level} (${cnt})` };
      }),
    ];
    for (const t of tabs) {
      const btn = el(
        "button",
        {
          type: "button",
          role: "tab",
          class: "gen-tab-btn",
          "aria-selected": String(explorerGen === t.gen),
          "data-exp-gen": String(t.gen),
        },
        t.label
      );
      btn.addEventListener("click", () => {
        explorerGen = t.gen;
        renderExplorerTabs();
        renderExplorerList();
      });
      host.appendChild(btn);
    }
  }

  function renderExplorerList() {
    const host = $("#explorer-list-host");
    if (!host) return;
    host.innerHTML = "";

    for (const pill of $$("#explorer-branch-bar .filter-pill")) {
      pill.classList.toggle("is-active", pill.dataset.expBranch === explorerBranch);
    }

    const qNorm = normalize(explorerQuery.trim());
    // When searching, search across all generations so nothing is hidden!
    const targetGens = qNorm || explorerGen === 0 ? DATA.meta.generations : DATA.meta.generations.filter((g) => g.level === explorerGen);

    let rendered = 0;
    for (const g of targetGens) {
      const members = DATA.persons.filter((p) => {
        if (p.generation !== g.level) return false;
        const brOk = explorerBranch === "all" || p.branch === explorerBranch || p.branch === "confluence";
        return brOk && matchesQuery(p, qNorm);
      });
      if (!members.length) continue;
      rendered += members.length;

      const banner = el("div", { class: "explorer-gen-banner" });
      const titleWrap = el("div", { class: "explorer-gen-title-wrap" });
      titleWrap.appendChild(el("span", { class: "explorer-gen-kicker" }, cleanDisplayText(g.label)));
      titleWrap.appendChild(el("h2", {}, cleanDisplayText(g.role)));
      banner.appendChild(titleWrap);
      banner.appendChild(el("span", { class: "explorer-gen-era" }, cleanDisplayText(g.period).replace(/\s*[–—-]\s*/g, "\u2013")));
      host.appendChild(banner);

      const grid = el("div", { class: "explorer-cards-grid" });
      for (const p of members) {
        const b = branchesById.get(p.branch);
        const card = el("button", {
          type: "button",
          class: "explorer-card",
          "data-person-id": p.id,
          style: `--card-accent:${b.color};`,
        });

        const head = el("span", { class: "explorer-card-head" });
        head.appendChild(el("span", { class: "explorer-card-kin" }, cleanDisplayText(p.relation_short || p.relation_to_nicole)));
        head.appendChild(el("span", { class: "sosa-badge" }, `Sosa ${p.sosa}`));

        if (p.id === "nicole-moreau") {
          const row = el("span", { class: "explorer-card-nicole-row" });
          const picWrap = el("span", { class: "explorer-nicole-pic" });
          picWrap.appendChild(buildNicolePortraitPicture({ lazy: true }));
          const col = el("span", { style: "display:flex;flex-direction:column;gap:0.15rem;flex:1;min-width:0;" });
          col.appendChild(head);
          col.appendChild(el("span", { class: "explorer-card-name" }, p.full_name));
          col.appendChild(el("span", { class: "explorer-card-dates" }, cleanDisplayText(p.dates_compact)));
          row.appendChild(picWrap);
          row.appendChild(col);
          card.appendChild(row);
        } else {
          card.appendChild(head);
          card.appendChild(el("span", { class: "explorer-card-name" }, p.full_name));
          card.appendChild(el("span", { class: "explorer-card-dates" }, cleanDisplayText(p.dates_compact)));
        }

        card.appendChild(el("span", { class: "explorer-card-place" }, cleanDisplayText(p.place_compact)));
        card.addEventListener("click", () => openPersonDialog(p.id));
        grid.appendChild(card);
      }
      host.appendChild(grid);
    }

    if (rendered === 0) {
      host.appendChild(el("div", { class: "empty-state" }, "Aucun ancêtre ne correspond à ce filtre."));
    }
    host.scrollTop = 0;
  }

  function openExplorerModal({ branch = "all", gen = 1 } = {}) {
    explorerBranch = branch;
    explorerGen = branch !== "all" ? 0 : gen;
    explorerQuery = "";
    const inp = $("#explorer-search");
    if (inp) inp.value = "";
    renderExplorerTabs();
    renderExplorerList();
    const dlg = $("#explorer-dialog");
    if (dlg && !dlg.open) dlg.showModal();
  }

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
      if (registreCertFilter === "verified" && p.certainty < 99) return false;
      if (registreCertFilter === "agatha" && p.branch !== "belgique-hainaut") return false;
      return matchesQuery(p, qNorm);
    });

    for (const p of rows) {
      const b = branchesById.get(p.branch);
      const tr = el("tr");

      const kinTd = el("td");
      kinTd.appendChild(el("div", {}, p.relation_short || p.relation_to_nicole));
      kinTd.appendChild(el("div", { class: "registre-sosa-sub" }, p.sosa ? `Sosa ${p.sosa}` : "Collatéral"));
      tr.appendChild(kinTd);

      const nameTd = el("td");
      const nameBtn = el("button", { type: "button", class: "registre-name-btn" }, p.full_name);
      nameBtn.addEventListener("click", () => openPersonDialog(p.id));
      nameTd.appendChild(nameBtn);
      tr.appendChild(nameTd);

      tr.appendChild(el("td", {}, `G${p.generation}`));

      const datesTd = el("td");
      datesTd.appendChild(el("div", {}, cleanDisplayText(p.dates_compact)));
      datesTd.appendChild(el("div", { class: "registre-place" }, p.place_compact));
      tr.appendChild(datesTd);

      const branchTd = el("td");
      const brSpan = el("span", { class: "registre-branch" });
      brSpan.appendChild(el("span", { class: "swatch", style: `background:${b.color};`, "aria-hidden": "true" }));
      brSpan.appendChild(el("span", {}, b.short_label.replace(" / ", " & ")));
      branchTd.appendChild(brSpan);
      tr.appendChild(branchTd);

      const cotesTd = el("td", { class: "registre-cotes" });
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
    metaHost.appendChild(el("span", { style: `color:${b.color};` }, p.relation_to_nicole || p.relation_short || ""));
    if (p.years_before_nicole && p.generation > 1) {
      metaHost.appendChild(el("span", { "aria-hidden": "true" }, "·"));
      metaHost.appendChild(el("span", {}, cleanDisplayText(p.years_before_nicole)));
    }
    metaHost.appendChild(el("span", { "aria-hidden": "true" }, "·"));
    metaHost.appendChild(el("span", { class: "dialog-sosa-pill" }, p.sosa ? `Sosa ${p.sosa}` : "Collatéral"));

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

    const banner = el("div", { class: "cert-banner" });
    const stamp = el("span", { class: "cert-banner-stamp" });
    stamp.appendChild(el("span", { class: "cert-banner-seal", "aria-hidden": "true" }, "◆"));
    stamp.appendChild(document.createTextNode("Acte original consulté"));
    banner.appendChild(stamp);
    banner.appendChild(el("span", { class: "cert-banner-side" }, cleanDisplayText(p.lineage_side || b.short_label)));
    body.appendChild(banner);

    const dl = el("dl", { class: "facts-grid" });
    const factEntries = [];
    const addFact = (label, value, full = false) => {
      if (!value) return;
      factEntries.push({ label, value: cleanDisplayText(value), full });
    };

    const birthMain = [p.birth_date, p.birth_place].filter(Boolean).join(" — ");
    const birthText =
      p.birth_detail && !p.birth_detail.includes(p.birth_date || "___")
        ? `${p.birth_date ? p.birth_date + " · " : ""}${p.birth_detail}`
        : p.birth_detail || birthMain;
    addFact("Naissance", birthText);

    if (p.death_date || p.death_place) {
      const deathMain = [p.death_date, p.death_place].filter(Boolean).join(" — ");
      const deathText =
        p.death_detail && !p.death_detail.includes(p.death_date || "___")
          ? `${p.death_date ? p.death_date + " · " : ""}${p.death_detail}`
          : p.death_detail || deathMain;
      addFact("Décès", deathText);
    }
    if (p.occupation) addFact("Métier", p.occupation);
    // Privacy care on public site: omit Nicole's current living address while keeping 1946 birth record
    if (p.residence && p.id !== "nicole-moreau") addFact("Domicile", p.residence);
    // If only a single fact exists (e.g., Nicole's birth record), span full width cleanly (zero empty half-column!)
    if (factEntries.length === 1) factEntries[0].full = true;
    for (const fe of factEntries) {
      const box = el("div", { class: `fact-item${fe.full ? " is-full" : ""}` });
      box.appendChild(el("dt", {}, fe.label));
      box.appendChild(el("dd", {}, fe.value));
      dl.appendChild(box);
    }
    if (p.marriages && p.marriages.length && p.id !== "nicole-moreau") {
      const box = el("div", { class: "fact-item is-full" });
      box.appendChild(el("dt", {}, p.marriages.length > 1 ? "Unions" : "Union"));
      const dd = el("dd");
      if (p.marriages.length === 1) {
        dd.textContent = cleanDisplayText(p.marriages[0]);
      } else {
        const ul = el("ul");
        for (const m of p.marriages) ul.appendChild(el("li", {}, cleanDisplayText(m)));
        dd.appendChild(ul);
      }
      box.appendChild(dd);
      dl.appendChild(box);
    }
    body.appendChild(dl);

    if (p.notes) {
      const sec = el("section", { class: "fiche-section" });
      sec.appendChild(el("h2", {}, "Notice biographique"));
      sec.appendChild(el("p", { class: "fiche-notes" }, cleanDisplayText(p.notes)));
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
      appendSafeArchiveText(refSpan, a.reference || "");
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
        appendSafeArchiveText(pEl, cleanDisplayText(para));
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
      requestAnimationFrame(() => focusOnNicole());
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
    let startX = 0;
    let startY = 0;
    let origTx = 0;
    let origTy = 0;

    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origTx = tx;
      origTy = ty;
      stage.classList.add("is-dragging");
      stage.setPointerCapture(e.pointerId);
    });

    stage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      tx = origTx + (e.clientX - startX);
      ty = origTy + (e.clientY - startY);
      applyTransform();
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove("is-dragging");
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

    $("#btn-zoom-in")?.addEventListener("click", () => zoomAroundCenter(1.2));
    $("#btn-zoom-out")?.addEventListener("click", () => zoomAroundCenter(1 / 1.2));
    $("#btn-zoom-fit")?.addEventListener("click", fitToStage);
    $("#btn-zoom-nicole")?.addEventListener("click", focusOnNicole);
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
    renderTreeCanvas();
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
      openExplorerModal();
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

    // Desktop Tree controls
    for (const stop of $$(".depth-stop")) {
      stop.addEventListener("click", () => focusOnGeneration(Number(stop.dataset.gen)));
    }
    for (const pill of $$("#tree-desktop-shell .filter-pill")) {
      pill.addEventListener("click", () => {
        activeBranch = pill.dataset.branch;
        applyTreeFilters(false);
      });
    }
    $("#tree-search")?.addEventListener("input", (e) => {
      treeQuery = e.target.value;
      applyTreeFilters(false);
    });
    $("#tree-search")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyTreeFilters(true);
      }
    });
    $("#btn-tree-fullscreen")?.addEventListener("click", () => setTreeFullscreen(!isTreeFullscreen));
    $("#btn-tree-exit-fs")?.addEventListener("click", () => setTreeFullscreen(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isTreeFullscreen && !document.querySelector("dialog[open]")) {
        setTreeFullscreen(false);
      }
    });

    // Mobile Showcase & Explorer modal
    $("#btn-showcase-nicole")?.addEventListener("click", () => openPersonDialog("nicole-moreau"));
    $("#btn-open-explorer")?.addEventListener("click", () => openExplorerModal({ branch: "all", gen: 1 }));
    for (const lp of $$(".land-pill[data-open-branch]")) {
      lp.addEventListener("click", () => openExplorerModal({ branch: lp.dataset.openBranch, gen: 1 }));
    }
    $("#explorer-search")?.addEventListener("input", (e) => {
      explorerQuery = e.target.value;
      renderExplorerList();
    });
    for (const pill of $$("#explorer-branch-bar .filter-pill")) {
      pill.addEventListener("click", () => {
        explorerBranch = pill.dataset.expBranch;
        renderExplorerList();
      });
    }

    // Registre triggers & filters
    $("#btn-open-registre")?.addEventListener("click", openRegistreModal);
    $("#btn-open-registre-mobile")?.addEventListener("click", openRegistreModal);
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

    requestAnimationFrame(() => focusOnNicole());
    window.addEventListener("resize", () => {
      if (window.innerWidth >= 740) focusOnNicole();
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
      openExplorerModal,
      openRegistreModal,
      openPersonDialog,
      openLightbox,
      scrollToSection,
    };
  }

  document.addEventListener("DOMContentLoaded", () => {
    init().catch((err) => {
      console.error("Erreur d’initialisation :", err);
    });
  });
})();
