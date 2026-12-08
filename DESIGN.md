# DESIGN.md : portfolio d'Ange Bado

## Intention
Le portfolio d'un élève ingénieur en data et IA, avec un penchant pour la cybersécurité. La page se lit comme une page de carnet annotée : papier à points, encre, stylo rouge, surligneur, croquis de pipeline. Elle s'adresse à des recruteurs et à des responsables de stage, souvent sur un ordinateur portable et parfois sur un téléphone. Le ton est personnel, précis et un peu joueur, sans esbroufe.

## Le moment mémorable
La carte des compétences : un vrai calcul (embeddings + t-SNE) qui montre le métier au lieu de le dire. Elle prend toute la largeur de la colonne, garde la seule ombre dure de grand format et la seule entrée orchestrée (les points apparaissent en cascade). Le reste de la page reste plus calme qu'elle.

## Budget d'annotations
Le carnet tient parce qu'il est rationné. Au plus une annotation manuscrite par écran :
- accueil : « Bonjour, moi c'est », le soulignement de « Bado », la note d'état civil, l'entouré de « cybersécurité » et les trois surlignages (c'est l'écran d'accueil, il a droit à plus) ;
- projets : le croquis de chaque projet (titre manuscrit, tampon d'état) ;
- parcours : les dates manuscrites de la frise ;
- contact : la note au-dessus de « On s'écrit ? ».
Les titres de section (h2, h3) restent en grotesque, sans soulignement ni note au-dessus.

## Couleurs
Déclarées dans `:root` et `:root[data-theme="dark"]` de `css/main.css`.

| Token | Clair | Sombre | Usage |
|---|---|---|---|
| `--paper` | #F5F0E6 | #17181B | fond de page (avec la trame de points `--dots`) |
| `--paper-2` | #ECE5D6 | #1F2125 | fond secondaire |
| `--card` | #FBF8F1 | #1D1F23 | feuilles posées : croquis, carte, boutons, certifications |
| `--ink` | #1C1A17 | #ECE6D8 | texte principal, bordures dessinées, ombres dures |
| `--ink-2` | #5A554B | #ABA596 | texte secondaire (6,5:1 et 7,2:1) |
| `--ink-3` | #8C8576 | #7C7769 | texte tertiaire : grands textes uniquement (3,2:1 et 4:1) |
| `--line` | encre 16 % | encre 18 % | filets, pointillés, quadrillage |
| `--red` | #D8432B | #FF7B5E | annotations au stylo rouge (3,9:1 en clair : texte de 18,66 px gras minimum) |
| `--blue` | #2747B8 | #93AAFF | liens, titres de croquis, anneau de focus |
| `--hl` | #FFDD55 | jaune 30 % | surligneur, dernière étape d'un croquis, distinction |
| `--screen`, `--screen-ink`, `--phosphor` | #101311, #DDE6DC, #7CE38B | idem | bloc Cyber uniquement |
| `--c-llm`, `--c-ml`, `--c-vision`, `--c-backend`, `--c-data` | voir CSS | voir CSS | domaines de la carte (points, légende) |
| `--stamp`, `--stamp-ok`, `--stamp-wip` | #B5341F, #17704A, #8A5A12 | #FF7B5E, #5FD39A, #E0B15A | tampons d'état des croquis (≥ 5,5:1 sur `--card`) |

## Typographie
- Titres et texte : Bricolage Grotesque (400, 500, 700, 800), axe `opsz` à 96 pour les titres.
- Annotations : Caveat 700 (notes au-dessus des titres, dates de la frise, légendes de croquis).
- Code : JetBrains Mono, réservé à ce qui est technique : noms d'outils (chips, carte, légende), bloc Cyber, source de la carte. Tampons et pastilles sont en grotesque.
- Échelle : h1 `clamp(4rem, 13.5vw, 10.5rem)` 800, interligne 0,88 ; h2 `clamp(2.3rem, 6vw, 4.6rem)` 800, interligne 1 ; h3 projet `clamp(1.9rem, 4.4vw, 3.3rem)` 800 ; h3 frise `clamp(1.2rem, 2.2vw, 1.5rem)` 700 ; texte `clamp(1rem, .96rem + .2vw, 1.12rem)`, interligne 1,6 ; mono 0,66 à 0,82 rem.
- Longueur de ligne : 34 à 46 em selon le bloc.

## Espacements, rayons, élévation
- Gouttière : `--gutter: clamp(18px, 5vw, 72px)` ; largeur max : `--max: 1180px`.
- Sections : `padding-top: clamp(70px, 11vw, 140px)`. Pas encore d'échelle d'espacement nommée : les autres valeurs sont posées à la main.
- Rayons : `--wobbly` et `--wobbly-2` (traits dessinés : boutons, étapes de croquis, certifications) ; 100px (chips, pastilles) ; 6px (tampons) ; 14 et 22px (bloc Cyber).
- Élévation : ombre dure décalée en encre pour les boutons (4px) et la carte (6px) uniquement ; ombre douce diffuse (`--shadow`) pour les objets posés sur le papier (polaroid, croquis) et le bloc Cyber.

## Motion
- Courbe : `--ease: cubic-bezier(.2, .7, .2, 1)` ; durées de 0,2 s (survol) à 0,9 s (traits dessinés).
- Ce qui s'anime : apparition des blocs au défilement, tracé des traits SVG, surligneur, tampons, frise qui se remplit, polaroid qui suit le curseur, carte.
- Mouvement réduit : toutes les animations et transitions sont coupées et les états finaux sont affichés (bloc `prefers-reduced-motion` en fin de `main.css`).

## Composants
- **Bouton** (`.btn`, `.btn--ink`) : bord 2px encre, rayon wobbly, ombre dure ; survol : se soulève et s'incline ; appui : s'enfonce.
- **Croquis** (`.croquis` + `.flux`) : feuille quadrillée inclinée, étapes en boîtes dessinées reliées par des flèches tracées, dernière étape surlignée, tampon d'état (`.tampon`, `--ok`, `--wip`).
- **Chips** : outils d'un projet, en mono.
- **Liens d'un projet** : un lien seul en `.lien` (bleu, souligné, ↗) ; plusieurs liens dans un `p.liens` (rangée qui passe à la ligne, 44 px de haut), jamais séparés par des points médians.
- **Pastille** : type d'étape de la frise (poste, école, associatif, distinction).
- **Carte** : SVG 1000 × 600, points d'outils colorés par domaine, projets numérotés au barycentre, légende et liste de projets cliquables.
- **Frise** : dates manuscrites à gauche, trait rouge qui se remplit au défilement.
- **En-tête** : signature, liens de section, bouton de langue (EN sur la page française, FR sur la page anglaise ; un lien, même style que le bouton de thème), bouton de thème. Sous 701 px, les liens passent dans un menu déroulant (`.top__menu`, `aria-expanded`, fermeture par Échap, clic à l'extérieur ou choix d'un lien). Sans JavaScript, les liens restent affichés et passent à la ligne.
- **Carte, détail** : aide d'une ligne au-dessus, SVG pleine largeur, puis deux colonnes « Domaines et outils » (chaque domaine liste ses outils en mono) et « Projets ». Sous 701 px : étiquettes du SVG masquées, points agrandis, la liste des domaines fait office de légende lisible. Seuls les boutons de légende et de projets sont focusables au clavier, pas les points. Les étiquettes se placent automatiquement (première position libre autour du point) : pas de décalage réglé à la main.
- **Jeu de César** : chiffre l'adresse e-mail, qui reste aussi en clair dans Contact (le texte le dit). Seul le succès est annoncé aux lecteurs d'écran (`role="status"`).

## Règles d'écriture
Le site existe en français (`index.html`, langue d'origine) et en anglais (`en/index.html`), avec le même balisage. Toute modification de texte ou de structure se fait dans les deux pages. Les textes écrits par `main.js` passent par `T(fr, en)` ou `TRAD`.

Première personne, phrases courtes, du concret (chiffres réels, noms d'outils, ce qui a été fait). Casse de phrase. Les notes manuscrites sont des apartés, pas des titres. Pas de chaînes « A · B · C » : une virgule ou une phrase. Les flèches ne servent qu'à dire où va un lien (↗ nouvel onglet, ↓ plus bas, ↑ en haut).

## À ne pas faire
- Pas de couleur codée en dur dans les composants : tout passe par les tokens (exceptions actuelles à résorber : bloc Cyber, `.flux__fin` en sombre).
- Pas de texte de moins de 18,66 px gras en `--red` ou `--ink-3` sur le papier clair.
- Pas de cible cliquable de moins de 44 px de haut (liens d'en-tête, bouton de thème, légende et projets de la carte, bouton du César, pied de page).
- Pas de `data-rv` (apparition au défilement) sur ce qui est visible au chargement : dans l'accueil, `main.js` déclenche l'apparition tout de suite.
- Pas de nouvel effet manuscrit (souligné, entouré, tampon) sans en retirer un autre : voir le budget d'annotations.
- Pas de bandeau de chiffres clés ni de numérotation « n° 1, 2, 3 » des projets.
- Pas d'inclinaison ni de déplacement au survol sur les cartes de contenu (certifications, chips) : seuls les boutons et les croquis bougent.

## Journal
- 2026-11-14 : direction « page de carnet annotée » (commit bc5f4b0).
- 2026-12-08 : audit (trop d'annotations, moment signature non choisi, carte illisible sur mobile, pas de navigation mobile, jeu de César incohérent avec l'adresse en clair).
- 2026-12-08 : corrections rapides. Entouré de « cybersécurité » agrandi, tokens `--stamp*` pour des tampons lisibles, source de la carte en `--ink-2`, accueil animé au chargement plutôt qu'au défilement, bouton de thème nommé « Passer en mode nuit/jour », cibles de 44 px.
- 2026-12-08 : suite de l'audit. Menu mobile ; carte pleine largeur choisie comme moment signature, avec outils listés par domaine ; bandeau de chiffres, numéros de projets, soulignés des h2 et notes vides retirés ; tampons et pastilles en grotesque ; ombres dures limitées aux boutons et à la carte ; texte du César aligné sur l'adresse en clair ; fichiers de l'ancienne version supprimés.
- 2026-12-08 : version anglaise (`/en/`) et bouton FR/EN ; Vérif'Afrique, Phantom Imports et TypeScript ajoutés à la carte, projection recalculée ; placement automatique des étiquettes ; textes humanisés.
