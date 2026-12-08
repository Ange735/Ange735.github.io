# Portfolio — Yipenè Ange Cenacle BADO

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
index.html          tout le contenu de la page (à modifier directement)
404.html            page d'erreur
css/main.css        styles
js/main.js          menu, animations, carte, frise, jeu de César
js/data.js          description des projets et outils, lue par tools/build_corpus.mjs
js/carte-data.js    points de la carte, généré depuis data/latent.json
tools/              scripts qui recalculent la carte (build_corpus.mjs, build_latent.py)
assets/             photo et CV
DESIGN.md           direction visuelle, tokens et règles du design
```

Avant de changer une couleur, une taille ou un composant, lire `DESIGN.md`.
