/* =========================================================
   main.js — apparitions, thème, polaroid, carte, frise, César.
   Aucune dépendance.
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  /* la page anglaise (/en/) a lang="en" : les textes écrits par ce script suivent */
  var EN = root.lang === "en";
  var T = function (fr, en) { return EN ? en : fr; };
  var calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ---------- thème ---------- */
  var themeBtn = $("#theme"), themeLabel = $("#themeLabel");
  function peindreTheme() {
    var cible = root.dataset.theme === "dark" ? T("jour", "day") : T("nuit", "night");
    if (themeLabel) themeLabel.textContent = cible;
    /* le nom accessible reprend le mot affiché (commande vocale « nuit ») */
    if (themeBtn) themeBtn.setAttribute("aria-label", T("Passer en mode ", "Switch to ") + cible + T("", " mode"));
  }
  peindreTheme();
  if (themeBtn) themeBtn.addEventListener("click", function () {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    peindreTheme();
  });

  /* ---------- menu (écrans étroits) ---------- */
  var top = $(".top"), menuBtn = $("#menuBtn");
  function fermerMenu(rendreFocus) {
    if (!top.classList.contains("is-open")) return;
    top.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.textContent = T("menu", "menu");
    if (rendreFocus) menuBtn.focus();
  }
  if (top && menuBtn) {
    menuBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var ouvert = top.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(ouvert));
      menuBtn.textContent = ouvert ? T("fermer", "close") : T("menu", "menu");
    });
    $$(".top__nav a").forEach(function (a) { a.addEventListener("click", function () { fermerMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") fermerMenu(true); });
    document.addEventListener("click", function (e) { if (!top.contains(e.target)) fermerMenu(false); });
    var large = matchMedia("(min-width: 701px)");
    if (large.addEventListener) large.addEventListener("change", function (m) { if (m.matches) fermerMenu(false); });
  }

  /* ---------- flèches entre les étapes des croquis ---------- */
  $$(".flux").forEach(function (flux) {
    $$("li", flux).forEach(function (li, i, tous) {
      li.style.setProperty("--i", i);
      if (i === tous.length - 1) return;
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "fleche");
      svg.setAttribute("viewBox", "0 0 22 40");
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML =
        '<path pathLength="1" d="M11 2 C 8 12, 14 21, 10 35"/><path pathLength="1" d="M4 27 L10 36 L17 26"/>';
      li.appendChild(svg);
    });
  });

  /* ---------- apparitions au défilement ---------- */
  var aReveler = $$("[data-rv]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    aReveler.forEach(function (el) {
      /* l'accueil s'anime au chargement : ses boutons ne doivent pas attendre un défilement */
      if (el.closest(".hero")) setTimeout(function () { el.classList.add("in"); }, 60);
      else io.observe(el);
    });
  } else {
    aReveler.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- en-tête : filet au défilement + section courante ---------- */
  var liens = $$(".top__nav a");
  var cibles = liens.map(function (a) { return $(a.getAttribute("href")); });
  var frise = $("#frise"), friseFill = $("#friseFill");
  var enAttente = false;

  function auDefilement() {
    enAttente = false;
    var y = window.scrollY, h = window.innerHeight;
    if (top) top.classList.toggle("is-scrolled", y > 12);

    var courant = -1;
    cibles.forEach(function (c, i) { if (c && c.getBoundingClientRect().top < h * 0.4) courant = i; });
    liens.forEach(function (a, i) { a.classList.toggle("is-here", i === courant); });

    /* la frise se trace à mesure qu'on descend */
    if (frise && friseFill) {
      var r = frise.getBoundingClientRect();
      var p = (h * 0.62 - r.top) / r.height;
      friseFill.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
    }
  }
  window.addEventListener("scroll", function () {
    if (!enAttente) { enAttente = true; requestAnimationFrame(auDefilement); }
  }, { passive: true });
  window.addEventListener("resize", auDefilement);
  auDefilement();

  /* ---------- polaroid : s'incline vers le curseur ---------- */
  var polaroid = $("#polaroid");
  if (polaroid && !calme && matchMedia("(hover: hover)").matches) {
    var bureau = polaroid.parentElement;
    bureau.addEventListener("pointermove", function (e) {
      var r = polaroid.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      polaroid.style.setProperty("--ry", (dx * 12).toFixed(2) + "deg");
      polaroid.style.setProperty("--rx", (-dy * 10).toFixed(2) + "deg");
    });
    bureau.addEventListener("pointerleave", function () {
      polaroid.style.setProperty("--ry", "0deg");
      polaroid.style.setProperty("--rx", "0deg");
    });
  }

  /* ---------- carte des compétences ---------- */
  (function carte() {
    var svg = $("#carteSvg"), data = window.CARTE;
    if (!svg || !data) return;
    var NS = "http://www.w3.org/2000/svg";
    var boite = svg.closest(".carte"), tip = $("#carteTip");
    var W = 1000, H = 600;
    var COULEURS = {
      "NLP & LLM": "var(--c-llm)",
      "Machine Learning": "var(--c-ml)",
      "Computer Vision": "var(--c-vision)",
      "Backend & MLOps": "var(--c-backend)",
      "Data & Langages": "var(--c-data)",
    };
    var TRAD = {
      "Data & Langages": "Data & Languages",
      "Séries temporelles": "Time series",
      "Prédiction des passages aux urgences": "ER visit forecasting",
      "Détection de fraude Mobile Money": "Mobile Money fraud detection",
      "LLM · Santé": "LLM · Health",
      "ML non supervisé": "Unsupervised ML",
      "Cybersécurité · LLM": "Cybersecurity · LLM",
      "Cybersécurité · Agents IA": "Cybersecurity · AI agents",
    };
    var dire = function (texte) { return (EN && TRAD[texte]) || texte; };
    var sx = function (x) { return 70 + (x / 100) * (W - 140); };
    var sy = function (y) { return 34 + (y / 100) * (H - 68); };
    var el = function (nom, attrs, parent) {
      var n = document.createElementNS(NS, nom);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
    };

    /* Les outils gardent la position donnée par le modèle. Chaque projet est posé
       au barycentre des outils qu'il utilise (l'outil principal pèse plus lourd). */
    var PILE = {
      "AFRIKOPPS": [["Web scraping", 1], ["OCR (Tesseract)", 1], ["FastAPI", 1], ["Celery / Redis", 1], ["PostgreSQL", 1], ["SQLAlchemy", 1], ["Docker", 1], ["Python", 1], ["Git / GitHub", 1]],
      "Vérif'Afrique": [["OCR (Tesseract)", 1], ["Python", 1]],
      "Phantom Imports": [["TypeScript", 1]],
      "SEHHA": [["RAG", 1], ["ChromaDB / FAISS", 1], ["Sentence-Transformers", 1], ["Python", 1]],
      "Smart Blind Assistant": [["OpenCV", 1], ["FastAPI", 1]],
      "Prédiction des passages aux urgences": [["Séries temporelles", 5], ["Pandas / NumPy", 1]],
      "Visual RAG": [["CLIP", 3], ["ChromaDB / FAISS", 1], ["RAG", 1]],
      "Détection de fraude Mobile Money": [["scikit-learn", 5], ["Pandas / NumPy", 1]],
      "ENSAM Market": [["SQL", 1], ["Java / C / PHP", 1]],
    };
    var parNom = {};
    data.points.forEach(function (p, i) { parNom[p.l] = i; });
    var liensProjets = [];
    data.points.forEach(function (p, i) {
      var pile = PILE[p.l];
      if (p.k !== "p" || !pile) return;
      var X = 0, Y = 0, S = 0;
      pile.forEach(function (o) {
        var j = parNom[o[0]];
        if (j == null) return;
        X += data.points[j].x * o[1]; Y += data.points[j].y * o[1]; S += o[1];
        liensProjets.push([i, j]);
      });
      if (S) { p.x = X / S; p.y = Y / S - 1.5; }
    });
    /* écarte un projet tombé pile sur un autre point */
    for (var tour = 0; tour < 40; tour++) {
      data.points.forEach(function (p, i) {
        if (p.k !== "p") return;
        data.points.forEach(function (q, j) {
          if (i === j) return;
          var dx = (p.x - q.x) * 8.6, dy = (p.y - q.y) * 5.3, d = Math.sqrt(dx * dx + dy * dy) || 0.01;
          var mini = q.k === "p" ? 44 : 34;
          if (d < mini) { p.x += (dx / d) * (mini - d) / 8.6 * 0.5; p.y += (dy / d) * (mini - d) / 5.3 * 0.5; }
        });
      });
    }
    data.edges = liensProjets;

    /* Placement des étiquettes : chaque nom d'outil essaie des positions autour de
       son point et garde la première qui ne touche ni un point, ni un projet, ni une
       étiquette déjà posée. Rien à régler à la main quand la carte est recalculée. */
    var CAR = 7.9, ESSAIS = [
      [12, 5, "start"], [-12, 5, "end"], [0, -14, "middle"], [0, 23, "middle"],
      [12, -7, "start"], [-12, -7, "end"], [12, 17, "start"], [-12, 17, "end"],
      [0, -27, "middle"], [0, 36, "middle"], [12, -20, "start"], [-12, -20, "end"],
      [12, 30, "start"], [-12, 30, "end"],
    ];
    var obstacles = data.points.map(function (p) {
      var x = sx(p.x), y = sy(p.y), r = p.k === "p" ? 18 : 9;
      return [x - r, y - r, x + r, y + r];
    });
    function libre(b) {
      if (b[0] < 2 || b[2] > W - 2 || b[1] < 2 || b[3] > H - 2) return false;
      return obstacles.every(function (o) { return b[2] <= o[0] || b[0] >= o[2] || b[3] <= o[1] || b[1] >= o[3]; });
    }
    function etiquette(p) {
      var x = sx(p.x), y = sy(p.y), w = dire(p.l).length * CAR;
      for (var k = 0; k < ESSAIS.length; k++) {
        var e = ESSAIS[k], gx = e[2] === "start" ? x + e[0] : e[2] === "end" ? x + e[0] - w : x - w / 2;
        var b = [gx - 2, y + e[1] - 11, gx + w + 2, y + e[1] + 3];
        if (libre(b)) { obstacles.push(b); return e; }
      }
      return ESSAIS[0];
    }
    /* les points les plus entourés choisissent en premier */
    var ordre = data.points.map(function (p, i) { return i; }).filter(function (i) { return data.points[i].k !== "p"; });
    var proches = function (i) {
      var p = data.points[i];
      return data.points.filter(function (q) { return Math.abs(sx(q.x) - sx(p.x)) < 140 && Math.abs(sy(q.y) - sy(p.y)) < 50; }).length;
    };
    ordre.sort(function (a, b) { return proches(b) - proches(a); });
    var place = {};
    ordre.forEach(function (i) { place[i] = etiquette(data.points[i]); });

    var gLiens = el("g", {}, svg), gPoints = el("g", {}, svg);
    var voisins = data.points.map(function () { return []; });
    var traits = data.edges.map(function (e) {
      voisins[e[0]].push(e[1]); voisins[e[1]].push(e[0]);
      var a = data.points[e[0]], b = data.points[e[1]];
      var mx = (sx(a.x) + sx(b.x)) / 2 + (sy(b.y) - sy(a.y)) * 0.08;
      var my = (sy(a.y) + sy(b.y)) / 2 - (sx(b.x) - sx(a.x)) * 0.08;
      return el("path", { class: "lk", d: "M" + sx(a.x) + " " + sy(a.y) + " Q" + mx + " " + my + " " + sx(b.x) + " " + sy(b.y) }, gLiens);
    });

    var numero = 0;
    var noeuds = data.points.map(function (p, i) {
      var projet = p.k === "p";
      var g = el("g", { class: "pt " + (projet ? "pt--p" : "pt--s") }, gPoints);
      g.style.setProperty("--i", i);
      var x = sx(p.x), y = sy(p.y);
      if (projet) {
        numero += 1; p.n = numero;
        el("circle", { cx: x, cy: y, r: 15 }, g);
        el("text", { class: "num", x: x, y: y + 5 }, g).textContent = numero;
      } else {
        var c = el("circle", { cx: x, cy: y, r: 7.5 }, g);
        c.style.fill = COULEURS[p.d] || "var(--ink)";
        var o = place[i];
        var t = el("text", { x: x + o[0], y: y + o[1], "text-anchor": o[2] }, g);
        t.textContent = dire(p.l);
      }
      el("circle", { class: "hit", cx: x, cy: y, r: 22 }, g); /* zone de survol confortable */
      return g;
    });

    function viser(indices, ancre) {
      boite.classList.add("is-focus");
      noeuds.forEach(function (n, i) { n.classList.toggle("is-on", indices.indexOf(i) !== -1); });
      traits.forEach(function (t, k) {
        var e = data.edges[k];
        t.classList.toggle("is-on", ancre != null && (e[0] === ancre || e[1] === ancre));
      });
    }
    function relacher() {
      boite.classList.remove("is-focus");
      noeuds.forEach(function (n) { n.classList.remove("is-on"); });
      traits.forEach(function (t) { t.classList.remove("is-on"); });
      if (tip) tip.hidden = true;
    }
    function bulle(i) {
      if (!tip) return;
      var p = data.points[i], r = svg.getBoundingClientRect(), b = svg.parentElement.getBoundingClientRect();
      tip.innerHTML = "";
      tip.appendChild(document.createTextNode(dire(p.l)));
      var s = document.createElement("small");
      s.textContent = (p.k === "p" ? T("projet, ", "project, ") : "") + dire(p.d);
      tip.appendChild(s);
      var gauche = r.left - b.left + (sx(p.x) / W) * r.width;
      tip.style.left = Math.max(110, Math.min(b.width - 110, gauche)) + "px";
      tip.style.top = r.top - b.top + (sy(p.y) / H) * r.height + "px";
      tip.hidden = false;
    }
    noeuds.forEach(function (g, i) {
      var on = function () { viser([i].concat(voisins[i]), i); bulle(i); };
      g.addEventListener("pointerenter", on);
      g.addEventListener("click", function (e) { e.stopPropagation(); on(); });
      g.addEventListener("pointerleave", relacher);
    });
    document.addEventListener("click", relacher);

    /* légende : domaines et projets */
    var legende = $("#carteLegende"), projets = $("#carteProjets");
    Object.keys(COULEURS).forEach(function (d) {
      var li = document.createElement("li"), b = document.createElement("button"), pastille = document.createElement("i");
      b.type = "button"; pastille.style.setProperty("--c", COULEURS[d]);
      b.appendChild(pastille); b.appendChild(document.createTextNode(dire(d)));
      var idx = data.points.map(function (p, i) { return p.d === d && p.k === "s" ? i : -1; }).filter(function (i) { return i >= 0; });
      b.addEventListener("pointerenter", function () { viser(idx, null); });
      b.addEventListener("focus", function () { viser(idx, null); });
      b.addEventListener("pointerleave", relacher);
      b.addEventListener("blur", relacher);
      var outils = document.createElement("p");
      outils.className = "carte__outils";
      outils.textContent = idx.map(function (i) { return dire(data.points[i].l); }).join(", ");
      li.appendChild(b); li.appendChild(outils); legende.appendChild(li);
    });
    data.points.forEach(function (p, i) {
      if (p.k !== "p") return;
      var li = document.createElement("li"), b = document.createElement("button"), n = document.createElement("b");
      b.type = "button"; n.textContent = p.n;
      b.appendChild(n); b.appendChild(document.createTextNode(dire(p.l)));
      var on = function () { viser([i].concat(voisins[i]), i); };
      b.addEventListener("pointerenter", on);
      b.addEventListener("focus", on);
      b.addEventListener("click", function (e) { e.stopPropagation(); on(); bulle(i); });
      b.addEventListener("pointerleave", relacher);
      b.addEventListener("blur", relacher);
      li.appendChild(b); projets.appendChild(li);
    });

    var src = $("#carteSrc");
    if (src) {
      src.innerHTML = "";
      src.appendChild(document.createTextNode(
        EN
          ? "Tools placed by " + data.method + " on " + data.model + " vectors, perplexity " + data.perplexity +
            ". Projects sit at the barycentre of their tools. The axes have no unit. Script: "
          : "Outils placés par " + data.method + " sur les vecteurs de " + data.model + ", perplexité " + data.perplexity +
            ". Projets posés au barycentre de leurs outils. Les axes n'ont pas d'unité. Script : "));
      var a = document.createElement("a");
      a.href = "https://github.com/Ange735/Ange735.github.io/blob/main/tools/build_latent.py";
      a.target = "_blank"; a.rel = "noopener"; a.textContent = "tools/build_latent.py";
      src.appendChild(a);
    }
  })();

  /* ---------- code de César : l'e-mail à déchiffrer ---------- */
  (function cesar() {
    var boite = $("#cesar"), sortie = $("#cesarTexte"), curseur = $("#cesarKey");
    if (!boite || !sortie || !curseur) return;
    var val = $("#cesarVal"), ok = $("#cesarOk"), aide = $("#cesarSolve");
    var CLE = 7;
    /* l'adresse chiffrée (décalage 7) ; elle est aussi en clair dans la section Contact */
    var CHIFFRE = "ihvjluhjsl80@nthps.jvt";
    var precedent = "";

    function decaler(txt, n) {
      return txt.replace(/[a-z]/g, function (c) {
        return String.fromCharCode(((c.charCodeAt(0) - 97 - n + 26) % 26) + 97);
      });
    }
    function peindre() {
      var n = +curseur.value, clair = decaler(CHIFFRE, n), gagne = n === CLE;
      val.textContent = n;
      sortie.innerHTML = "";
      var hote = sortie;
      if (gagne) {
        hote = document.createElement("a");
        hote.href = "mailto:" + clair;
        sortie.appendChild(hote);
      }
      clair.split("").forEach(function (c, i) {
        var s = document.createElement("span");
        s.textContent = c;
        if (precedent && precedent[i] !== c) {
          s.className = "flip";
          s.style.animationDelay = i * 12 + "ms";
        }
        hote.appendChild(s);
      });
      precedent = clair;
      boite.classList.toggle("is-ok", gagne);
      ok.hidden = !gagne;
      aide.hidden = gagne;
    }
    curseur.addEventListener("input", peindre);
    aide.addEventListener("click", function () {
      /* fait défiler les clés une à une jusqu'à la bonne */
      var pas = function () {
        var n = +curseur.value;
        if (n === CLE) return;
        curseur.value = n < CLE ? n + 1 : n - 1;
        peindre();
        setTimeout(pas, calme ? 0 : 170);
      };
      pas();
    });
    peindre();
  })();

  /* ---------- divers ---------- */
  var annee = $("#annee");
  if (annee) annee.textContent = new Date().getFullYear();

  try {
    console.log(T("%cBonjour, vous qui regardez sous le capot.", "%cHello, you who look under the hood."), "font: 700 16px sans-serif; color: #D8432B");
    console.log(T("Le code de cette page : ", "This page's code: ") + "https://github.com/Ange735/Ange735.github.io");
  } catch (e) {}
})();
