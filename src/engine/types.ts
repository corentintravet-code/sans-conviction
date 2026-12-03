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

export interface Round {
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

export interface GameSettings {
  debateSec: number;
  enabledThemes: ThemeId[];
}

export interface GameState {
  schema: 1;
  id: string;
  createdAt: number;
  config: GameConfig;
  settings: GameSettings;
  players: Player[]; // ordre autour de la table = ordre des tours
  turnIndex: number;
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
  debateSec: number;
  enabledThemes: ThemeId[];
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
  | { type: 'SUBMIT_VERDICT'; note: number; penalties: Record<string, number> };
