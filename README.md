# 100 Convictions

*(anciens noms de travail : À Contre-Sens, Sans Conviction)*

> Convaincs sans être convaincu.

Jeu de débat entre amis, de 3 à 6 joueurs réunis dans la même pièce, sur **un seul téléphone**.
À chaque manche, le hasard attribue les positions POUR et CONTRE ; un arbitre humain juge la prestation
du joueur actif (0, 1 ou 2 points). Objectif : 4 ou 6 points (6 par défaut), débat de 90 s par défaut.
Quand un joueur l'atteint, on finit le tour de table ; si plusieurs joueurs ont atteint l'objectif,
une manche ultime en duel les départage.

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
3. Le jeu est publié sur `https://100convictions.fr/` (domaine personnalisé ; fichier `public/CNAME`).

### Autre hébergeur statique (Netlify, Vercel, Cloudflare Pages…)

Commande de build `npm run build`, dossier publié `dist`. Si le jeu est servi dans un sous-dossier,
les chemins relatifs (`./`) le gèrent tout seuls ; `BASE_PATH` peut forcer un chemin absolu.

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
- `freeVersionOptionalOnly` : en version gratuite, seules les familles « optional » (Morale & tabous) se désactivent ; la version complète (payante, interrupteur de test dans Réglages en attendant l'achat intégré) permet de choisir toutes les familles.
- `penalties` : seule la pénalité −1 de PREUVE ! est chiffrée pour la V1.
- `allowNegativeGain` / `minScore` : les pénalités peuvent retirer des points déjà acquis (gain = note − pénalités), sans que le score descende sous `minScore` (0).
- `finishTableRound` : finir le tour de table quand un joueur atteint l'objectif (sinon victoire immédiate).
- `finalRule` : manche ultime entre tous les joueurs ayant atteint l'objectif (`allQualified`) ou seulement entre ex æquo en tête (`tieOnly`).
- `effects[].minPlayers` : PORTE-PAROLE et TOUS CONTRE 1 à partir de 4 joueurs.
- `recycleWhenExhausted` : remise en jeu des questions quand toutes ont été jouées.

## Choix de la V1

- Le contradicteur est tiré au hasard parmi les autres joueurs ; l'arbitre est tiré parmi les joueurs restants
  en favorisant ceux qui ont le moins arbitré.
- Le chronomètre repose sur une heure de fin : il reste exact après une mise en veille ou un rechargement.
  « Le dernier mot » a son propre minuteur de 30 s.
- Les perturbations s'annoncent après le tirage du duel, avant la révélation du sujet (jamais pendant le débat) ;
  l'arbitre les saisit et peut annuler une erreur (jeton rendu) tant que le sujet n'est pas révélé.
  Pendant le débat, il peut terminer « Tous contre 1 ». Le minuteur du « Dernier mot » démarre avec le débat.
- Dernier tour : seuls jouent les joueurs qui peuvent encore atteindre l'objectif (à 2 points ou moins, la note maximale étant de 2).
- Manche ultime : thème tiré au sort, duel POUR/CONTRE entre finalistes, l'arbitre désigne le vainqueur.
  Avec 3 finalistes ou plus, le vainqueur d'un duel affronte le finaliste suivant. Pas de perturbation ni de HELP.
- Avatars : dessins provisoires en SVG, à remplacer par les illustrations définitives.
- Les icônes PNG se régénèrent depuis `public/icons/icon.svg` avec `npm run icons` (nécessite Playwright).

## Appli iPhone et Android (Capacitor)

Le même code est emballé en applis natives avec [Capacitor](https://capacitorjs.com) (identifiant `fr.centconvictions.app`).

- `npm run build:app` : construit le jeu et le copie dans les projets `android/` et `ios/`.
- Android : ouvrir `android/` dans Android Studio (ou un service comme Codemagic) pour produire le fichier `.aab` à envoyer sur Google Play.
- iPhone : ouvrir `ios/App/App.xcodeproj` dans Xcode (Mac obligatoire, ou Codemagic) pour envoyer sur App Store Connect. L'appli est déclarée pour iPhone uniquement, en portrait.
- Icônes et écran de démarrage : sources dans `assets/`, régénérées avec `npx @capacitor/assets generate`.
- Achat intégré « Version complète » : produit non consommable `version_complete` à créer à l'identique dans App Store Connect et la Play Console (`src/purchase/purchase.ts`). La version web garde un interrupteur de test dans les Réglages.
- Pages publiques demandées par les stores : `public/confidentialite.html` et `public/aide.html` (générées par `python3 scripts/make-pages.py <e-mail de contact>`).
- Captures d'écran des stores (1320 × 2868) : `store/captures/`.
