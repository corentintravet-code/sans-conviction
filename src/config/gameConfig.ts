/**
 * Paramètres du jeu. Tout ce qui n'est pas encore validé par les tests de jeu
 * se règle ici, sans toucher à la logique du moteur.
 */
export type ThemeId = 'societe' | 'politique' | 'futur' | 'touchy' | 'absurde';
export type EffectId = 'preuve' | 'porteParole' | 'sansTonArgument' | 'tousContre1' | 'dernierMot';
export type AvatarId = 'logicien' | 'diplomate' | 'provocateur' | 'sceptique' | 'reveur' | 'avocat';

export interface ThemeDef {
  id: ThemeId;
  color: string;
  /** Peut être désactivée au démarrage (ex. « Sujets touchy »). */
  optional: boolean;
}

export interface EffectDef {
  id: EffectId;
  /** Durée d'un minuteur propre à l'effet (ex. Le dernier mot : 30 s). */
  durationSec?: number;
  /** Le HELP est interdit tant que cet effet est actif. */
  blocksHelp?: boolean;
  /** Nombre minimal de joueurs pour que l'effet ait un sens (ex. il faut des « autres » non arbitres). */
  minPlayers?: number;
}

export interface PenaltyDef {
  id: string;
  /** Points retirés du gain de la manche. */
  value: number;
  /** Pénalité proposée à l'arbitre uniquement si cet effet a été joué. */
  linkedEffect?: EffectId;
}

export interface GameConfig {
  /** Objectifs proposés à la création de la partie. */
  winScoreOptions: number[];
  defaultWinScore: number;
  /**
   * Fin de partie. true : quand un joueur atteint l'objectif, on finit le tour de table
   * avec les joueurs qui peuvent encore l'atteindre. false : victoire immédiate.
   */
  finishTableRound: boolean;
  /**
   * Qui va en manche ultime à la fin du tour :
   * 'allQualified' = tous les joueurs ayant atteint l'objectif (s'il y en a au moins 2) ;
   * 'tieOnly' = seulement les ex æquo en tête (sinon le meilleur score gagne).
   */
  finalRule: 'allQualified' | 'tieOnly';
  minPlayers: number;
  maxPlayers: number;
  debateDurations: number[];
  defaultDebateSec: number;
  perturbationTokens: number;
  helpTokens: number;
  /** Nombre minimal de joueurs pour pouvoir utiliser un HELP. */
  helpMinPlayers: number;
  verdictNotes: number[];
  /** Gain net = max(0, note − pénalités) si false. */
  allowNegativeGain: boolean;
  /** Score plancher : les pénalités ne font jamais descendre un joueur en dessous. */
  minScore: number;
  /**
   * Version gratuite : seules les familles « optional » peuvent être désactivées.
   * Version complète (payante) : le groupe choisit librement ses familles.
   */
  freeVersionOptionalOnly: boolean;
  /** Comment choisir la famille : uniforme parmi les familles actives qui ont encore des questions. */
  themeDraw: 'uniform' | 'weightedByRemaining';
  /** Quand toutes les questions actives sont épuisées : on remet le paquet à zéro. */
  recycleWhenExhausted: boolean;
  /** Un même effet peut-il être joué deux fois pendant la même manche ? */
  allowSameEffectTwicePerRound: boolean;
  /** Nombre maximal de HELP par manche (null = limité par les jetons). */
  maxHelpPerRound: number | null;
  themes: ThemeDef[];
  effects: EffectDef[];
  penalties: PenaltyDef[];
  avatars: AvatarId[];
}

export const DEFAULT_CONFIG: GameConfig = {
  winScoreOptions: [5, 7, 10, 15, 20],
  defaultWinScore: 7,
  finishTableRound: true,
  finalRule: 'allQualified',
  minPlayers: 3,
  maxPlayers: 6,
  debateDurations: [90, 120, 180],
  defaultDebateSec: 90,
  perturbationTokens: 2,
  helpTokens: 2,
  helpMinPlayers: 4,
  verdictNotes: [0, 1, 2],
  allowNegativeGain: true,
  minScore: 0,
  freeVersionOptionalOnly: true,
  themeDraw: 'uniform',
  recycleWhenExhausted: true,
  allowSameEffectTwicePerRound: false,
  maxHelpPerRound: null,
  themes: [
    { id: 'societe', color: '#ff8a2a', optional: false },
    { id: 'politique', color: '#3d8bff', optional: false },
    { id: 'futur', color: '#a35bff', optional: false },
    { id: 'touchy', color: '#ff4fa3', optional: true },
    { id: 'absurde', color: '#a6f23a', optional: false },
  ],
  effects: [
    { id: 'preuve' },
    { id: 'porteParole', minPlayers: 4 },
    { id: 'sansTonArgument' },
    { id: 'tousContre1', blocksHelp: true, minPlayers: 4 },
    { id: 'dernierMot', durationSec: 30 },
  ],
  penalties: [{ id: 'preuve', value: 1, linkedEffect: 'preuve' }],
  avatars: ['logicien', 'diplomate', 'provocateur', 'sceptique', 'reveur', 'avocat'],
};

export const AVATAR_COLORS: Record<AvatarId, string> = {
  logicien: '#2bb8ff',
  diplomate: '#ffd21f',
  provocateur: '#ff2f9a',
  sceptique: '#9b4dff',
  reveur: '#59e02b',
  avocat: '#ff7a1a',
};

export function themeColor(config: GameConfig, id: ThemeId): string {
  return config.themes.find((t) => t.id === id)?.color ?? '#ffffff';
}
