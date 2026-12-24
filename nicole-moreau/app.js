/* Fine-Press Heritage Genealogy Edition — Nicole Moreau (80 ans)
 * 1946 -> vers 1695 · 250 ans d'histoire · 7 générations · 59 ancêtres directs établis sur actes originaux.
 * Single source of truth: data/arbre-nicole.json (mirrored into window.ARBRE_NICOLE_DATA for file://).
 */

(function () {
  "use strict";

  // Spacious zero-clipping, zero-overlap, zero-crossing desktop canvas coordinates
  // Nicole + Jean + Louise span y=496..1114 (618px) so all three fit 100% unclipped at 100% initial zoom!
  const WORLD_W = 2540;
  const WORLD_H = 4720;
  const ROMAN_GEN = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII" };
  const ROMAN_STORY = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII", 8: "VIII", 9: "IX" };

  const NODE_POS = {
    "nicole-moreau": { x: 28, y: 656, w: 300, h: 298 },
    "jean-andre-louis-moreau": { x: 382, y: 496, w: 304, h: 198 },
    "louise-serfati": { x: 382, y: 916, w: 304, h: 198 },

    "louis-desire-moreau": { x: 740, y: 162, w: 304, h: 204 },
    "hortense-delabre": { x: 740, y: 590, w: 304, h: 204 },
    "elie-serfati": { x: 740, y: 1016, w: 304, h: 190 },
    "djohar-bentata": { x: 740, y: 1378, w: 304, h: 190 },

    "louis-moreau-1835": { x: 1098, y: 86, w: 304, h: 188 },
    "marie-zoe-trou": { x: 1098, y: 288, w: 304, h: 188 },
    "venerand-delabre": { x: 1098, y: 500, w: 304, h: 194 },
    "adele-hardy": { x: 1098, y: 710, w: 304, h: 194 },
    "abraham-serfati": { x: 1098, y: 942, w: 304, h: 168 },
    "messaouda-consani": { x: 1098, y: 1122, w: 304, h: 168 },
    "judas-bentata": { x: 1098, y: 1306, w: 304, h: 168 },
    "ricca-cohen": { x: 1098, y: 1486, w: 304, h: 168 },

    "antoine-hubert-moreau": { x: 1456, y: 86, w: 304, h: 188 },
    "marie-therese-pincebourde": { x: 1456, y: 288, w: 304, h: 196 },
    "jean-francois-trou-1797": { x: 1456, y: 500, w: 304, h: 174 },
    "marie-jeanne-petit": { x: 1456, y: 686, w: 304, h: 174 },
    "charles-francois-delabre": { x: 1456, y: 878, w: 304, h: 178 },
    "jeanne-catherine-cornil": { x: 1456, y: 1068, w: 304, h: 178 },
    "marie-augustine-hardy": { x: 1456, y: 1264, w: 304, h: 194 },

    "louis-moreau-1781": { x: 1814, y: 86, w: 306, h: 188 },
    "honorine-valleran": { x: 1814, y: 288, w: 306, h: 188 },
    "michel-mellon-pincebourde": { x: 1814, y: 740, w: 306, h: 200 },
    "marie-therese-delaisse": { x: 1814, y: 1030, w: 306, h: 200 },
    "jean-francois-trou-1769": { x: 1814, y: 1560, w: 306, h: 188 },
    "marie-marguerite-davion": { x: 1814, y: 1910, w: 306, h: 188 },
    "jean-louis-petit": { x: 1814, y: 2262, w: 306, h: 188 },
    "marie-jeanne-naftel": { x: 1814, y: 2608, w: 306, h: 188 },
    "nicolas-francois-delabre": { x: 1814, y: 2972, w: 306, h: 188 },
    "elisabeth-lagneau": { x: 1814, y: 3320, w: 306, h: 188 },
    "jean-baptiste-cornil": { x: 1814, y: 3668, w: 306, h: 188 },
    "jeanne-catherine-carlier": { x: 1814, y: 4016, w: 306, h: 188 },
    "nicolas-hardy": { x: 1814, y: 4280, w: 306, h: 188 },
    "eleonore-taverne": { x: 1814, y: 4482, w: 306, h: 188 },

    "christophe-moreau": { x: 2174, y: 86, w: 330, h: 162 },
    "marie-anne-crosnier": { x: 2174, y: 256, w: 330, h: 162 },
    "germain-valleran": { x: 2174, y: 428, w: 330, h: 162 },
    "marie-jeanne-leroux": { x: 2174, y: 598, w: 330, h: 162 },
    "charles-francois-mellon-pincebourde": { x: 2174, y: 774, w: 330, h: 180 },
    "genevieve-simon": { x: 2174, y: 964, w: 330, h: 162 },
    "louis-delaisse": { x: 2174, y: 1138, w: 330, h: 162 },
    "marie-louise-lastier": { x: 2174, y: 1308, w: 330, h: 162 },
    "pierre-trou": { x: 2174, y: 1490, w: 330, h: 162 },
    "genevieve-mathiere": { x: 2174, y: 1660, w: 330, h: 162 },
    "philippe-davion": { x: 2174, y: 1836, w: 330, h: 162 },
    "marie-marguerite-genevieve-maillot": { x: 2174, y: 2006, w: 330, h: 174 },
    "jean-petit": { x: 2174, y: 2192, w: 330, h: 162 },
    "marie-jeanne-allain": { x: 2174, y: 2362, w: 330, h: 162 },
    "philippe-naftel": { x: 2174, y: 2538, w: 330, h: 162 },
    "marie-marthe-robert": { x: 2174, y: 2708, w: 330, h: 162 },
    "pierre-delabre": { x: 2174, y: 2900, w: 330, h: 162 },
    "marie-francoise-donfour": { x: 2174, y: 3070, w: 330, h: 162 },
    "philippe-lagneau": { x: 2174, y: 3248, w: 330, h: 162 },
    "marie-anne-hanselin": { x: 2174, y: 3418, w: 330, h: 162 },
    "jean-baptiste-cornil-pere": { x: 2174, y: 3596, w: 330, h: 162 },
    "marie-joseph-mansart": { x: 2174, y: 3766, w: 330, h: 162 },
    "alexis-carlier": { x: 2174, y: 3944, w: 330, h: 162 },
    "marie-francoise-homnoi": { x: 2174, y: 4114, w: 330, h: 162 },
  };

  const GEN_COLUMNS = [
    { gen: 1, x: 28, w: 300, bandX: 0, bandW: 354, title: "Gén. I · Toi (1946)", era: "Villers-Cotterêts" },
    { gen: 2, x: 382, w: 304, bandX: 354, bandW: 358, title: "Gén. II · Tes parents", era: "1913 – 1925" },
    { gen: 3, x: 740, w: 304, bandX: 712, bandW: 358, title: "Gén. III · Grands-parents", era: "1862 – 1885" },
    { gen: 4, x: 1098, w: 304, bandX: 1070, bandW: 358, title: "Gén. IV · Arrière-grands-parents", era: "1821 – 1862" },
    { gen: 5, x: 1456, w: 304, bandX: 1428, bandW: 358, title: "Gén. V · 5ᵉ génération", era: "vers 1781 – 1811" },
    { gen: 6, x: 1814, w: 306, bandX: 1786, bandW: 360, title: "Gén. VI · Doyen vers 1725", era: "vers 1725 – 1784" },
    { gen: 7, x: 2174, w: 330, bandX: 2146, bandW: 394, title: "Gén. VII · Fin XVIIᵉ et XVIIIᵉ", era: "vers 1695 – 1760" },
  ];

  const POSTER_SHEETS = [
    { id: "page-01", page: 1, code: "Page de garde", title: "Page de titre et plan d'assemblage", src: "previews/pdf-pages/page-01.png", desc: "Dédicace des 80 ans, plan miniature A1–C4, légende des quatre terres et guide en 3 étapes." },
    { id: "page-02", page: 2, code: "Planche A1", title: "Planche A1 — Titre et Jean Moreau", src: "previews/pdf-pages/page-02.png", desc: "Cartouche patrimonial NM et ton père Jean André Louis Moreau." },
    { id: "page-03", page: 3, code: "Planche A2", title: "Planche A2 — Moreau et Trou", src: "previews/pdf-pages/page-03.png", desc: "Ton grand-père Louis Désiré Moreau et tes arrière-grands-parents Louis Moreau et Marie Zoé Trou." },
    { id: "page-04", page: 4, code: "Planche A3", title: "Planche A3 — Éragny, Cergy et Pontoise (Gén. V et VI)", src: "previews/pdf-pages/page-04.png", desc: "Antoine Hubert Moreau, Marie Thérèse Pincebourde, Louis Moreau, Honorine Valleran, Michel Mellon Pincebourde et Marie Thérèse Delaisse." },
    { id: "page-05", page: 5, code: "Planche A4", title: "Planche A4 — Ancêtres d'Éragny, Cergy et Pontoise (1789)", src: "previews/pdf-pages/page-05.png", desc: "Les 8 ancêtres Moreau, Valleran (Cahier 1789), Pincebourde et Delaisse (maître tailleur, Cahier 1789)." },
    { id: "page-06", page: 6, code: "Planche B1", title: "Planche B1 — Nicole Moreau (1946)", src: "previews/pdf-pages/page-06.png", desc: "Feuillet central de Nicole Moreau (Villers-Cotterêts) et départs des deux lignées." },
    { id: "page-07", page: 7, code: "Planche B2", title: "Planche B2 — Lignée belge d'Ellezelles", src: "previews/pdf-pages/page-07.png", desc: "Ta grand-mère Hortense Delabre et tes arrière-grands-parents belges Vénérand Delabre et Adèle Hardy." },
    { id: "page-08", page: 8, code: "Planche B3", title: "Planche B3 — Trou, Petit, Davion et Naftel (Gén. V et VI)", src: "previews/pdf-pages/page-08.png", desc: "Jean François Trou et Marie Jeanne Petit (1830) et la 6ᵉ génération Trou–Davion / Petit–Naftel." },
    { id: "page-09", page: 9, code: "Planche B4", title: "Planche B4 — Neuville, Vincourt et Glatigny (Gén. VII)", src: "previews/pdf-pages/page-09.png", desc: "Tes huit ancêtres de 7ᵉ génération du Val-d'Oise (Trou, Davion, Petit et Philippe Naftel vers 1732)." },
    { id: "page-10", page: 10, code: "Planche C1", title: "Planche C1 — Louise Serfati et Légende", src: "previews/pdf-pages/page-10.png", desc: "Ta mère Louise Serfati (et son frère Léon) et légende des quatre terres." },
    { id: "page-11", page: 11, code: "Planche C2", title: "Planche C2 — Oran et Tlemcen", src: "previews/pdf-pages/page-11.png", desc: "Tes grands-parents Élie Serfati (rectifieur) et Djohar Bentata, et tes arrière-grands-parents d'Oran et Tlemcen." },
    { id: "page-12", page: 12, code: "Planche C3", title: "Planche C3 — Hainaut belge (Doyen vers 1725)", src: "previews/pdf-pages/page-12.png", desc: "Charles François Delabre, Jeanne Catherine Cornil, Marie Augustine Hardy, le doyen Jean-Baptiste Cornil (vers 1725–1815, 90 ans), Nicolas François Delabre et Élisabeth Lagneau." },
    { id: "page-13", page: 13, code: "Planche C4", title: "Planche C4 — Hainaut belge (vers 1695) et Chroniques", src: "previews/pdf-pages/page-13.png", desc: "Les 8 ancêtres belges jusque vers 1695 (Delabre–Donfour, Lagneau–Hanselin, Cornil–Mansart, Carlier–Homnoi) et le mémento des neuf chroniques." },
  ];

  const LIGHTBOX_ITEMS = [
    {
      id: "master",
      kicker: "Vue d'ensemble · 104 × 52 cm",
      title: "Poster complet assemblé (A1 à C4)",
      src: "previews/poster-assemble-complet.png",
      caption: "Rendu physique des 12 planches A4 découpées et assemblées bord à bord sans aucune boîte coupée.",
    },
    ...POSTER_SHEETS.map((s) => ({
      id: s.id,
      kicker: `Page ${s.page} / 13 · ${s.code}`,
      title: s.title,
      src: s.src,
      caption: s.desc,
    })),
  ];

  let DATA = null;
  let allRegisterPeople = [];
  let personsById = new Map();
  let branchesById = new Map();
  let storiesById = new Map();
  let childrenByParent = new Map();

  let activeSection = "film";
  let carteInitialized = false;
  let carteInitPromise = null;
  let activeBranch = "all";
  let treeQuery = "";
  let registreQuery = "";
  let registreCertFilter = "all";
  let activeMode = window.innerWidth <= 900 ? "list" : "canvas";
  let scale = 1.0;
  let tx = 20;
  let ty = 20;
  let lightboxIndex = 0;
  let lightboxMode = "poster";
  let singleLightboxItem = null;

  const VUE_TO_SECTION = {
    film: "film",
    carte: "carte",
    histoires: "histoires",
    arbre: "arbre",
    registre: "registre",
    poster: "imprimer",
    imprimer: "imprimer",
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function normalize(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function cleanDisplayText(str) {
    if (!str) return "";
    return str
      .replace(/jusqu['’]en\s+(?:~|v\.\s*)(\d{4})/gi, "jusque vers $1")
      .replace(/~(\d{4})/g, "vers $1")
      .replace(/\bv\.\s*(\d{4})/g, "vers $1")
      .replace(/\b80e\b/g, "80ᵉ")
      .replace(/\b7e\b/g, "7ᵉ")
      .replace(/\b6e\b/g, "6ᵉ")
      .replace(/\b5e\b/g, "5ᵉ")
      .replace(/\b(XVII|XVIII|XIX|XX)e\b/g, "$1ᵉ")
      .replace(/quartier du Village Nègre/g, "quartier dit « Village nègre »")
      .replace(/trois histoires familiales/gi, "quatre terres familiales")
      .replace(/'/g, "’");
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

  function matchesTreeQuery(p, qNorm) {
    if (!qNorm) return true;
    return personSearchHaystack(p).includes(qNorm);
  }

  async function loadData() {
    if (window.ARBRE_NICOLE_DATA) {
      return window.ARBRE_NICOLE_DATA;
    }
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

  function syncCanvasCardVisibility() {
    const stage = $("#tree-stage");
    if (!stage || activeMode !== "canvas") return;
    const sw = stage.clientWidth || 1200;
    const sh = stage.clientHeight || 640;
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
    world.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    $("#zoom-readout").textContent = `${Math.round(scale * 100)} %`;
    syncCanvasCardVisibility();
  }

  function fitToStage() {
    const stage = $("#tree-stage");
    const sw = stage.clientWidth || 1200;
    const sh = stage.clientHeight || 640;
    const pad = 24;
    const sx = (sw - pad * 2) / WORLD_W;
    const sy = (sh - pad * 2) / WORLD_H;
    scale = Math.max(0.26, Math.min(1.0, Math.min(sx, sy)));
    tx = Math.round((sw - WORLD_W * scale) / 2);
    ty = Math.round((sh - WORLD_H * scale) / 2);
    applyTransform();
  }

  function focusOnNode(personId, targetScale) {
    const box = NODE_POS[personId];
    if (!box) return;
    const stage = $("#tree-stage");
    const sw = stage.clientWidth || 1200;
    const sh = stage.clientHeight || 640;
    scale = targetScale || 1.0;
    tx = Math.round(sw / 2 - (box.x + box.w / 2) * scale);
    ty = Math.round(sh / 2 - (box.y + box.h / 2) * scale);
    applyTransform();
  }

  function focusOnNicole() {
    const stage = $("#tree-stage");
    const sw = stage.clientWidth || 1200;
    const sh = stage.clientHeight || 640;
    // Frame Nicole + BOTH parents cleanly without cutting a right-edge column in half
    const jean = NODE_POS["jean-andre-louis-moreau"];
    const louise = NODE_POS["louise-serfati"];
    const nic = NODE_POS["nicole-moreau"];
    const familyTop = jean.y;
    const familyBottom = louise.y + louise.h;
    const familySpan = familyBottom - familyTop; // 618px
    const fitScaleY = (sh - 34) / familySpan;
    // Fit exact whole columns horizontally: Col 1-3 on ~1280/1440px, Col 1-2 on ~800px tablet portrait
    let maxColRight = 1044; // Col 3 right edge (Grands-parents)
    if (sw < 920) {
      maxColRight = 686; // Col 2 right edge (Parents)
    } else if (sw >= 1340) {
      maxColRight = 1402; // Col 4 right edge (Arrière-grands-parents)
    }
    const fitScaleX = (sw - 48) / (maxColRight - nic.x);
    scale = Math.max(0.84, Math.min(1.0, Math.min(fitScaleY, fitScaleX)));
    if (Math.round(scale * 100) === 95) {
      scale = 0.94;
    }
    const midY = (familyTop + familyBottom) / 2;
    tx = Math.round(24 - nic.x * scale);
    ty = Math.round(sh / 2 - midY * scale);
    applyTransform();
    for (const btn of $$(".depth-stop")) {
      btn.classList.toggle("is-active", Number(btn.dataset.gen) === 1);
    }
  }

  function focusOnGeneration(genLevel) {
    for (const btn of $$(".depth-stop")) {
      btn.classList.toggle("is-active", Number(btn.dataset.gen) === genLevel);
    }
    if (activeMode === "list") {
      const target = document.getElementById(`gen-section-${genLevel}`);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const col = GEN_COLUMNS.find((c) => c.gen === genLevel);
    if (!col) return;
    const stage = $("#tree-stage");
    const sw = stage.clientWidth || 1200;
    const sh = stage.clientHeight || 640;
    if (genLevel === 1) {
      focusOnNicole();
      return;
    }
    scale = sw < 960 ? 0.85 : 0.96;
    const members = DATA.persons.filter((p) => p.generation === genLevel && NODE_POS[p.id]);
    const minY = members.length ? Math.min(...members.map((p) => NODE_POS[p.id].y)) : 80;
    const maxY = members.length ? Math.max(...members.map((p) => NODE_POS[p.id].y + NODE_POS[p.id].h)) : WORLD_H / 2;
    const targetY = members.length > 6 ? minY + 240 : (minY + maxY) / 2;
    tx = Math.round(sw / 2 - (col.x + col.w / 2) * scale);
    ty = Math.round(sh / 2 - targetY * scale);
    applyTransform();
  }

  function zoomAroundCenter(factor) {
    const stage = $("#tree-stage");
    const cx = (stage.clientWidth || 1000) / 2;
    const cy = (stage.clientHeight || 600) / 2;
    const next = Math.max(0.28, Math.min(1.5, scale * factor));
    const ratio = next / scale;
    tx = cx - (cx - tx) * ratio;
    ty = cy - (cy - ty) * ratio;
    scale = next;
    applyTransform();
  }

  function renderTreeCanvas() {
    const world = $("#tree-world");
    world.style.width = `${WORLD_W}px`;
    world.style.height = `${WORLD_H}px`;

    // Uniform warm paper with delicate vertical rules (eliminates beige band cut-off artifacts)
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
      const yMin = Math.min(y0, ...ys);
      const yMax = Math.max(y0, ...ys);
      addPath(`M ${x0} ${y0} H ${spineX}`, branchId);
      addPath(`M ${spineX} ${yMin} V ${yMax}`, branchId);
      addDot(spineX, y0, branchId);
      for (const pid of parentIds) {
        addPath(`M ${spineX} ${cy(pid)} H ${left(pid)}`, branchId);
      }
    };

    // Nicole -> parents
    const nic = NODE_POS["nicole-moreau"];
    const nx = nic.x + nic.w;
    addPath(`M ${nx} ${cy("nicole-moreau") - 28} H 354 V ${cy("jean-andre-louis-moreau")} H ${left("jean-andre-louis-moreau")}`, "val-doise-aisne", 2.6);
    addPath(`M ${nx} ${cy("nicole-moreau") + 28} H 354 V ${cy("louise-serfati")} H ${left("louise-serfati")}`, "oran-tlemcen", 2.6);

    // G2 -> G3
    addPath(`M ${right("jean-andre-louis-moreau")} ${cy("jean-andre-louis-moreau")} H 712 V ${cy("louis-desire-moreau")} H ${left("louis-desire-moreau")}`, "val-doise-aisne", 2.4);
    addPath(`M 712 ${cy("jean-andre-louis-moreau")} V ${cy("hortense-delabre")} H ${left("hortense-delabre")}`, "belgique-hainaut", 2.4);
    addDot(712, cy("jean-andre-louis-moreau"), "val-doise-aisne");
    elbow("louise-serfati", ["elie-serfati", "djohar-bentata"], 712, "oran-tlemcen");

    // G3 -> G4
    elbow("louis-desire-moreau", ["louis-moreau-1835", "marie-zoe-trou"], 1070, "val-doise-aisne");
    elbow("hortense-delabre", ["venerand-delabre", "adele-hardy"], 1070, "belgique-hainaut");
    elbow("elie-serfati", ["abraham-serfati", "messaouda-consani"], 1070, "oran-tlemcen");
    elbow("djohar-bentata", ["judas-bentata", "ricca-cohen"], 1070, "oran-tlemcen");

    // G4 -> G5 (nested staircase spines -> strictly zero crossings)
    elbow("louis-moreau-1835", ["antoine-hubert-moreau", "marie-therese-pincebourde"], 1438, "val-doise-aisne");
    elbow("marie-zoe-trou", ["jean-francois-trou-1797", "marie-jeanne-petit"], 1430, "val-doise-aisne", 26);
    elbow("venerand-delabre", ["charles-francois-delabre", "jeanne-catherine-cornil"], 1422, "belgique-hainaut");
    elbow("adele-hardy", ["marie-augustine-hardy"], 1414, "belgique-hainaut");

    // G5 -> G6 (7 nested staircase spines -> strictly zero crossings)
    elbow("antoine-hubert-moreau", ["louis-moreau-1781", "honorine-valleran"], 1798, "val-doise-aisne");
    elbow("marie-therese-pincebourde", ["michel-mellon-pincebourde", "marie-therese-delaisse"], 1792, "val-doise-aisne", 26);
    elbow("jean-francois-trou-1797", ["jean-francois-trou-1769", "marie-marguerite-davion"], 1786, "val-doise-aisne");
    elbow("marie-jeanne-petit", ["jean-louis-petit", "marie-jeanne-naftel"], 1780, "val-doise-aisne");
    elbow("charles-francois-delabre", ["nicolas-francois-delabre", "elisabeth-lagneau"], 1774, "belgique-hainaut");
    elbow("jeanne-catherine-cornil", ["jean-baptiste-cornil", "jeanne-catherine-carlier"], 1768, "belgique-hainaut");
    elbow("marie-augustine-hardy", ["nicolas-hardy", "eleonore-taverne"], 1762, "belgique-hainaut");

    // G6 -> G7 (12 strictly disjoint vertical ranges on spine 2146 -> zero crossings)
    elbow("louis-moreau-1781", ["christophe-moreau", "marie-anne-crosnier"], 2146, "val-doise-aisne");
    elbow("honorine-valleran", ["germain-valleran", "marie-jeanne-leroux"], 2146, "val-doise-aisne");
    elbow("michel-mellon-pincebourde", ["charles-francois-mellon-pincebourde", "genevieve-simon"], 2146, "val-doise-aisne");
    elbow("marie-therese-delaisse", ["louis-delaisse", "marie-louise-lastier"], 2146, "val-doise-aisne");
    elbow("jean-francois-trou-1769", ["pierre-trou", "genevieve-mathiere"], 2146, "val-doise-aisne");
    elbow("marie-marguerite-davion", ["philippe-davion", "marie-marguerite-genevieve-maillot"], 2146, "val-doise-aisne");
    elbow("jean-louis-petit", ["jean-petit", "marie-jeanne-allain"], 2146, "val-doise-aisne");
    elbow("marie-jeanne-naftel", ["philippe-naftel", "marie-marthe-robert"], 2146, "val-doise-aisne");
    elbow("nicolas-francois-delabre", ["pierre-delabre", "marie-francoise-donfour"], 2146, "belgique-hainaut");
    elbow("elisabeth-lagneau", ["philippe-lagneau", "marie-anne-hanselin"], 2146, "belgique-hainaut");
    elbow("jean-baptiste-cornil", ["jean-baptiste-cornil-pere", "marie-joseph-mansart"], 2146, "belgique-hainaut");
    elbow("jeanne-catherine-carlier", ["alexis-carlier", "marie-francoise-homnoi"], 2146, "belgique-hainaut");

    // Ancestor folio cards — Large, high-contrast typography for an 80-year-old reader
    const nodesHost = $("#tree-nodes");
    nodesHost.innerHTML = "";
    for (const p of DATA.persons) {
      const box = NODE_POS[p.id];
      if (!box) continue;
      const b = branchesById.get(p.branch);
      const isHero = p.id === "nicole-moreau";
      const isShort = box.h <= 174;

      const btn = el("button", {
        type: "button",
        class: `tree-card${isHero ? " is-hero" : ""}${isShort ? " is-short" : ""}`,
        "data-person-id": p.id,
        "data-branch": p.branch,
        style: `left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px;--card-accent:${b.color};--card-border:${b.border};--card-tint:${b.tint};`,
      });

      btn.appendChild(el("span", { class: "tree-card-top", "aria-hidden": "true" }));
      const body = el("span", { class: "tree-card-body" });

      if (isHero) {
        body.appendChild(el("span", { class: "hero-monogram-chip" }, "NM · 80\u00a0ANS"));
        body.appendChild(el("span", { class: "hero-sosa-line" }, "Toi · Point de départ · Sosa 1"));
        body.appendChild(el("span", { class: "tree-card-name" }, p.full_name));
        body.appendChild(el("span", { class: "hero-divider", "aria-hidden": "true" }, "◆"));
        body.appendChild(el("span", { class: "tree-card-dates" }, "Née le 31 décembre 1946"));
        body.appendChild(el("span", { class: "tree-card-place" }, "Villers-Cotterêts (Aisne, 02)"));
        body.appendChild(el("span", { class: "tree-card-occ" }, "Ouvrir l'acte de naissance →"));
      } else {
        const folio = el("span", { class: "tree-card-folio" });
        folio.appendChild(el("span", { class: "kinship-label" }, p.relation_short || p.relation_to_nicole));
        folio.appendChild(el("span", { class: "sosa-badge" }, `Sosa ${p.sosa}`));
        body.appendChild(folio);

        body.appendChild(el("span", { class: "tree-card-name" }, p.full_name));
        body.appendChild(el("span", { class: "tree-card-dates" }, cleanDisplayText(p.dates_compact)));
        body.appendChild(el("span", { class: "tree-card-place" }, p.place_compact));
        const occ = p.occupation_short || p.occupation;
        if (occ) {
          body.appendChild(el("span", { class: "tree-card-occ" }, occ.length > 34 ? occ.slice(0, 33) + "…" : occ));
        }
      }

      btn.appendChild(body);
      btn.addEventListener("click", () => openPersonDialog(p.id));
      nodesHost.appendChild(btn);
    }
  }

  function renderGenerationList() {
    const host = $("#gen-list-view");
    host.innerHTML = "";
    const qNorm = normalize(treeQuery.trim());
    let totalRendered = 0;

    for (const g of DATA.meta.generations) {
      const members = DATA.persons.filter((p) => {
        if (p.generation !== g.level) return false;
        const branchOk = activeBranch === "all" || p.branch === activeBranch || p.branch === "confluence";
        return branchOk && matchesTreeQuery(p, qNorm);
      });
      if (members.length === 0) continue;
      totalRendered += members.length;

      const sec = el("section", {
        class: "gen-section",
        id: `gen-section-${g.level}`,
        "data-depth": String(g.level),
      });
      const head = el("div", { class: "gen-section-head" });
      const titleCol = el("div", { class: "gen-section-title-col" });
      titleCol.appendChild(el("h2", {}, `${g.label} — ${cleanDisplayText(g.role)}`));
      if (g.century) {
        titleCol.appendChild(el("span", { class: "gen-section-century" }, cleanDisplayText(`${g.century} · ${g.historical_era || ""}`)));
      }
      head.appendChild(titleCol);

      const metaRight = el("div", { class: "gen-section-meta" });
      metaRight.appendChild(el("span", { class: "gen-section-period" }, cleanDisplayText(g.period)));
      head.appendChild(metaRight);
      sec.appendChild(head);

      const grid = el("div", { class: "gen-cards-grid" });
      for (const p of members) {
        const b = branchesById.get(p.branch);
        const card = el("button", {
          type: "button",
          class: `list-card${p.id === "nicole-moreau" ? " is-nicole" : ""}`,
          "data-person-id": p.id,
          style: `--card-accent:${b.color};--card-border:${b.border};`,
        });

        const top = el("span", { class: "list-card-head" });
        top.appendChild(el("span", { class: "list-card-kinship" }, cleanDisplayText(p.relation_to_nicole || p.relation_short)));
        top.appendChild(el("span", { class: "sosa-badge" }, `Sosa ${p.sosa}`));
        card.appendChild(top);

        card.appendChild(el("span", { class: "list-card-name" }, p.full_name));

        const datesRow = el("span", { class: "list-card-dates-row" });
        datesRow.appendChild(el("span", { class: "list-card-dates" }, cleanDisplayText(p.dates_compact)));
        card.appendChild(datesRow);

        card.appendChild(el("span", { class: "list-card-place" }, p.place_compact));
        if (p.occupation_short || p.occupation) {
          card.appendChild(el("span", { class: "list-card-occ" }, p.occupation_short || p.occupation));
        }
        card.appendChild(el("span", { class: "list-card-cta" }, "Lire la fiche et voir l'acte →"));
        card.addEventListener("click", () => openPersonDialog(p.id));
        grid.appendChild(card);
      }

      sec.appendChild(grid);
      host.appendChild(sec);
    }

    if (totalRendered === 0) {
      host.appendChild(
        el("div", { class: "empty-state" }, "Aucun ancêtre ne correspond à ce filtre ou à cette recherche.")
      );
    }
  }

  function applyTreeFilters(focusFirstMatch = false) {
    const qNorm = normalize(treeQuery.trim());
    let matchCount = 0;
    let firstMatchId = null;

    for (const pill of $$("#panel-arbre .filter-pill")) {
      pill.classList.toggle("is-active", pill.dataset.branch === activeBranch);
    }

    for (const card of $$(".tree-card")) {
      const pid = card.dataset.personId;
      const p = personsById.get(pid);
      const branchOk = activeBranch === "all" || card.dataset.branch === activeBranch || card.dataset.branch === "confluence";
      const searchOk = !qNorm || (p && matchesTreeQuery(p, qNorm));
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
    if (qNorm) {
      status.textContent = matchCount === 0 ? "0 résultat" : `${matchCount} trouvé${matchCount > 1 ? "s" : ""}`;
      status.hidden = false;
    } else {
      status.hidden = true;
    }

    if (focusFirstMatch && firstMatchId && activeMode === "canvas") {
      focusOnNode(firstMatchId, 1.0);
    }

    renderGenerationList();
  }

  function renderStories() {
    const grid = $("#stories-grid");
    grid.innerHTML = "";
    DATA.stories.forEach((s, idx) => {
      const b = branchesById.get(s.branch);
      const isFeatured = idx === 0;
      const vis = s.visual || null;
      const card = el("article", {
        class: `story-card${isFeatured ? " is-featured" : ""}${vis && vis.kind === "archive" ? " is-archive-plate" : ""}`,
        style: `--story-accent:${b.color};`,
        id: `story-${s.id}`,
      });

      if (vis && vis.src) {
        const figure = el("figure", { class: "story-figure" });
        const imgBtn = el("button", {
          type: "button",
          class: "story-img-btn",
          "aria-label": `Agrandir : ${s.title}`,
        });
        imgBtn.appendChild(
          el("img", {
            src: vis.src,
            alt: vis.alt || s.title,
            loading: "eager",
          })
        );
        imgBtn.appendChild(
          el(
            "span",
            { class: "story-img-zoom-hint" },
            vis.kind === "archive" ? "Fac-similé d'archive · Agrandir" : "Illustration · Reconstitution"
          )
        );
        imgBtn.addEventListener("click", () =>
          openSingleLightbox({
            kicker: `Chronique ${ROMAN_STORY[s.number] || s.number} · ${cleanDisplayText(s.era)}`,
            title: s.title,
            src: vis.src,
            caption: vis.caption || s.archive_ref,
          })
        );
        figure.appendChild(imgBtn);
        if (vis.caption) {
          figure.appendChild(el("figcaption", { class: "story-figcaption" }, cleanDisplayText(vis.caption)));
        }
        card.appendChild(figure);
      }

      const content = el("div", { class: "story-content" });

      const head = el("div", { class: "story-head" });
      head.appendChild(
        el("span", { class: "story-roman" }, `Chronique ${ROMAN_STORY[s.number] || s.number} · ${s.lineage_side || b.short_label}`)
      );
      head.appendChild(el("span", { class: "story-era" }, cleanDisplayText(s.era)));
      content.appendChild(head);

      content.appendChild(el("h3", { class: "story-title" }, cleanDisplayText(s.title)));
      content.appendChild(el("p", { class: "story-body" }, cleanDisplayText(s.body)));

      const footer = el("div", { class: "story-footer" });
      footer.appendChild(el("div", { class: "story-archive" }, `Archive : ${s.archive_ref}`));

      const actionsRow = el("div", { class: "story-people" });
      if (vis && vis.scan_src && vis.scan_src !== vis.src) {
        const scanBtn = el("button", { type: "button", class: "story-scan-link" }, vis.scan_label || "Voir le fac-similé original");
        scanBtn.addEventListener("click", () =>
          openSingleLightbox({
            kicker: `Fac-similé d'archive original · ${cleanDisplayText(s.era)}`,
            title: vis.scan_label || s.title,
            src: vis.scan_src,
            caption: s.archive_ref,
          })
        );
        actionsRow.appendChild(scanBtn);
      }
      for (const pid of s.person_ids.slice(0, 5)) {
        const p = personsById.get(pid);
        if (!p) continue;
        const label = p.relation_short ? `${p.short_name} (${cleanDisplayText(p.relation_short)})` : p.short_name;
        const chip = el("button", { type: "button", class: "person-chip" }, label);
        chip.addEventListener("click", () => openPersonDialog(pid));
        actionsRow.appendChild(chip);
      }
      footer.appendChild(actionsRow);
      content.appendChild(footer);
      card.appendChild(content);

      grid.appendChild(card);
    });
  }

  function renderFilmView() {
    const film = DATA.film;
    if (!film) return;
    const grid = $("#film-chapters-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const specs = $("#film-specs");
    const renderSpecs = (durSec) => {
      if (!specs) return;
      let durLabel = film.duration_label;
      if (typeof durSec === "number" && Number.isFinite(durSec) && durSec > 0) {
        const mins = Math.floor(durSec / 60);
        const secs = Math.floor(durSec % 60);
        durLabel = `${mins}\u00a0min\u00a0${String(secs).padStart(2, "0")}`;
      }
      specs.innerHTML = "";
      specs.appendChild(el("span", {}, `Durée : ${durLabel}`));
      specs.appendChild(el("span", { class: "fleuron", "aria-hidden": "true" }, "·"));
      specs.appendChild(el("span", {}, "Full HD 1080p"));
      specs.appendChild(el("span", { class: "fleuron", "aria-hidden": "true" }, "·"));
      specs.appendChild(el("span", {}, "Musique originale"));
    };
    renderSpecs(null);

    const video = $("#film-player");
    if (video) {
      video.addEventListener("loadedmetadata", () => renderSpecs(video.duration));
      if (video.readyState >= 1) renderSpecs(video.duration);
    }
    const bigPlay = $("#btn-film-big-play");
    const activeLabel = $("#film-active-chapter");

    const syncPlayOverlay = () => {
      if (!bigPlay || !video) return;
      bigPlay.hidden = !video.paused && !video.ended;
    };

    if (bigPlay && video) {
      bigPlay.addEventListener("click", () => {
        const p = video.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      });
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
      if (activeLabel) {
        activeLabel.textContent = `${current.time_label} · ${cleanDisplayText(current.title)} (${cleanDisplayText(current.era)})`;
      }
      for (const btn of $$(".chapter-card")) {
        const isCur = btn.dataset.chapterId === current.id;
        btn.classList.toggle("is-playing", isCur);
        btn.setAttribute("aria-current", isCur ? "true" : "false");
      }
    };

    for (const ch of film.chapters) {
      const b = branchesById.get(ch.branch);
      const card = el("button", {
        type: "button",
        class: "chapter-card",
        "data-chapter-id": ch.id,
        "data-time": String(ch.time_sec),
        style: `--chapter-accent:${b ? b.color : "var(--brass)"};`,
      });

      if (ch.scene_thumb) {
        const thumb = el("span", { class: "chapter-thumb" });
        thumb.appendChild(
          el("img", {
            src: ch.scene_thumb,
            alt: `Aperçu — ${ch.title} (${cleanDisplayText(ch.era)})`,
            loading: "lazy",
          })
        );
        thumb.appendChild(el("span", { class: "chapter-time-pill" }, ch.time_label));
        card.appendChild(thumb);
      }

      const body = el("span", { class: "chapter-card-body" });
      const head = el("span", { class: "chapter-card-meta" });
      head.appendChild(el("span", { class: "chapter-roman" }, ch.num === "00" ? "Ouverture" : `Étape ${ch.num}`));
      head.appendChild(el("span", { class: "chapter-era" }, cleanDisplayText(ch.era)));
      body.appendChild(head);
      body.appendChild(el("span", { class: "chapter-title" }, cleanDisplayText(ch.title)));
      card.appendChild(body);

      card.addEventListener("click", () => {
        if (!video) return;
        const seekAndPlay = () => {
          video.currentTime = ch.time_sec;
          updateActiveChapter(ch.time_sec);
          const p = video.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        };
        if (video.readyState >= 1) {
          seekAndPlay();
        } else {
          video.addEventListener("loadedmetadata", seekAndPlay, { once: true });
          video.load();
        }
        video.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });

      grid.appendChild(card);
    }

    if (video) {
      video.addEventListener("timeupdate", () => updateActiveChapter(video.currentTime));
      video.addEventListener("seeked", () => updateActiveChapter(video.currentTime));
    }
    updateActiveChapter(0);
  }

  function renderPosterGallery() {
    const grid = $("#sheets-grid");
    grid.innerHTML = "";

    POSTER_SHEETS.forEach((sheet, idx) => {
      const card = el("button", {
        type: "button",
        class: "sheet-card",
        "data-sheet-id": sheet.id,
        "aria-label": `Inspecter ${sheet.code} — ${sheet.title}`,
      });

      const thumb = el("span", { class: "sheet-thumb" });
      thumb.appendChild(
        el("img", {
          src: sheet.src,
          alt: `${sheet.code} : ${sheet.title}`,
          loading: idx < 4 ? "eager" : "lazy",
        })
      );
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

  function renderRegistreKpis() {
    const direct = DATA.persons;
    const verifiedAncestors = direct.filter((p) => p.sosa > 1 && p.certainty >= 99).length;
    const collateralCount = (DATA.collateral_persons || []).length;

    const kpis = [
      { value: "250\u00a0ans", label: "De 1946 jusque vers 1695", sub: "Doyen daté vers 1725 (Jean-Baptiste Cornil) · 7 générations" },
      { value: String(verifiedAncestors), label: "Ancêtres directs", sub: "Tous établis sur actes d'état civil et paroissiaux" },
      { value: "4 terres", label: "Quatre berceaux familiaux", sub: "Val-d'Oise et Aisne, Hainaut belge, Oran et Nièvre" },
      {
        value: String(collateralCount),
        label: collateralCount > 1 ? "Oncles attestés" : "Oncle attesté",
        sub: (DATA.collateral_persons || []).map((c) => `${c.short_name} (${c.dates_compact})`).join(" · "),
      },
    ];

    const host = $("#registre-kpis");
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
    tbody.innerHTML = "";
    const qNorm = normalize(registreQuery.trim());

    const rows = allRegisterPeople.filter((p) => {
      if (registreCertFilter === "verified" && p.certainty < 99) return false;
      if (registreCertFilter === "agatha" && p.branch !== "belgique-hainaut") return false;
      return matchesTreeQuery(p, qNorm);
    });

    for (const p of rows) {
      const b = branchesById.get(p.branch);
      const tr = el("tr");

      const kinTd = el("td", { class: "col-lien" });
      kinTd.appendChild(el("div", { class: "registre-kinship" }, p.relation_short || p.relation_to_nicole));
      kinTd.appendChild(el("div", { class: "registre-sosa-sub" }, p.sosa ? `Sosa ${p.sosa}` : "Collatéral"));
      tr.appendChild(kinTd);

      const nameTd = el("td");
      const nameBtn = el("button", { type: "button", class: "registre-name-btn" }, p.full_name);
      nameBtn.addEventListener("click", () => openPersonDialog(p.id));
      nameTd.appendChild(nameBtn);
      tr.appendChild(nameTd);

      const eraTd = el("td");
      eraTd.appendChild(el("div", {}, `Gén. ${ROMAN_GEN[p.generation] || p.generation}`));
      tr.appendChild(eraTd);

      const datesTd = el("td");
      datesTd.appendChild(el("div", {}, cleanDisplayText(p.dates_compact).replace(/80 ans/g, "80\u00a0ans")));
      datesTd.appendChild(el("div", { class: "registre-place" }, p.place_compact));
      tr.appendChild(datesTd);

      const branchTd = el("td");
      const brSpan = el("span", { class: "registre-branch" });
      brSpan.appendChild(el("span", { class: "swatch", style: `background:${b.color};`, "aria-hidden": "true" }));
      brSpan.appendChild(el("span", {}, b.short_label.replace(" / ", " et ")));
      branchTd.appendChild(brSpan);
      tr.appendChild(branchTd);

      const certTd = el("td");
      certTd.appendChild(el("span", { class: "registre-source-label" }, "Acte original"));
      tr.appendChild(certTd);

      const cotesText = (p.archives || []).map((a) => a.reference).join(" · ");
      tr.appendChild(el("td", { class: "registre-cotes" }, cotesText));

      tbody.appendChild(tr);
    }

    if (rows.length === 0) {
      const tr = el("tr");
      const td = el("td", { colspan: "7" }, "Aucune entrée ne correspond à ce filtre.");
      tr.appendChild(td);
      tbody.appendChild(tr);
    }
  }

  function renderResearchLeads() {
    const grid = $("#leads-grid");
    grid.innerHTML = "";
    const leads = DATA.meta.research_leads || [];
    for (const lead of leads) {
      const b = branchesById.get(lead.branch);
      const card = el("article", {
        class: "lead-card",
        style: `--lead-accent:${b ? b.color : "var(--brass)"};`,
      });
      const head = el("div", { class: "lead-card-head" });
      head.appendChild(el("h4", {}, lead.region));
      head.appendChild(el("span", { class: "lead-status" }, cleanDisplayText(lead.status)));
      card.appendChild(head);
      card.appendChild(el("p", {}, cleanDisplayText(lead.summary)));
      grid.appendChild(card);
    }
  }

  function applyViewMode() {
    const isCanvas = activeMode === "canvas";
    $("#btn-mode-canvas").classList.toggle("is-active", isCanvas);
    $("#btn-mode-list").classList.toggle("is-active", !isCanvas);
    $("#tree-frame").hidden = !isCanvas;
    $("#zoom-controls").hidden = !isCanvas;
    $("#gen-list-view").hidden = isCanvas;
    $("#tree-hint").textContent = isCanvas
      ? "Clique sur une carte pour lire la biographie et voir l'acte original. Fais glisser la planche vers la droite pour remonter le temps jusque vers 1695."
      : "Parcours les sept générations de 1946 jusque vers 1695 et clique sur une carte pour ouvrir l'acte original.";
    if (isCanvas) {
      requestAnimationFrame(() => focusOnNicole());
    }
  }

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
    activeSection = sectionId;
    const links = $$(".nav-link");
    for (const link of links) {
      const isCurrent = link.dataset.section === sectionId;
      // Only manage .target-current fallback class when native CSS :target-current is unavailable
      // (prevents double-underlines in Chrome 140+ where :target-current is native!).
      if (!supportsScrollTargetGroup) {
        link.classList.toggle("target-current", isCurrent);
      } else {
        link.classList.remove("target-current");
      }
      link.setAttribute("aria-current", isCurrent ? "true" : "false");
    }
  }

  function scrollToSection(key, opts = {}) {
    const sectionId = VUE_TO_SECTION[key] || key;
    const target = document.getElementById(sectionId);
    if (!target) return;

    if (sectionId === "registre" && opts.expandRegistre !== false) {
      const disc = $("#registre-disclosure");
      if (disc) disc.open = true;
    }

    if (sectionId !== "film") {
      const video = $("#film-player");
      if (video && !video.paused) video.pause();
    }

    setActiveNavLink(sectionId);

    const behavior = opts.scrollInstant ? "instant" : "smooth";
    target.scrollIntoView({ behavior, block: "start" });

    if (sectionId === "arbre" && activeMode === "canvas") {
      requestAnimationFrame(() => focusOnNicole());
    }

    if (sectionId === "carte" && window.NOUS_CARTE) {
      ensureCarteInitialized().then(() => {
        window.NOUS_CARTE.onShow(opts.act, Boolean(opts.finale), opts);
      });
    }
  }

  function setupScrollspyAndCarteLifecycle() {
    const sections = ["film", "carte", "histoires", "arbre", "registre", "imprimer"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    // Modern Web Guidance Scrollspy:
    // - When native scroll-target-group is supported, let :target-current own the single visual active underline and mirror aria-current on scrollend.
    // - Otherwise, run the IntersectionObserver fallback with .target-current.
    if (supportsScrollTargetGroup) {
      const syncNativeAria = () => {
        const currentLink = document.querySelector("#site-nav a:target-current");
        const secId = currentLink?.dataset.section || "film";
        setActiveNavLink(secId);
      };
      syncNativeAria();
      document.addEventListener("scrollend", syncNativeAria, { passive: true });
    } else if (typeof IntersectionObserver !== "undefined" && sections.length) {
      const spy = new IntersectionObserver(
        () => {
          let bestId = null;
          let bestScore = -1;
          const anchorY = Math.min(220, window.innerHeight * 0.28);
          for (const sec of sections) {
            const r = sec.getBoundingClientRect();
            const visibleH = Math.max(0, Math.min(window.innerHeight, r.bottom) - Math.max(0, r.top));
            if (visibleH <= 0) continue;
            const containsAnchor = r.top <= anchorY && r.bottom >= anchorY;
            const score = (containsAnchor ? 10000 : 0) + visibleH - Math.abs(r.top - anchorY) * 0.35;
            if (score > bestScore) {
              bestScore = score;
              bestId = sec.id;
            }
          }
          if (bestId) setActiveNavLink(bestId);
        },
        { threshold: [0, 0.08, 0.25, 0.5, 0.75] }
      );
      for (const sec of sections) spy.observe(sec);
    }

    // La Carte One-Page lifecycle: zero-network offline SVG preview before arrival,
    // MapLibre 2.5D tile loading + clean autoplay start ONLY upon actually entering #carte,
    // and clean pause when leaving #carte (never loops or fetches tiles in background while at Le Film!).
    const carteSection = document.getElementById("carte");
    if (carteSection && typeof IntersectionObserver !== "undefined") {
      ensureCarteInitialized().then(() => {
        if (window.NOUS_CARTE) window.NOUS_CARTE.prepareStaticPreview();
      });

      const playObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.30) {
              ensureCarteInitialized().then(() => {
                if (window.NOUS_CARTE) window.NOUS_CARTE.onEnterViewport();
              });
            } else if (!entry.isIntersecting || entry.intersectionRatio < 0.06) {
              if (carteInitialized && window.NOUS_CARTE) {
                window.NOUS_CARTE.onLeaveViewport();
              }
            }
          }
        },
        { threshold: [0, 0.06, 0.30, 0.6] }
      );
      playObserver.observe(carteSection);
    }
  }

  function openPersonDialog(personId) {
    const p = personsById.get(personId);
    if (!p) return;
    const b = branchesById.get(p.branch);
    const dialog = $("#person-dialog");

    $("#dialog-accent-bar").style.background = b.color;
    const metaHost = $("#dialog-folio-meta");
    metaHost.innerHTML = "";
    const kinshipStr = p.relation_to_nicole || p.relation_short || "";
    metaHost.appendChild(el("span", { class: "dialog-kinship-label", style: `color:${b.color};` }, kinshipStr));
    // Avoid duplicating "Point de départ" on Nicole's card
    if (p.years_before_nicole && p.generation > 1) {
      metaHost.appendChild(el("span", { class: "dialog-meta-sep", "aria-hidden": "true" }, "·"));
      metaHost.appendChild(el("span", { class: "dialog-meta-item" }, cleanDisplayText(p.years_before_nicole)));
    }
    metaHost.appendChild(el("span", { class: "dialog-meta-sep", "aria-hidden": "true" }, "·"));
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

    const banner = el("div", { class: "cert-banner is-verified" });
    banner.appendChild(el("span", {}, `Preuve archivistique : ${p.certainty} % — ${p.certainty_label}`));
    banner.appendChild(el("span", { class: "cert-banner-side" }, p.lineage_side || b.short_label));
    body.appendChild(banner);

    const dl = el("dl", { class: "facts-grid" });
    const addFact = (label, value, full = false) => {
      if (!value) return;
      const box = el("div", { class: `fact-item${full ? " is-full" : ""}` });
      box.appendChild(el("dt", {}, label));
      box.appendChild(el("dd", {}, cleanDisplayText(value)));
      dl.appendChild(box);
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
    // Privacy care for public URL: omit living residence of Nicole Moreau while keeping her 1946 birth record intact
    if (p.residence && p.id !== "nicole-moreau") addFact("Domicile", p.residence);
    if (p.marriages && p.marriages.length && p.id !== "nicole-moreau") {
      const box = el("div", { class: "fact-item is-full" });
      box.appendChild(el("dt", {}, p.marriages.length > 1 ? "Unions" : "Union"));
      const dd = el("dd");
      if (p.marriages.length === 1) {
        dd.textContent = p.marriages[0];
      } else {
        const ul = el("ul");
        for (const m of p.marriages) ul.appendChild(el("li", {}, m));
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
      if (r && r.toLowerCase().includes(prefix.toLowerCase())) {
        return `${r} · ${rel.short_name}`;
      }
      return `${prefix} · ${rel.short_name}`;
    };
    if (p.father_id && personsById.has(p.father_id)) {
      relChips.push({ label: fmtRel("Père", personsById.get(p.father_id)), id: p.father_id });
    }
    if (p.mother_id && personsById.has(p.mother_id)) {
      relChips.push({ label: fmtRel("Mère", personsById.get(p.mother_id)), id: p.mother_id });
    }
    for (const sid of p.spouse_ids || []) {
      if (personsById.has(sid)) {
        relChips.push({ label: `Conjoint(e) · ${personsById.get(sid).short_name}`, id: sid });
      }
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
        li.appendChild(el("span", {}, sib.detail));
        if (sib.person_id && personsById.has(sib.person_id)) {
          const btn = el("button", { type: "button", class: "person-chip", style: "margin-top:0.45rem;" }, "Ouvrir le dossier");
          btn.addEventListener("click", () => openPersonDialog(sib.person_id));
          li.appendChild(el("div")).appendChild(btn);
        }
        ul.appendChild(li);
      }
      sec.appendChild(ul);
      body.appendChild(sec);
    }

    if (p.story_ids && p.story_ids.length) {
      const sec = el("section", { class: "fiche-section" });
      sec.appendChild(el("h2", {}, "Chroniques d'archives associées"));
      const row = el("div", { class: "relatives-row" });
      for (const sid of p.story_ids) {
        const st = storiesById.get(sid);
        if (!st) continue;
        const btn = el("button", { type: "button", class: "person-chip" }, `Lire : ${st.title}`);
        btn.addEventListener("click", () => {
          dialog.close();
          const target = document.getElementById(`story-${st.id}`);
          if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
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
        scanBtn.appendChild(el("span", { class: "act-scan-zoom-badge" }, "Agrandir l'acte"));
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
          el(
            "strong",
            {},
            a.scan_status === "verified_online"
              ? "Scan original lu sur le portail d'archives"
              : "Source vérifiée (mention / registre officiel)"
          )
        );
        statusBox.appendChild(
          el(
            "span",
            {},
            a.scan_status === "verified_online"
              ? "Acte original consulté directement sur AGATHA Belgique ou AD Val-d'Oise ; cote exacte et transcription ci-contre."
              : "Fait confirmé par mention marginale ou fichier officiel ; cote d'archive consignée ci-contre."
          )
        );
        mediaCol.appendChild(statusBox);
      }
      card.appendChild(mediaCol);

      const textCol = el("div", { class: "act-text-col" });
      const head = el("div", { class: "act-text-head" });
      head.appendChild(el("strong", { class: "act-type" }, a.type));
      head.appendChild(el("span", { class: "act-ref" }, a.reference));
      textCol.appendChild(head);

      const transWrap = el("div", { class: "act-transcription" });
      transWrap.appendChild(el("span", { class: "act-transcription-label" }, "Transcription et éléments vérifiés"));
      const transText = a.transcription || `Cote d'archive consignée : ${a.reference}.`;
      for (const para of transText.split("\n").filter(Boolean)) {
        transWrap.appendChild(el("p", {}, para));
      }
      textCol.appendChild(transWrap);
      card.appendChild(textCol);

      cardsHost.appendChild(card);
    }

    archSec.appendChild(cardsHost);
    body.appendChild(archSec);

    if (!dialog.open) {
      dialog.showModal();
    }
    body.scrollTop = 0;
  }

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
    if (!dlg.open) dlg.showModal();
  }

  function openSingleLightbox(item) {
    lightboxMode = "single";
    singleLightboxItem = item;
    renderLightboxItem();
    const dlg = $("#lightbox-dialog");
    if (!dlg.open) dlg.showModal();
  }

  function setupPanAndZoom() {
    const stage = $("#tree-stage");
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

    $("#btn-zoom-in").addEventListener("click", () => zoomAroundCenter(1.2));
    $("#btn-zoom-out").addEventListener("click", () => zoomAroundCenter(1 / 1.2));
    $("#btn-zoom-fit").addEventListener("click", fitToStage);
    $("#btn-zoom-nicole").addEventListener("click", focusOnNicole);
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

  function setupTabsKeyboard() {
    const tabs = $$(".nav-tab");
    const tablist = $(".nav-inner");
    tablist.addEventListener("keydown", (e) => {
      const current = tabs.indexOf(document.activeElement);
      if (current === -1) return;
      let next = null;
      if (e.key === "ArrowRight") next = (current + 1) % tabs.length;
      else if (e.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        tabs[next].focus();
        switchTab(tabs[next].dataset.tab);
      }
    });
  }

  async function init() {
    const data = await loadData();
    indexData(data);

    renderTreeCanvas();
    renderGenerationList();
    renderStories();
    renderFilmView();
    renderPosterGallery();
    renderRegistreKpis();
    renderRegistreTable();
    renderResearchLeads();

    $("#brand-home-link")?.addEventListener("click", (e) => {
      e.preventDefault();
      scrollToSection("film");
    });

    for (const link of $$(".nav-link")) {
      link.addEventListener("click", (e) => {
        const sec = link.dataset.section;
        if (!sec) return;
        e.preventDefault();
        scrollToSection(sec, { expandRegistre: sec === "registre" ? false : undefined });
      });
    }

    for (const stop of $$(".depth-stop")) {
      stop.addEventListener("click", () => focusOnGeneration(Number(stop.dataset.gen)));
    }

    for (const pill of $$("#panel-arbre .filter-pill")) {
      pill.addEventListener("click", () => {
        activeBranch = pill.dataset.branch;
        applyTreeFilters(false);
      });
    }
    $("#tree-search").addEventListener("input", (e) => {
      treeQuery = e.target.value;
      applyTreeFilters(false);
    });
    $("#tree-search").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyTreeFilters(true);
      }
    });

    for (const mb of $$(".mode-btn")) {
      mb.addEventListener("click", () => {
        activeMode = mb.dataset.mode;
        applyViewMode();
      });
    }

    $("#btn-open-master-lightbox").addEventListener("click", () => openLightbox(0));
    $("#btn-master-image").addEventListener("click", () => openLightbox(0));
    $("#btn-lb-prev").addEventListener("click", () => {
      if (lightboxIndex > 0) {
        lightboxIndex -= 1;
        renderLightboxItem();
      }
    });
    $("#btn-lb-next").addEventListener("click", () => {
      if (lightboxIndex < LIGHTBOX_ITEMS.length - 1) {
        lightboxIndex += 1;
        renderLightboxItem();
      }
    });
    $("#btn-lb-zoom").addEventListener("click", () => {
      const vp = $("#lightbox-viewport");
      const zoomed = vp.classList.toggle("is-zoomed");
      $("#btn-lb-zoom").setAttribute("aria-pressed", String(zoomed));
      $("#btn-lb-zoom").textContent = zoomed ? "Ajuster" : "Zoom 200 %";
    });
    $("#lightbox-dialog").addEventListener("keydown", (e) => {
      if (lightboxMode !== "poster") return;
      if (e.key === "ArrowLeft" && lightboxIndex > 0) {
        lightboxIndex -= 1;
        renderLightboxItem();
      } else if (e.key === "ArrowRight" && lightboxIndex < LIGHTBOX_ITEMS.length - 1) {
        lightboxIndex += 1;
        renderLightboxItem();
      }
    });

    for (const pill of $$("#panel-registre .filter-pill")) {
      pill.addEventListener("click", () => {
        registreCertFilter = pill.dataset.certFilter;
        for (const p of $$("#panel-registre .filter-pill")) {
          p.classList.toggle("is-active", p.dataset.certFilter === registreCertFilter);
        }
        renderRegistreTable();
      });
    }
    $("#registre-search").addEventListener("input", (e) => {
      registreQuery = e.target.value;
      renderRegistreTable();
    });

    setupPanAndZoom();
    setupDialogFallbacks();
    await ensureCarteInitialized();
    applyViewMode();
    setupScrollspyAndCarteLifecycle();

    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    const params = new URLSearchParams(window.location.search);
    const vue = params.get("vue");
    if (vue && VUE_TO_SECTION[vue]) {
      const actParam = Number(params.get("acte") || 0);
      const finaleParam = params.get("phase") === "final";
      const tParamRaw = params.get("t");
      const tParam = tParamRaw !== null && tParamRaw !== "" ? Number(tParamRaw) : undefined;
      const instantParam = params.get("instant") === "1";
      requestAnimationFrame(() => {
        scrollToSection(vue, {
          scrollInstant: true,
          expandRegistre: vue === "registre",
          act: actParam >= 1 && actParam <= 7 ? actParam : undefined,
          finale: finaleParam,
          progress: Number.isFinite(tParam) ? tParam : undefined,
          instant: instantParam,
          explicitAct: actParam >= 1 && actParam <= 7,
        });
      });
    } else if (window.location.hash && window.location.hash.length > 1) {
      const hashId = window.location.hash.slice(1);
      if (VUE_TO_SECTION[hashId]) {
        requestAnimationFrame(() => scrollToSection(hashId, { scrollInstant: true }));
      }
    }
    if (params.get("mode") === "carte") {
      activeMode = "canvas";
      applyViewMode();
    } else if (params.get("mode") === "liste") {
      activeMode = "list";
      applyViewMode();
    }
    const openId = params.get("ancetre");
    if (openId && personsById.has(openId)) {
      openPersonDialog(openId);
    }
    const openSheet = params.get("planche");
    if (openSheet) {
      const idx = LIGHTBOX_ITEMS.findIndex((x) => x.id === openSheet);
      if (idx >= 0) openLightbox(idx);
    }
  }

  init().catch((err) => {
    console.error("Erreur au chargement de la généalogie :", err);
  });
})();
