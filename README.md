# Portfolio de Yipenè Ange Cenacle BADO

Data, IA, et un penchant pour la cybersécurité.

**En ligne : https://ange735.github.io**

## Contenu

- **Accueil** : présentation, photo, ce sur quoi je travaille en ce moment
- **Projets** : trois projets détaillés avec leur schéma, quatre autres en liste
- **Carte** : projets et compétences projetés en 2D (embeddings + t-SNE, calcul réel)
- **Parcours** : expérience, formation, associatif, certifications
- **Cyber** : ce qui touche à la sécurité dans mes projets, et un code de César à casser
- **Contact**

## Technique

HTML, CSS et JavaScript, sans framework ni étape de build. Thème clair/sombre mémorisé,
animations désactivées si le système demande moins de mouvement.

```
index.html          tout le contenu de la page, en français (à modifier directement)
en/index.html       la même page en anglais : toute modification de index.html s'y reporte
404.html            page d'erreur
css/main.css        styles
js/main.js          menu, animations, carte, frise, jeu de César
js/data.js          description des projets et outils, lue par tools/build_corpus.mjs
js/carte-data.js    points de la carte, généré depuis data/latent.json
tools/              scripts qui recalculent la carte (voir plus bas)
assets/             photo et CV
DESIGN.md           direction visuelle, tokens et règles du design
```

Avant de changer une couleur, une taille ou un composant, lire `DESIGN.md`.

## Recalculer la carte

Après avoir ajouté un projet ou un outil dans `js/data.js` :

```
node tools/build_corpus.mjs     # js/data.js       -> data/corpus.json
python tools/build_latent.py    # data/corpus.json -> data/latent.json (torch, transformers, scikit-learn)
node tools/build_carte.mjs      # data/latent.json -> js/carte-data.js
```

Puis relier le projet à ses outils dans `PILE` (`js/main.js`). Les étiquettes se placent
toutes seules. Un nom à traduire sur la page anglaise va dans `TRAD` (`js/main.js`).
