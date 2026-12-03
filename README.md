# Sans Conviction

> Convaincs sans être convaincu.

Jeu de débat entre amis, de 3 à 6 joueurs réunis dans la même pièce, sur **un seul téléphone**.
À chaque manche, le hasard attribue les positions POUR et CONTRE ; un arbitre humain juge la prestation
du joueur actif (0 à 3 points). Le premier à 15 points gagne.

Application web installable (PWA) : iPhone, Android et navigateur, jouable hors connexion après la
première ouverture. Aucun compte, aucun serveur, aucune IA, aucune télémétrie : la partie est
enregistrée uniquement sur le téléphone.

## Installer sur un téléphone

1. Ouvrir l'adresse du jeu dans le navigateur.
2. **iPhone (Safari)** : bouton Partager → « Sur l'écran d'accueil ».
   **Android (Chrome)** : menu ⋮ → « Installer l'application ».

## Développement

Prérequis : [Node.js](https://nodejs.org) 20 ou plus.

```bash
npm install        # installer les dépendances
npm run dev        # lancer en local (http://localhost:5173)
npm test           # tests du moteur de jeu
npm run build      # version de production dans dist/
npm run preview    # tester la version de production (http://localhost:4173)
```

Pour tester sur un téléphone pendant le développement : `npm run dev -- --host`, puis ouvrir l'adresse
« Network » affichée, depuis un téléphone sur le même Wi‑Fi.

## Déploiement

### GitHub Pages (gratuit si le dépôt est public, ou avec un abonnement GitHub payant si le dépôt est privé)

1. Dans le dépôt : **Settings → Pages → Source : GitHub Actions**.
2. Onglet **Actions** → « Déployer sur GitHub Pages » → **Run workflow**.
3. Le jeu est publié sur `https://<compte>.github.io/sans-conviction/`.

### Autre hébergeur statique (Netlify, Vercel, Cloudflare Pages…)

Commande de build `npm run build`, dossier publié `dist`. Si le jeu est servi dans un sous-dossier,
définir la variable `BASE_PATH` (ex. `BASE_PATH=/sans-conviction/`).

## Organisation du code

| Dossier | Contenu |
|---|---|
| `src/config/gameConfig.ts` | **Tous les réglages du jeu** : seuil de victoire, durées, jetons, couleurs des familles, effets, pénalités, mode de tirage des thèmes. |
| `src/data/questions.json` | Les questions : `id` stable, `theme`, `texte`, `valide`. Les questions `valide: false` et les doublons sont ignorés. |
| `src/engine/` | Moteur de jeu pur (sans interface) : tirages, rôles, perturbations, HELP, verdict, classement, victoire, chronomètre. |
| `src/i18n/fr.ts` | Tous les textes affichés (prêt pour une traduction). |
| `src/ui/` | Écrans React et styles. |
| `src/storage/` | Sauvegarde locale de la partie et des réglages. |
| `tests/` | Tests automatiques du moteur. |

### Modifier les questions

Éditer `src/data/questions.json`. Familles possibles : `societe`, `politique`, `futur`, `touchy`, `absurde`.
Garder les `id` existants (ils servent à ne pas répéter un sujet dans une partie) ; en ajouter de nouveaux
à la suite (ex. `abs-035`).

### Règles encore à valider (réglables dans `gameConfig.ts`)

- `themeDraw` : famille tirée uniformément (`uniform`) ou question tirée parmi toutes (`weightedByRemaining`).
- `allowSameEffectTwicePerRound` : un même effet de perturbation deux fois dans une manche.
- `maxHelpPerRound` : limite de HELP par manche.
- `penalties` : seule la pénalité −1 de PREUVE ! est chiffrée pour la V1.
- `allowNegativeGain` : gain net = max(0, note − pénalités) par défaut.
- `recycleWhenExhausted` : remise en jeu des questions quand toutes ont été jouées.

## Choix de la V1

- Le contradicteur est tiré au hasard parmi les autres joueurs ; l'arbitre est tiré parmi les joueurs restants
  en favorisant ceux qui ont le moins arbitré.
- Le chronomètre repose sur une heure de fin : il reste exact après une mise en veille ou un rechargement.
  « Le dernier mot » a son propre minuteur de 30 s.
- L'arbitre saisit les perturbations et les HELP annoncés à voix haute ; il peut annuler une saisie erronée
  (le jeton est rendu) et terminer « Tous contre 1 ».
- Avatars : dessins provisoires en SVG, à remplacer par les illustrations définitives.
- Les icônes PNG se régénèrent depuis `public/icons/icon.svg` avec `npm run icons` (nécessite Playwright).
