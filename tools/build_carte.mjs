/* =========================================================
   build_carte.mjs — réduit data/latent.json à ce que la page affiche
   Usage : node tools/build_carte.mjs
   Sortie : js/carte-data.js (window.CARTE, lu par js/main.js)

   Chaîne complète :
     node tools/build_corpus.mjs      js/data.js       -> data/corpus.json
     python tools/build_latent.py     data/corpus.json -> data/latent.json
     node tools/build_carte.mjs       data/latent.json -> js/carte-data.js
   ========================================================= */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const latent = JSON.parse(readFileSync(resolve(root, "data/latent.json"), "utf8"));

// « AFRIKOPPS — intelligence des appels d'offres » devient « AFRIKOPPS » sur la carte
const court = (label) => label.split(" — ")[0];

const index = Object.fromEntries(latent.points.map((p, i) => [p.id, i]));
const carte = {
  model: latent.model,
  method: latent.method,
  perplexity: latent.params.perplexity,
  points: latent.points.map((p) => ({
    k: p.kind === "project" ? "p" : "s",
    l: court(p.label),
    d: p.domain,
    x: p.x,
    y: p.y,
  })),
  edges: latent.edges.map((e) => [index[e.a], index[e.b], Number(e.similarity.toFixed(2))]),
};

writeFileSync(
  resolve(root, "js/carte-data.js"),
  "/* Généré depuis data/latent.json (tools/build_carte.mjs). Ne pas éditer à la main. */\n" +
    `window.CARTE = ${JSON.stringify(carte)};\n`,
);
console.log(`carte-data.js : ${carte.points.length} points, ${carte.edges.length} liens`);
