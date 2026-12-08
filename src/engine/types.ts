import type { AvatarId, EffectId, GameConfig, ThemeId } from '../config/gameConfig';
import type { Timer } from './timer';

export type Position = 'POUR' | 'CONTRE';

export interface Player {
  id: string;
  name: string;
  avatar: AvatarId;
  score: number;
  perturbations: number;
  help: number;
  /** Nombre de fois où le joueur a été arbitre (pour la rotation). */
  arbiterCount: number;
}

export interface PlayedEffect {
  effect: EffectId;
  by: string;
  active: boolean;
  timer?: Timer;
}

export interface UsedHelp {
  helperId: string;
}

export type Phase =
  | 'ranking' // classement (avant la première manche et entre les manches)
  | 'duel' // tirage du joueur actif, de l'adversaire et de l'arbitre
  | 'reveal' // thème, sujet et POUR / CONTRE
  | 'debate' // débat chronométré
  | 'verdict' // l'arbitre note
  | 'victory';

export type RoundKind = 'normal' | 'ultimate';

export interface Round {
  kind: RoundKind;
  number: number;
  activeId: string;
  opponentId: string;
  arbiterId: string;
  theme: ThemeId;
  questionId: string;
  activePosition: Position;
  timer: Timer;
  effects: PlayedEffect[];
  helps: UsedHelp[];
}

export interface RoundResult {
  number: number;
  activeId: string;
  opponentId: string;
  arbiterId: string;
  questionId: string;
  theme: ThemeId;
  activePosition: Position;
  note: number;
  penalty: number;
  gain: number;
  scoreAfter: number;
}

export interface FinalDuel {
  aId: string;
  bId: string;
  winnerId: string;
  questionId: string;
}

/** Manche ultime : duels entre finalistes sur un même thème jusqu'à ce qu'il n'en reste qu'un. */
export interface Ultimate {
  theme: ThemeId;
  /** Finalistes encore en lice, dans l'ordre de passage. */
  contenders: string[];
  duels: FinalDuel[];
}

export interface GameSettings {
  winScore: number;
  debateSec: number;
  enabledThemes: ThemeId[];
  /** Version gratuite : seules les questions gratuites sont tirées. */
  limited?: boolean;
}

export interface GameState {
  schema: 2;
  id: string;
  createdAt: number;
  config: GameConfig;
  settings: GameSettings;
  players: Player[]; // ordre autour de la table = ordre des tours
  turnIndex: number;
  /** Joueur qui ouvre chaque tour de table. */
  firstIndex: number;
  /** Un joueur a atteint l'objectif : on finit le tour de table. */
  finalLap: boolean;
  ultimate: Ultimate | null;
  /** Arbitre unique : il arbitre toutes les manches et ne joue pas. */
  fixedArbiterId?: string | null;
  phase: Phase;
  round: Round | null;
  usedQuestionIds: string[];
  history: RoundResult[];
  /** Gain de la dernière manche, pour l'animation du classement. */
  lastResult: RoundResult | null;
  winnerId: string | null;
  seed: number;
}

export interface PlayerSetup {
  name: string;
  avatar: AvatarId;
}

export interface GameSetup {
  players: PlayerSetup[];
  firstPlayerIndex: number;
  winScore: number;
  debateSec: number;
  enabledThemes: ThemeId[];
  /** Option « arbitre unique » : index du joueur qui arbitre toute la partie. */
  fixedArbiterIndex?: number | null;
  /** Partie en version gratuite (questions limitées). */
  limited?: boolean;
}

export type Action =
  | { type: 'BEGIN_ROUND' }
  | { type: 'REVEAL' }
  | { type: 'START_DEBATE'; now: number }
  | { type: 'PAUSE'; now: number }
  | { type: 'RESUME'; now: number }
  | { type: 'END_DEBATE'; now: number }
  | { type: 'PLAY_EFFECT'; by: string; effect: EffectId; now: number }
  | { type: 'END_EFFECT'; index: number; now: number }
  | { type: 'CANCEL_EFFECT'; index: number }
  | { type: 'USE_HELP'; helperId: string }
  | { type: 'CANCEL_HELP'; index: number }
  | { type: 'SUBMIT_VERDICT'; note: number; penalties: Record<string, number> }
  | { type: 'SUBMIT_FINAL'; winnerId: string };
