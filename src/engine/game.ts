import { DEFAULT_CONFIG, type EffectId, type GameConfig, type ThemeId } from '../config/gameConfig';
import type { Question } from '../data/questions';
import { Rng } from './rng';
import { createTimer, pauseTimer, remaining, startTimer } from './timer';
import type { Action, GameSetup, GameState, Player, Round, RoundResult } from './types';

/**
 * Moteur de jeu : fonctions pures. L'interface envoie des actions, le moteur
 * vérifie qu'elles sont permises et renvoie le nouvel état. Une action refusée
 * renvoie l'état inchangé (ce qui empêche aussi les doubles validations).
 */

// ---------------------------------------------------------------- création

export type SetupError = 'tooFewPlayers' | 'tooManyPlayers' | 'emptyName' | 'duplicateName' | 'duplicateAvatar' | 'noTheme' | 'badFirstPlayer';

export function validateSetup(setup: GameSetup, config: GameConfig = DEFAULT_CONFIG): SetupError | null {
  const n = setup.players.length;
  if (n < config.minPlayers) return 'tooFewPlayers';
  if (n > config.maxPlayers) return 'tooManyPlayers';
  const names = setup.players.map((p) => p.name.trim().toLowerCase());
  if (names.some((x) => x === '')) return 'emptyName';
  if (new Set(names).size !== n) return 'duplicateName';
  if (new Set(setup.players.map((p) => p.avatar)).size !== n) return 'duplicateAvatar';
  if (setup.enabledThemes.length === 0) return 'noTheme';
  if (setup.firstPlayerIndex < 0 || setup.firstPlayerIndex >= n) return 'badFirstPlayer';
  return null;
}

export function createGame(setup: GameSetup, seed: number, now: number, config: GameConfig = DEFAULT_CONFIG): GameState {
  const err = validateSetup(setup, config);
  if (err) throw new Error(`Configuration invalide : ${err}`);
  const players: Player[] = setup.players.map((p, i) => ({
    id: `p${i + 1}`,
    name: p.name.trim(),
    avatar: p.avatar,
    score: 0,
    perturbations: config.perturbationTokens,
    help: config.helpTokens,
    arbiterCount: 0,
  }));
  return {
    schema: 1,
    id: `g${now.toString(36)}${(seed >>> 0).toString(36)}`,
    createdAt: now,
    config,
    settings: { debateSec: setup.debateSec, enabledThemes: [...setup.enabledThemes] },
    players,
    turnIndex: setup.firstPlayerIndex,
    phase: 'ranking',
    round: null,
    usedQuestionIds: [],
    history: [],
    lastResult: null,
    winnerId: null,
    seed: seed >>> 0,
  };
}

// ---------------------------------------------------------------- outils

export function playerById(state: GameState, id: string): Player {
  const p = state.players.find((x) => x.id === id);
  if (!p) throw new Error(`Joueur inconnu : ${id}`);
  return p;
}

export function activePlayer(state: GameState): Player {
  return state.players[state.turnIndex];
}

export interface RankedPlayer {
  player: Player;
  rank: number;
}

/** Classement par points décroissants ; même rang en cas d'égalité ; ordre de table conservé. */
export function ranking(players: Player[]): RankedPlayer[] {
  const sorted = players
    .map((player, order) => ({ player, order }))
    .sort((a, b) => b.player.score - a.player.score || a.order - b.order);
  return sorted.map(({ player }) => ({
    player,
    rank: 1 + players.filter((o) => o.score > player.score).length,
  }));
}

export function rankOf(players: Player[], id: string): number {
  return ranking(players).find((r) => r.player.id === id)!.rank;
}

/** Questions encore disponibles, par famille active. */
export function remainingQuestions(state: GameState, questions: Question[]): Question[] {
  const used = new Set(state.usedQuestionIds);
  const enabled = new Set(state.settings.enabledThemes);
  return questions.filter((q) => enabled.has(q.theme) && !used.has(q.id));
}

function drawQuestion(state: GameState, questions: Question[], rng: Rng): { question: Question; used: string[] } {
  const enabled = new Set(state.settings.enabledThemes);
  let used = state.usedQuestionIds;
  let pool = questions.filter((q) => enabled.has(q.theme) && !used.includes(q.id));
  if (pool.length === 0) {
    if (!state.config.recycleWhenExhausted) throw new Error('Plus aucune question disponible');
    // Toutes les questions des familles actives ont été jouées : on remet ces familles en jeu.
    used = used.filter((id) => !questions.some((q) => q.id === id && enabled.has(q.theme)));
    pool = questions.filter((q) => enabled.has(q.theme) && !used.includes(q.id));
    if (pool.length === 0) throw new Error('Aucune question pour les familles actives');
  }
  let question: Question;
  if (state.config.themeDraw === 'uniform') {
    const themes = [...new Set(pool.map((q) => q.theme))] as ThemeId[];
    // Ordre stable des familles pour que le tirage soit reproductible.
    themes.sort((a, b) => state.config.themes.findIndex((t) => t.id === a) - state.config.themes.findIndex((t) => t.id === b));
    const theme = rng.pick(themes);
    question = rng.pick(pool.filter((q) => q.theme === theme));
  } else {
    question = rng.pick(pool);
  }
  return { question, used: [...used, question.id] };
}

// ---------------------------------------------------------------- règles des perturbations et HELP

export type EffectRefusal = 'notDebate' | 'isActive' | 'isArbiter' | 'noToken' | 'alreadyActive' | 'unknownPlayer';

export function checkEffect(state: GameState, by: string, effect: EffectId): EffectRefusal | null {
  const r = state.round;
  if (state.phase !== 'debate' || !r) return 'notDebate';
  const p = state.players.find((x) => x.id === by);
  if (!p) return 'unknownPlayer';
  if (by === r.activeId) return 'isActive';
  if (by === r.arbiterId) return 'isArbiter';
  if (p.perturbations <= 0) return 'noToken';
  if (!state.config.allowSameEffectTwicePerRound && r.effects.some((e) => e.effect === effect)) return 'alreadyActive';
  if (r.effects.some((e) => e.effect === effect && e.active)) return 'alreadyActive';
  return null;
}

export type HelpRefusal = 'notDebate' | 'tooFewPlayers' | 'noToken' | 'blockedByEffect' | 'badHelper' | 'roundLimit';

export function helpBlocked(state: GameState): HelpRefusal | null {
  const r = state.round;
  if (state.phase !== 'debate' || !r) return 'notDebate';
  if (state.players.length < state.config.helpMinPlayers) return 'tooFewPlayers';
  if (playerById(state, r.activeId).help <= 0) return 'noToken';
  const blocking = new Set(state.config.effects.filter((e) => e.blocksHelp).map((e) => e.id));
  if (r.effects.some((e) => e.active && blocking.has(e.effect))) return 'blockedByEffect';
  if (state.config.maxHelpPerRound !== null && r.helps.length >= state.config.maxHelpPerRound) return 'roundLimit';
  return null;
}

/** Joueurs pouvant aider : ni le joueur actif, ni l'adversaire, ni l'arbitre. */
export function availableHelpers(state: GameState): Player[] {
  const r = state.round;
  if (!r) return [];
  return state.players.filter((p) => p.id !== r.activeId && p.id !== r.opponentId && p.id !== r.arbiterId);
}

export function checkHelp(state: GameState, helperId: string): HelpRefusal | null {
  const blocked = helpBlocked(state);
  if (blocked) return blocked;
  if (!availableHelpers(state).some((p) => p.id === helperId)) return 'badHelper';
  return null;
}

/** Nombre maximal de chaque pénalité que l'arbitre peut appliquer pendant cette manche. */
export function penaltyLimits(state: GameState): Record<string, number> {
  const r = state.round;
  const out: Record<string, number> = {};
  for (const p of state.config.penalties) {
    out[p.id] = p.linkedEffect ? (r?.effects.filter((e) => e.effect === p.linkedEffect).length ?? 0) : 3;
  }
  return out;
}

export function computeGain(config: GameConfig, note: number, penalty: number): number {
  const raw = note - penalty;
  return config.allowNegativeGain ? raw : Math.max(0, raw);
}

// ---------------------------------------------------------------- réducteur

export function reduce(state: GameState, action: Action, questions: Question[]): GameState {
  switch (action.type) {
    case 'BEGIN_ROUND': {
      if (state.phase !== 'ranking') return state;
      const rng = new Rng(state.seed);
      const active = activePlayer(state);
      const opponent = rng.pick(state.players.filter((p) => p.id !== active.id));
      const candidates = state.players.filter((p) => p.id !== active.id && p.id !== opponent.id);
      const minCount = Math.min(...candidates.map((p) => p.arbiterCount));
      const arbiter = rng.pick(candidates.filter((p) => p.arbiterCount === minCount));
      const { question, used } = drawQuestion(state, questions, rng);
      const activePosition = rng.next() < 0.5 ? 'POUR' : 'CONTRE';
      const round: Round = {
        number: state.history.length + 1,
        activeId: active.id,
        opponentId: opponent.id,
        arbiterId: arbiter.id,
        theme: question.theme,
        questionId: question.id,
        activePosition,
        timer: createTimer(state.settings.debateSec * 1000),
        effects: [],
        helps: [],
      };
      return {
        ...state,
        seed: rng.seed,
        phase: 'duel',
        round,
        usedQuestionIds: used,
        lastResult: null,
        players: state.players.map((p) => (p.id === arbiter.id ? { ...p, arbiterCount: p.arbiterCount + 1 } : p)),
      };
    }

    case 'REVEAL':
      return state.phase === 'duel' ? { ...state, phase: 'reveal' } : state;

    case 'START_DEBATE': {
      if (state.phase !== 'reveal' || !state.round) return state;
      return { ...state, phase: 'debate', round: { ...state.round, timer: startTimer(state.round.timer, action.now) } };
    }

    case 'PAUSE':
    case 'RESUME': {
      if (state.phase !== 'debate' || !state.round) return state;
      const f = action.type === 'PAUSE' ? pauseTimer : startTimer;
      const r = state.round;
      // L'effet « Le dernier mot » suit le chrono principal (pause / reprise ensemble).
      const effects = r.effects.map((e) => (e.timer && e.active ? { ...e, timer: f(e.timer, action.now) } : e));
      if (action.type === 'RESUME' && remaining(r.timer, action.now) <= 0) return state;
      return { ...state, round: { ...r, timer: f(r.timer, action.now), effects } };
    }

    case 'END_DEBATE': {
      if (state.phase !== 'debate' || !state.round) return state;
      const r = state.round;
      return {
        ...state,
        phase: 'verdict',
        round: {
          ...r,
          timer: pauseTimer(r.timer, action.now),
          effects: r.effects.map((e) => ({ ...e, active: false, timer: e.timer ? pauseTimer(e.timer, action.now) : undefined })),
        },
      };
    }

    case 'PLAY_EFFECT': {
      if (checkEffect(state, action.by, action.effect)) return state;
      const r = state.round!;
      const def = state.config.effects.find((e) => e.id === action.effect);
      let timer = def?.durationSec ? createTimer(def.durationSec * 1000) : undefined;
      if (timer && r.timer.endsAt !== null) timer = startTimer(timer, action.now);
      return {
        ...state,
        players: state.players.map((p) => (p.id === action.by ? { ...p, perturbations: p.perturbations - 1 } : p)),
        round: { ...r, effects: [...r.effects, { effect: action.effect, by: action.by, active: true, timer }] },
      };
    }

    case 'END_EFFECT': {
      const r = state.round;
      if (state.phase !== 'debate' || !r || !r.effects[action.index]?.active) return state;
      const effects = r.effects.map((e, i) =>
        i === action.index ? { ...e, active: false, timer: e.timer ? pauseTimer(e.timer, action.now) : undefined } : e,
      );
      return { ...state, round: { ...r, effects } };
    }

    case 'CANCEL_EFFECT': {
      // Correction d'une erreur de saisie : l'effet est retiré et le jeton rendu.
      const r = state.round;
      const e = r?.effects[action.index];
      if (state.phase !== 'debate' || !r || !e) return state;
      return {
        ...state,
        players: state.players.map((p) => (p.id === e.by ? { ...p, perturbations: p.perturbations + 1 } : p)),
        round: { ...r, effects: r.effects.filter((_, i) => i !== action.index) },
      };
    }

    case 'USE_HELP': {
      if (checkHelp(state, action.helperId)) return state;
      const r = state.round!;
      return {
        ...state,
        players: state.players.map((p) => (p.id === r.activeId ? { ...p, help: p.help - 1 } : p)),
        round: { ...r, helps: [...r.helps, { helperId: action.helperId }] },
      };
    }

    case 'CANCEL_HELP': {
      const r = state.round;
      if (state.phase !== 'debate' || !r || !r.helps[action.index]) return state;
      return {
        ...state,
        players: state.players.map((p) => (p.id === r.activeId ? { ...p, help: p.help + 1 } : p)),
        round: { ...r, helps: r.helps.filter((_, i) => i !== action.index) },
      };
    }

    case 'SUBMIT_VERDICT': {
      if (state.phase !== 'verdict' || !state.round) return state;
      if (!state.config.verdictNotes.includes(action.note)) return state;
      const limits = penaltyLimits(state);
      let penalty = 0;
      for (const def of state.config.penalties) {
        const count = action.penalties[def.id] ?? 0;
        if (!Number.isInteger(count) || count < 0 || count > (limits[def.id] ?? 0)) return state;
        penalty += count * def.value;
      }
      const r = state.round;
      const gain = computeGain(state.config, action.note, penalty);
      const players = state.players.map((p) => (p.id === r.activeId ? { ...p, score: p.score + gain } : p));
      const scoreAfter = playerById({ ...state, players }, r.activeId).score;
      const result: RoundResult = {
        number: r.number,
        activeId: r.activeId,
        opponentId: r.opponentId,
        arbiterId: r.arbiterId,
        questionId: r.questionId,
        theme: r.theme,
        activePosition: r.activePosition,
        note: action.note,
        penalty,
        gain,
        scoreAfter,
      };
      const won = scoreAfter >= state.config.winScore;
      return {
        ...state,
        players,
        history: [...state.history, result],
        lastResult: result,
        round: null,
        phase: won ? 'victory' : 'ranking',
        winnerId: won ? r.activeId : null,
        turnIndex: won ? state.turnIndex : (state.turnIndex + 1) % state.players.length,
      };
    }
  }
}
