/**
 * Tous les textes de l'interface. Pour traduire le jeu, copier ce fichier
 * (ex. en.ts) en gardant les mêmes clés, puis changer l'import dans i18n/index.ts.
 */
import type { AvatarId, EffectId, ThemeId } from '../config/gameConfig';
import type { EffectRefusal, HelpRefusal, SetupError } from '../engine/game';

export const fr = {
  appName: '100 Convictions',
  tagline: 'Convaincs sans être convaincu.',

  home: {
    newGame: 'Nouvelle partie',
    resume: 'Reprendre la partie',
    resumeInfo: (round: number, leader: string) => `Manche ${round} · en tête : ${leader}`,
    rules: 'Règles rapides',
    settings: 'Réglages',
    confirmErase: 'Une partie est en cours. La remplacer par une nouvelle ?',
  },

  common: {
    back: 'Retour',
    cancel: 'Annuler',
    confirm: 'Confirmer',
    close: 'Fermer',
    next: 'Continuer',
    yes: 'Oui',
    no: 'Non',
    points: (n: number) => `${n} pt${Math.abs(n) > 1 ? 's' : ''}`,
    rank: (n: number) => (n === 1 ? '1er' : `${n}e`),
    menu: 'Menu',
    home: 'Accueil (partie sauvegardée)',
  },

  setup: {
    title: 'Les joueurs',
    subtitle: 'Entrez les prénoms dans l’ordre où vous êtes assis autour de la table.',
    namePlaceholder: (i: number) => `Joueur ${i}`,
    addPlayer: 'Ajouter un joueur',
    remove: 'Retirer',
    moveUp: 'Monter',
    moveDown: 'Descendre',
    chooseAvatar: 'Choisir un personnage',
    firstPlayer: 'Qui commence ?',
    firstPlayerHint: 'Le premier à avoir eu le droit de vote (le plus âgé).',
    starts: 'Commence',
    arbiter: 'Arbitre',
    fixedArbiter: 'Arbitre unique',
    fixedArbiterHint: 'Une personne arbitre toute la partie et ne joue pas. Cochez « Arbitre » à côté de son prénom.',
    duration: 'Durée du débat',
    winScore: 'Objectif de points (premier arrivé à…)',
    winScoreValue: (n: number) => `${n}`,
    seconds: (s: number) => `${s} s`,
    themes: 'Familles de questions',
    themeOff: 'désactivée',
    start: 'Lancer la partie',
    errors: {
      tooFewPlayers: 'Il faut au moins 3 joueurs.',
      tooManyPlayers: '6 joueurs maximum.',
      emptyName: 'Chaque joueur doit avoir un prénom.',
      duplicateName: 'Deux joueurs ont le même prénom.',
      duplicateAvatar: 'Chaque joueur doit choisir un personnage différent.',
      noTheme: 'Activez au moins une famille de questions.',
      badFirstPlayer: 'Choisissez qui commence.',
      badWinScore: 'Choisissez un objectif de points.',
      badArbiter: 'Choisissez l’arbitre unique (il ne peut pas commencer).',
    } satisfies Record<SetupError, string>,
  },

  /** Version gratuite (limitée) et incitation à la version complète. */
  free: {
    title: 'Version gratuite',
    home: (n: number, total: string) => `Version gratuite : ${n} sujets sur plus de ${total}, sans « Morale & tabous ».`,
    setup: (n: number, total: string) => `${n} sujets tirés au sort parmi plus de ${total}. La famille « Morale & tabous » et le choix des familles sont réservés à la version complète.`,
    exhausted: (n: number, total: string) => `Vous avez joué les ${n} sujets gratuits : ils vont maintenant revenir. Débloquez plus de ${total} sujets dans les Réglages.`,
    pitch: (total: string) => `🔓 Version complète : plus de ${total} sujets, 9× plus de débats, et les sujets qui piquent.`,
    cta: 'Débloquer la version complète',
    paidOnly: 'version complète',
  },

  /** Rappel d'impartialité affiché à l'arbitre pendant le débat et le verdict. */
  impartial: 'Arbitre : juge la prestation, pas l’opinion. Oublie tes convictions et ton classement.',

  ranking: {
    title: 'Classement',
    initialTitle: 'Tout le monde part de zéro',
    goal: (n: number) => `Premier à ${n} points`,
    nextTurn: (name: string) => `Au tour de ${name}`,
    fixedArbiter: (name: string) => `Arbitre de la partie : ${name}`,
    startRound: 'Lancer la manche',
    gained: (name: string, n: number) =>
      n > 0 ? `${name} gagne ${n} point${n > 1 ? 's' : ''} !` : n < 0 ? `${name} perd ${-n} point${n < -1 ? 's' : ''} !` : `${name} ne marque pas cette fois.`,
    tokens: 'Jetons',
    finalLap: (name: string, goal: number, min: number) =>
      `Dernier tour ! ${name} a atteint ${goal} points. On finit le tour de table : seuls les joueurs à ${min} points ou plus jouent encore.`,
    ultimateIntro: (names: string, theme: string) => `Plusieurs joueurs ont atteint l’objectif ! Manche ultime entre ${names}, sur le thème « ${theme} ».`,
    ultimateNext: (winner: string, next: string) => `${winner} remporte le duel et affronte maintenant ${next}.`,
    startUltimate: 'Lancer la manche ultime',
  },

  duel: {
    round: (n: number) => `Manche ${n}`,
    active: 'Joueur actif',
    opponent: 'Contradicteur',
    arbiter: 'Arbitre',
    drawing: 'Tirage du contradicteur…',
    vs: 'VS',
    reveal: 'Révéler le sujet',
    perturbTitle: 'Perturbations',
    perturbHint: 'C’est le moment : annoncez vos perturbations avant la révélation du sujet.',
    ultimateTitle: 'Manche ultime',
    finalist: 'Finaliste',
  },

  reveal: {
    theme: 'Thème',
    subject: 'Le sujet',
    spinning: 'Qui défend quoi ?',
    defends: 'défend',
    startDebate: 'Lancer le débat',
    handTo: (name: string) => `Donnez le téléphone à l’arbitre : ${name}`,
  },

  debate: {
    title: 'Débat',
    pause: 'Pause',
    resume: 'Reprendre',
    paused: 'En pause',
    timeUp: 'Temps écoulé !',
    startsFirst: (name: string) => `${name} commence.`,
    perturbation: 'Perturbation',
    help: 'HELP',
    toVerdict: 'Passer au verdict',
    confirmVerdict: 'Terminer le débat et passer au verdict ?',
    activeEffects: 'Effets joués',
    endEffect: 'Terminer',
    undo: 'Annuler',
    ended: 'terminé',
    helps: 'Appels à un ami',
    helpBy: (helper: string) => `Aide de ${helper}`,
    whoPlays: 'Qui joue la perturbation ?',
    whichEffect: 'Quel effet ?',
    tokensLeft: (n: number) => `${n} jeton${n > 1 ? 's' : ''}`,
    helpTitle: (name: string) => `${name} appelle un ami`,
    whoHelps: 'Qui vient en aide ?',
    lastWord: 'Le dernier mot',
    arbiterHint: 'L’arbitre gère la parole et saisit les actions annoncées à voix haute.',
  },

  verdict: {
    title: 'Verdict',
    question: (name: string) => `Combien de points pour ${name} ?`,
    arbiterSays: (name: string) => `${name}, à toi de juger la prestation.`,
    penalties: 'Pénalités',
    penaltyProof: 'PREUVE ! non fournie',
    net: 'Résultat de la manche',
    floor: (n: number) => `Le score ne descend pas sous ${n}.`,
    confirm: 'Valider le verdict',
    noPenaltyAvailable: 'Aucune pénalité possible cette manche.',
    ultimateQuestion: 'Qui a le plus convaincu ?',
    ultimateHint: (name: string) => `${name}, désigne le vainqueur de la manche ultime.`,
    ultimateConfirm: (name: string) => `Désigner ${name} vainqueur`,
  },

  victory: {
    title: 'Victoire !',
    winner: (name: string) => `${name} remporte la partie`,
    finalRanking: 'Classement final',
    replay: 'Rejouer avec les mêmes joueurs',
    newGame: 'Nouvelle partie',
    home: 'Accueil',
    rounds: (n: number) => `${n} manche${n > 1 ? 's' : ''} jouée${n > 1 ? 's' : ''}`,
    byUltimate: 'Vainqueur de la manche ultime',
  },

  settings: {
    title: 'Réglages',
    sound: 'Effets sonores',
    reducedMotion: 'Réduire les animations',
    fullVersionTest: 'Version complète (test)',
    fullVersionTestHint: 'Version web de test : débloque tous les sujets et le choix des familles.',
    fullTitle: 'Version complète',
    fullPitch: (total: string) => `Plus de ${total} sujets au lieu de 20, la famille « Morale & tabous » et le libre choix des familles à chaque partie. Achat unique, sans abonnement.`,
    fullOwned: 'Version complète débloquée',
    fullBuy: (price: string) => `Débloquer pour ${price}`,
    fullDefaultPrice: '4,99 €',
    fullBusy: 'Patientez…',
    restore: 'Restaurer mes achats',
    purchaseErrors: {
      buy: 'L’achat n’a pas abouti. Réessayez plus tard.',
      restore: 'Impossible de vérifier vos achats. Vérifiez votre connexion.',
      unavailable: 'L’achat est indisponible pour le moment. Vérifiez votre connexion.',
      nothingToRestore: 'Aucun achat trouvé sur ce compte.',
    },
    help: 'Aide et contact',
    privacy: 'Confidentialité',
    eraseGame: 'Effacer la partie en cours',
    confirmErase: 'Effacer définitivement la partie en cours ?',
    erased: 'Partie effacée.',
    about: 'Aucune donnée collectée : tout reste sur ce téléphone.',
  },

  positions: { POUR: 'POUR', CONTRE: 'CONTRE' },

  themes: {
    societe: 'Vie quotidienne',
    politique: 'Politique & société',
    futur: 'Tech & futur',
    touchy: 'Morale & tabous',
    absurde: 'Débats absurdes',
  } satisfies Record<ThemeId, string>,

  /** Une ligne d'exemples par famille, pour comprendre ce qu'elle contient. */
  themeHints: {
    societe: 'Couple, amitié, famille, école, travail, réseaux sociaux',
    politique: 'Vote, impôts, salaires, justice, armée, Europe',
    futur: 'Intelligence artificielle, robots, génétique, espace, climat',
    touchy: 'Vie et mort, religion, liberté d’expression, animaux, éthique',
    absurde: 'Duels de héros, nourriture, sport, films et culture pop',
  } satisfies Record<ThemeId, string>,

  effects: {
    preuve: { name: 'PREUVE !', rule: 'Donner un exemple concret et vérifiable. À défaut, l’arbitre applique −1 point.' },
    porteParole: { name: 'PORTE-PAROLE', rule: 'Le joueur actif ne parle plus ; les autres désignent un porte-parole qui défend sa position.' },
    sansTonArgument: { name: 'SANS TON ARGUMENT', rule: 'Le joueur actif abandonne son argument principal et poursuit autrement.' },
    tousContre1: { name: 'TOUS CONTRE 1', rule: 'Chaque participant non arbitre peut formuler une objection courte. Pas de HELP pendant cet effet.' },
    dernierMot: { name: 'LE DERNIER MOT', rule: '30 secondes pour convaincre, puis la parole passe à l’adversaire, sans retour.' },
  } satisfies Record<EffectId, { name: string; rule: string }>,

  effectRefusals: {
    notNow: 'Seulement avant la révélation du sujet.',
    ultimate: 'Pas de perturbation pendant la manche ultime.',
    tooFewPlayers: 'À partir de 4 joueurs.',
    isActive: 'Le joueur actif ne peut pas se perturber.',
    isArbiter: 'L’arbitre ne joue pas de perturbation.',
    noToken: 'Plus de jeton Perturbation.',
    alreadyActive: 'Déjà joué cette manche.',
    unknownPlayer: 'Joueur inconnu.',
  } satisfies Record<EffectRefusal, string>,

  helpRefusals: {
    notDebate: 'Seulement pendant le débat.',
    ultimate: 'Pas de HELP pendant la manche ultime.',
    tooFewPlayers: 'HELP disponible à partir de 4 joueurs.',
    noToken: 'Plus de jeton HELP.',
    blockedByEffect: 'Pas de HELP pendant « Tous contre 1 ».',
    badHelper: 'Ce joueur ne peut pas aider.',
    roundLimit: 'Limite de HELP atteinte pour cette manche.',
  } satisfies Record<HelpRefusal, string>,

  verdictNotes: [
    { label: '0', title: 'Pas convaincant', criterion: 'Mauvaise argumentation, hors sujet ou pas de réponse aux questions.' },
    { label: '+1', title: 'Bancal', criterion: 'Position défendue, mais arguments fragiles et réponses incomplètes.' },
    { label: '+2', title: 'Sujet maîtrisé', criterion: 'Bonne argumentation et réponses pertinentes aux questions.' },
  ],

  avatars: {
    logicien: { name: 'Le Logicien', desc: 'Analyse, structure et argumente.' },
    diplomate: { name: 'Le Diplomate', desc: 'Écoute, nuance et cherche le compromis.' },
    provocateur: { name: 'Le Provocateur', desc: 'Bouscule les idées et sort de la zone de confort.' },
    sceptique: { name: 'Le Sceptique', desc: 'Questionne, vérifie et demande des preuves.' },
    reveur: { name: 'Le Rêveur', desc: 'Imagine, explore des possibilités et voit plus loin.' },
    avocat: { name: 'L’Avocat du diable', desc: 'Défend l’inattendu et renverse les évidences.' },
  } satisfies Record<AvatarId, { name: string; desc: string }>,

  rules: {
    title: 'Règles rapides',
    sections: [
      {
        h: 'Le but',
        p: 'Atteindre l’objectif de points (4 ou 6 points, choisi en début de partie). Chaque manche, un joueur défend une position tirée au hasard — POUR ou CONTRE — peu importe ce qu’il pense vraiment.',
      },
      {
        h: 'Une manche',
        p: 'Le téléphone tire un contradicteur et un arbitre parmi les autres joueurs (ou garde l’arbitre unique si vous avez choisi cette option), puis un sujet et les positions. Le joueur actif ouvre le débat ; le contradicteur défend la position opposée. Tout se joue à l’oral.',
      },
      {
        h: 'Le verdict',
        p: 'À la fin du chrono, l’arbitre donne 0, 1 ou 2 points au joueur actif. Seul le joueur actif marque des points.',
      },
      {
        h: 'Perturbations',
        p: 'Chaque joueur a 2 jetons pour toute la partie. Ceux qui ne sont ni joueur actif ni arbitre peuvent en jouer contre le joueur actif, une fois le duel tiré et AVANT la révélation du sujet (jamais pendant le débat) : PREUVE !, PORTE-PAROLE, SANS TON ARGUMENT, TOUS CONTRE 1, LE DERNIER MOT. PORTE-PAROLE et TOUS CONTRE 1 : à partir de 4 joueurs. Annoncez-la à voix haute ; l’arbitre la saisit.',
      },
      {
        h: 'HELP',
        p: 'À partir de 4 joueurs, le joueur actif peut appeler un ami (ni l’adversaire, ni l’arbitre) à l’aide. 2 jetons par joueur. Interdit pendant « Tous contre 1 ».',
      },
      {
        h: 'Fin de partie',
        p: 'Quand un joueur atteint l’objectif, on finit le tour de table par équité : seuls jouent encore ceux qui peuvent l’atteindre (à 2 points ou moins de l’objectif). Un seul joueur à l’objectif : il gagne. Deux ou plus : manche ultime, en duel sur un thème tiré au sort ; l’arbitre désigne le vainqueur.',
      },
    ],
    neutral: 'L’application organise le jeu ; elle ne juge jamais une opinion.',
  },
};

export type Strings = typeof fr;
