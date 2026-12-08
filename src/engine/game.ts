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

export type SetupError = 'tooFewPlayers' | 'tooManyPlayers' | 'emptyName' | 'duplicateName' | 'duplicateAvatar' | 'noTheme' | 'badFirstPlayer' | 'badWinScore' | 'badArbiter';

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
  if (!Number.isInteger(setup.winScore) || setup.winScore < 1) return 'badWinScore';
  const a = setup.fixedArbiterIndex;
  if (a !== undefined && a !== null && (!Number.isInteger(a) || a < 0 || a >= n || a === setup.firstPlayerIndex)) return 'badArbiter';
  return null;
}

export function createGame(setup: GameSetup, seed: number, now: number, config: GameConfig = DEFAULT_CONFIG): GameState {
  const err = validateSetup(setup, config);
  if (err) throw new Error(`Configuration invalide : ${err}`);
  // Version gratuite : les familles réservées à la version complète sont retirées.
  const enabledThemes = setup.limited ? setup.enabledThemes.filter((th) => !config.paidThemes.includes(th)) : [...setup.enabledThemes];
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
    schema: 2,
    id: `g${now.toString(36)}${(seed >>> 0).toString(36)}`,
    createdAt: now,
    config,
    settings: { winScore: setup.winScore, debateSec: setup.debateSec, enabledThemes, limited: !!setup.limited },
    players,
    turnIndex: setup.firstPlayerIndex,
    firstIndex: setup.firstPlayerIndex,
    finalLap: false,
    ultimate: null,
    fixedArbiterId: setup.fixedArbiterIndex != null ? players[setup.fixedArbiterIndex].id : null,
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

/** Joueurs en compétition (tous, sauf l'arbitre unique s'il y en a un). */
export function competitors(state: GameState): Player[] {
  return state.players.filter((p) => p.id !== state.fixedArbiterId);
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

/**
 * Classement final : le vainqueur en tête, puis les finalistes de la manche ultime
 * (le dernier éliminé d'abord), puis les autres joueurs par points.
 */
export function finalStandings(state: GameState): RankedPlayer[] {
  if (!state.winnerId) return ranking(competitors(state));
  const head: string[] = [state.winnerId];
  const duels = state.ultimate?.duels ?? [];
  for (let i = duels.length - 1; i >= 0; i--) {
    const d = duels[i];
    const loser = d.winnerId === d.aId ? d.bId : d.aId;
    if (!head.includes(loser)) head.push(loser);
  }
  const top = head.map((id, i) => ({ player: playerById(state, id), rank: i + 1 }));
  const rest = ranking(competitors(state).filter((p) => !head.includes(p.id))).map((r) => ({ ...r, rank: r.rank + head.length }));
  return [...top, ...rest];
}

export function rankOf(players: Player[], id: string): number {
  return ranking(players).find((r) => r.player.id === id)!.rank;
}

/** Questions encore disponibles, par famille active. */
/** Questions accessibles dans cette partie (toutes, ou les gratuites en version gratuite). */
export function playableQuestions(state: GameState, questions: Question[]): Question[] {
  if (!state.settings.limited) return questions;
  const free = new Set(state.config.freeQuestionIds ?? []);
  return questions.filter((q) => free.has(q.id));
}

export function remainingQuestions(state: GameState, all: Question[]): Question[] {
  const questions = playableQuestions(state, all);
  const used = new Set(state.usedQuestionIds);
  const enabled = new Set(state.settings.enabledThemes);
  return questions.filter((q) => enabled.has(q.theme) && !used.has(q.id));
}

function themeOrder(state: GameState, a: ThemeId, b: ThemeId): number {
  return state.config.themes.findIndex((t) => t.id === a) - state.config.themes.findIndex((t) => t.id === b);
}

function drawQuestion(state: GameState, all: Question[], rng: Rng, onlyTheme?: ThemeId): { question: Question; used: string[] } {
  const questions = playableQuestions(state, all);
  const allowed = new Set<ThemeId>(onlyTheme ? [onlyTheme] : state.settings.enabledThemes);
  let used = state.usedQuestionIds;
  let pool = questions.filter((q) => allowed.has(q.theme) && !used.includes(q.id));
  if (pool.length === 0) {
    if (!state.config.recycleWhenExhausted && !onlyTheme) throw new Error('Plus aucune question disponible');
    // Toutes les questions autorisées ont été jouées : on les remet en jeu.
    used = used.filter((id) => !questions.some((q) => q.id === id && allowed.has(q.theme)));
    pool = questions.filter((q) => allowed.has(q.theme) && !used.includes(q.id));
    if (pool.length === 0) throw new Error('Aucune question pour les familles actives');
  }
  let question: Question;
  if (state.config.themeDraw === 'uniform') {
    const themes = [...new Set(pool.map((q) => q.theme))] as ThemeId[];
    // Ordre stable des familles pour que le tirage soit reproductible.
    themes.sort((a, b) => themeOrder(state, a, b));
    const theme = rng.pick(themes);
    question = rng.pick(pool.filter((q) => q.theme === theme));
  } else {
    question = rng.pick(pool);
  }
  return { question, used: [...used, question.id] };
}

/** Gain maximal d'une manche (3 points). */
export function maxGain(config: GameConfig): number {
  return Math.max(...config.verdictNotes);
}

/** Pendant le dernier tour, seuls jouent ceux qui peuvent encore atteindre l'objectif. */
export function canStillReach(state: GameState, p: Player): boolean {
  return p.score + maxGain(state.config) >= state.settings.winScore;
}

/** Score minimal pour jouer le dernier tour (ex. 12 pour un objectif de 15). */
export function finalLapThreshold(state: GameState): number {
  return Math.max(0, state.settings.winScore - maxGain(state.config));
}

// ---------------------------------------------------------------- règles des perturbations et HELP

export type EffectRefusal = 'notNow' | 'ultimate' | 'tooFewPlayers' | 'isActive' | 'isArbiter' | 'noToken' | 'alreadyActive' | 'unknownPlayer';

export function checkEffect(state: GameState, by: string, effect: EffectId): EffectRefusal | null {
  const r = state.round;
  // Les perturbations s'annoncent après le tirage du duel, avant la révélation du sujet.
  if (state.phase !== 'duel' || !r) return 'notNow';
  if (r.kind === 'ultimate') return 'ultimate';
  const def = state.config.effects.find((e) => e.id === effect);
  if (def?.minPlayers && state.players.length < def.minPlayers) return 'tooFewPlayers';
  const p = state.players.find((x) => x.id === by);
  if (!p) return 'unknownPlayer';
  if (by === r.activeId) return 'isActive';
  if (by === r.arbiterId) return 'isArbiter';
  if (p.perturbations <= 0) return 'noToken';
  if (!state.config.allowSameEffectTwicePerRound && r.effects.some((e) => e.effect === effect)) return 'alreadyActive';
  if (r.effects.some((e) => e.effect === effect && e.active)) return 'alreadyActive';
  return null;
}

export type HelpRefusal = 'notDebate' | 'ultimate' | 'tooFewPlayers' | 'noToken' | 'blockedByEffect' | 'badHelper' | 'roundLimit';

export function helpBlocked(state: GameState): HelpRefusal | null {
  const r = state.round;
  if (state.phase !== 'debate' || !r) return 'notDebate';
  if (r.kind === 'ultimate') return 'ultimate';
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

// ---------------------------------------------------------------- fin de partie

function victory(state: GameState, winnerId: string): GameState {
  return { ...state, phase: 'victory', winnerId, round: null };
}

/** Le tour de table est fini : un seul qualifié gagne, sinon manche ultime. */
function resolveEnd(state: GameState, rng: Rng): GameState {
  const goal = state.settings.winScore;
  const qualified = ranking(competitors(state))
    .map((r) => r.player)
    .filter((p) => p.score >= goal);
  let contenders = qualified;
  if (state.config.finalRule === 'tieOnly' && qualified.length > 0) {
    contenders = qualified.filter((p) => p.score === qualified[0].score);
  }
  if (contenders.length <= 1) return victory(state, (contenders[0] ?? qualified[0]).id);
  // Thème de la manche ultime : tiré parmi les familles actives.
  const themes = [...state.settings.enabledThemes].sort((a, b) => themeOrder(state, a, b));
  const theme = rng.pick(themes);
  return {
    ...state,
    seed: rng.seed,
    phase: 'ranking',
    round: null,
    ultimate: { theme, contenders: contenders.map((p) => p.id), duels: [] },
  };
}

/** Après un verdict : joueur suivant, dernier tour, ou fin de partie. */
function advanceTurn(state: GameState, activeReachedGoal: boolean, rng: Rng): GameState {
  const n = state.players.length;
  // Joueur suivant autour de la table ; l'arbitre unique ne prend jamais la main.
  const next = (i: number) => {
    let j = (i + 1) % n;
    while (state.players[j].id === state.fixedArbiterId) j = (j + 1) % n;
    return j;
  };
  if (!state.config.finishTableRound) {
    if (activeReachedGoal) return victory(state, state.players[state.turnIndex].id);
    return { ...state, phase: 'ranking', turnIndex: next(state.turnIndex) };
  }
  const finalLap = state.finalLap || activeReachedGoal;
  if (!finalLap) return { ...state, phase: 'ranking', turnIndex: next(state.turnIndex) };
  // Dernier tour : on va jusqu'au bout du tour de table, en sautant ceux qui ne peuvent plus atteindre l'objectif.
  let i = state.turnIndex;
  for (;;) {
    i = next(i);
    if (i === state.firstIndex) return resolveEnd({ ...state, finalLap }, rng);
    if (canStillReach(state, state.players[i])) return { ...state, finalLap, phase: 'ranking', turnIndex: i };
  }
}

// ---------------------------------------------------------------- réducteur

export function reduce(state: GameState, action: Action, questions: Question[]): GameState {
  switch (action.type) {
    case 'BEGIN_ROUND': {
      if (state.phase !== 'ranking') return state;
      const rng = new Rng(state.seed);
      const u = state.ultimate;
      let active: Player;
      let opponent: Player;
      let candidates: Player[];
      if (u) {
        active = playerById(state, u.contenders[0]);
        opponent = playerById(state, u.contenders[1]);
        const others = state.players.filter((p) => p.id !== active.id && p.id !== opponent.id);
        // L'arbitre est de préférence un joueur qui n'est pas finaliste.
        const neutral = others.filter((p) => !u.contenders.includes(p.id));
        candidates = neutral.length > 0 ? neutral : others;
      } else {
        active = activePlayer(state);
        opponent = rng.pick(competitors(state).filter((p) => p.id !== active.id));
        candidates = state.players.filter((p) => p.id !== active.id && p.id !== opponent.id);
      }
      // Arbitre unique : toujours lui, y compris pour la manche ultime.
      const fixed = state.players.find((p) => p.id === state.fixedArbiterId);
      if (fixed) candidates = [fixed];
      const minCount = Math.min(...candidates.map((p) => p.arbiterCount));
      const arbiter = rng.pick(candidates.filter((p) => p.arbiterCount === minCount));
      const { question, used } = drawQuestion(state, questions, rng, u?.theme);
      const activePosition = rng.next() < 0.5 ? 'POUR' : 'CONTRE';
      const round: Round = {
        kind: u ? 'ultimate' : 'normal',
        number: state.history.length + (u?.duels.length ?? 0) + 1,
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
      const r = state.round;
      // Les effets annoncés avant le sujet (ex. « Le dernier mot ») démarrent avec le débat.
      const effects = r.effects.map((e) => (e.timer && e.active ? { ...e, timer: startTimer(e.timer, action.now) } : e));
      return { ...state, phase: 'debate', round: { ...r, timer: startTimer(r.timer, action.now), effects } };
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
      const timer = def?.durationSec ? createTimer(def.durationSec * 1000) : undefined;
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
      // Correction d'une erreur de saisie, avant la révélation : l'effet est retiré et le jeton rendu.
      const r = state.round;
      const e = r?.effects[action.index];
      if (state.phase !== 'duel' || !r || !e) return state;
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
      if (state.phase !== 'verdict' || !state.round || state.round.kind !== 'normal') return state;
      if (!state.config.verdictNotes.includes(action.note)) return state;
      const limits = penaltyLimits(state);
      let penalty = 0;
      for (const def of state.config.penalties) {
        const count = action.penalties[def.id] ?? 0;
        if (!Number.isInteger(count) || count < 0 || count > (limits[def.id] ?? 0)) return state;
        penalty += count * def.value;
      }
      const r = state.round;
      // Les pénalités peuvent retirer des points déjà acquis, sans descendre sous le score plancher.
      const before = playerById(state, r.activeId).score;
      const gain = Math.max(state.config.minScore, before + computeGain(state.config, action.note, penalty)) - before;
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
      const next: GameState = { ...state, players, history: [...state.history, result], lastResult: result, round: null };
      const rng = new Rng(state.seed);
      return advanceTurn(next, scoreAfter >= state.settings.winScore, rng);
    }

    case 'SUBMIT_FINAL': {
      const r = state.round;
      const u = state.ultimate;
      if (state.phase !== 'verdict' || !r || r.kind !== 'ultimate' || !u) return state;
      if (action.winnerId !== r.activeId && action.winnerId !== r.opponentId) return state;
      const loserId = action.winnerId === r.activeId ? r.opponentId : r.activeId;
      // Le vainqueur du duel reste en tête de file et affronte le finaliste suivant.
      const contenders = [action.winnerId, ...u.contenders.filter((id) => id !== action.winnerId && id !== loserId)];
      const ultimate = {
        ...u,
        contenders,
        duels: [...u.duels, { aId: r.activeId, bId: r.opponentId, winnerId: action.winnerId, questionId: r.questionId }],
      };
      if (contenders.length === 1) return victory({ ...state, ultimate }, action.winnerId);
      return { ...state, ultimate, round: null, phase: 'ranking' };
    }
  }
}
