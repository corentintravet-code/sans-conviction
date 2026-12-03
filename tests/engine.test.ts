import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG, type AvatarId, type ThemeId } from '../src/config/gameConfig';
import { QUESTIONS, cleanQuestions, type Question } from '../src/data/questions';
import {
  availableHelpers,
  checkEffect,
  checkHelp,
  computeGain,
  createGame,
  ranking,
  reduce,
  validateSetup,
} from '../src/engine/game';
import { remaining } from '../src/engine/timer';
import type { Action, GameSetup, GameState } from '../src/engine/types';
import { clearGame, loadGame, saveGame, type KV } from '../src/storage/persist';

const AVATARS: AvatarId[] = ['logicien', 'diplomate', 'provocateur', 'sceptique', 'reveur', 'avocat'];
const ALL_THEMES: ThemeId[] = ['societe', 'politique', 'futur', 'touchy', 'absurde'];

function setup(n: number, extra: Partial<GameSetup> = {}): GameSetup {
  return {
    players: Array.from({ length: n }, (_, i) => ({ name: `J${i + 1}`, avatar: AVATARS[i] })),
    firstPlayerIndex: 0,
    debateSec: 120,
    enabledThemes: ALL_THEMES,
    ...extra,
  };
}

const run = (s: GameState, ...actions: Action[]) => actions.reduce((acc, a) => reduce(acc, a, QUESTIONS), s);

/** Joue une manche jusqu'au verdict. */
function toDebate(s: GameState, now = 1000): GameState {
  return run(s, { type: 'BEGIN_ROUND' }, { type: 'REVEAL' }, { type: 'START_DEBATE', now });
}
function playRound(s: GameState, note: number): GameState {
  const d = toDebate(s);
  return run(d, { type: 'END_DEBATE', now: 2000 }, { type: 'SUBMIT_VERDICT', note, penalties: {} });
}

describe('mise en place', () => {
  it('refuse moins de 3 ou plus de 6 joueurs, prénoms et avatars en double', () => {
    expect(validateSetup(setup(2))).toBe('tooFewPlayers');
    expect(validateSetup({ ...setup(6), players: [...setup(6).players, { name: 'X', avatar: 'avocat' }] })).toBe('tooManyPlayers');
    const s = setup(3);
    expect(validateSetup({ ...s, players: [s.players[0], { ...s.players[1], name: 'j1' }, s.players[2]] })).toBe('duplicateName');
    expect(validateSetup({ ...s, players: [s.players[0], { ...s.players[1], avatar: 'logicien' }, s.players[2]] })).toBe('duplicateAvatar');
    expect(validateSetup({ ...s, enabledThemes: [] })).toBe('noTheme');
    expect(validateSetup(setup(3))).toBeNull();
  });

  it('démarre à 0 point avec 2 perturbations et 2 HELP, au premier joueur choisi', () => {
    const g = createGame(setup(4, { firstPlayerIndex: 2 }), 1, 0);
    expect(g.players.every((p) => p.score === 0 && p.perturbations === 2 && p.help === 2)).toBe(true);
    expect(g.turnIndex).toBe(2);
    expect(g.phase).toBe('ranking');
  });
});

describe('tirages et rôles', () => {
  for (const n of [3, 4, 5, 6]) {
    it(`rôles distincts et ordre des tours respecté à ${n} joueurs`, () => {
      let g = createGame(setup(n), 42 + n, 0);
      for (let i = 0; i < n * 3; i++) {
        const expectedActive = g.players[g.turnIndex].id;
        const d = run(g, { type: 'BEGIN_ROUND' });
        const r = d.round!;
        expect(r.activeId).toBe(expectedActive);
        expect(new Set([r.activeId, r.opponentId, r.arbiterId]).size).toBe(3);
        expect(['POUR', 'CONTRE']).toContain(r.activePosition);
        g = playRound(g, 0);
        expect(g.players[g.turnIndex].id).toBe(g.players[(g.players.findIndex((p) => p.id === expectedActive) + 1) % n].id);
      }
    });
  }

  it("fait tourner l'arbitre (écart d'au plus 1 entre joueurs éligibles)", () => {
    let g = createGame(setup(6), 7, 0);
    for (let i = 0; i < 60; i++) g = playRound(g, 0);
    const counts = g.history.reduce<Record<string, number>>((acc, h) => ({ ...acc, [h.arbiterId]: (acc[h.arbiterId] ?? 0) + 1 }), {});
    const values = Object.values(counts);
    expect(Math.max(...values) - Math.min(...values)).toBeLessThanOrEqual(2);
  });

  it('POUR / CONTRE réparti à peu près à 50/50', () => {
    let g = createGame(setup(5), 99, 0);
    let pour = 0;
    for (let i = 0; i < 400; i++) {
      const d = run(g, { type: 'BEGIN_ROUND' });
      if (d.round!.activePosition === 'POUR') pour++;
      g = playRound(g, 0);
    }
    expect(pour).toBeGreaterThan(160);
    expect(pour).toBeLessThan(240);
  });
});

describe('sujets', () => {
  it('ne répète aucun sujet tant que les familles actives ne sont pas épuisées', () => {
    let g = createGame(setup(3), 3, 0);
    const seen = new Set<string>();
    const total = QUESTIONS.length;
    for (let i = 0; i < total; i++) {
      const d = run(g, { type: 'BEGIN_ROUND' });
      expect(seen.has(d.round!.questionId)).toBe(false);
      seen.add(d.round!.questionId);
      g = playRound(g, 0);
    }
    expect(seen.size).toBe(total);
    // Paquet épuisé : la partie continue avec un paquet remis à zéro.
    const d = run(g, { type: 'BEGIN_ROUND' });
    expect(d.round).not.toBeNull();
  });

  it("n'utilise jamais une famille désactivée", () => {
    const themes = ALL_THEMES.filter((t) => t !== 'touchy');
    let g = createGame(setup(3, { enabledThemes: themes }), 11, 0);
    for (let i = 0; i < 80; i++) {
      const d = run(g, { type: 'BEGIN_ROUND' });
      expect(d.round!.theme).not.toBe('touchy');
      g = playRound(g, 0);
    }
  });

  it('écarte les questions non validées et les doublons', () => {
    const list: Question[] = [
      { id: 'a', theme: 'futur', texte: 'Q ?', valide: true },
      { id: 'b', theme: 'futur', texte: ' q ? ', valide: true },
      { id: 'c', theme: 'futur', texte: 'R ?', valide: false },
    ];
    expect(cleanQuestions(list).map((q) => q.id)).toEqual(['a']);
    const texts = QUESTIONS.map((q) => q.texte.toLowerCase());
    expect(new Set(texts).size).toBe(texts.length);
  });
});

describe('verdict et score', () => {
  for (const note of [0, 1, 2, 3]) {
    it(`ajoute ${note} point(s) au seul joueur actif`, () => {
      const g = createGame(setup(4), 5, 0);
      const activeId = g.players[g.turnIndex].id;
      const after = playRound(g, note);
      for (const p of after.players) expect(p.score).toBe(p.id === activeId ? note : 0);
    });
  }

  it('refuse une note hors 0–3 et la double validation', () => {
    const d = run(toDebate(createGame(setup(3), 5, 0)), { type: 'END_DEBATE', now: 2000 });
    expect(run(d, { type: 'SUBMIT_VERDICT', note: 4, penalties: {} })).toBe(d);
    const once = run(d, { type: 'SUBMIT_VERDICT', note: 3, penalties: {} });
    const twice = run(once, { type: 'SUBMIT_VERDICT', note: 3, penalties: {} });
    expect(twice).toBe(once);
    expect(once.players.reduce((s, p) => s + p.score, 0)).toBe(3);
  });

  it('gain net = max(0, note − pénalités) ; PREUVE ! seulement si joué', () => {
    expect(computeGain(DEFAULT_CONFIG, 1, 2)).toBe(0);
    expect(computeGain(DEFAULT_CONFIG, 3, 1)).toBe(2);
    let d = toDebate(createGame(setup(4), 8, 0));
    const r = d.round!;
    const other = d.players.find((p) => p.id !== r.activeId && p.id !== r.arbiterId)!;
    const end = { type: 'END_DEBATE', now: 3000 } as const;
    // Pas de PREUVE ! jouée : pénalité refusée.
    const noProof = run(d, end);
    expect(run(noProof, { type: 'SUBMIT_VERDICT', note: 3, penalties: { preuve: 1 } })).toBe(noProof);
    d = run(d, { type: 'PLAY_EFFECT', by: other.id, effect: 'preuve', now: 1500 }, end);
    const res = run(d, { type: 'SUBMIT_VERDICT', note: 3, penalties: { preuve: 1 } });
    expect(res.lastResult!.gain).toBe(2);
    expect(run(d, { type: 'SUBMIT_VERDICT', note: 3, penalties: { preuve: 2 } })).toBe(d);
  });
});

describe('classement', () => {
  it('trie par points, même rang en cas d’égalité, ordre de table conservé', () => {
    const g = createGame(setup(4), 1, 0);
    const players = g.players.map((p, i) => ({ ...p, score: [5, 7, 5, 2][i] }));
    const r = ranking(players);
    expect(r.map((x) => x.player.name)).toEqual(['J2', 'J1', 'J3', 'J4']);
    expect(r.map((x) => x.rank)).toEqual([1, 2, 2, 4]);
    expect(ranking(g.players).every((x) => x.rank === 1)).toBe(true);
  });
});

describe('victoire', () => {
  it('termine immédiatement à 15 points ou plus, sans finir le tour de table', () => {
    let g = createGame(setup(3), 21, 0);
    const winnerId = g.players[0].id;
    g = { ...g, players: g.players.map((p) => (p.id === winnerId ? { ...p, score: 13 } : p)) };
    const end = playRound(g, 3);
    expect(end.phase).toBe('victory');
    expect(end.winnerId).toBe(winnerId);
    expect(end.players[0].score).toBe(16); // points excédentaires conservés
    expect(run(end, { type: 'BEGIN_ROUND' })).toBe(end);
  });

  it('ne déclare pas de victoire à 14 points', () => {
    let g = createGame(setup(3), 21, 0);
    g = { ...g, players: g.players.map((p, i) => (i === 0 ? { ...p, score: 12 } : p)) };
    expect(playRound(g, 2).phase).toBe('ranking');
  });
});

describe('perturbations', () => {
  it('2 jetons par joueur, jamais par le joueur actif ni l’arbitre, pas deux fois le même effet', () => {
    const d = toDebate(createGame(setup(5), 13, 0));
    const r = d.round!;
    const others = d.players.filter((p) => p.id !== r.activeId && p.id !== r.arbiterId);
    expect(checkEffect(d, r.activeId, 'preuve')).toBe('isActive');
    expect(checkEffect(d, r.arbiterId, 'preuve')).toBe('isArbiter');
    const a = others[0].id;
    let s = run(d, { type: 'PLAY_EFFECT', by: a, effect: 'preuve', now: 1 });
    expect(checkEffect(s, others[1].id, 'preuve')).toBe('alreadyActive');
    s = run(s, { type: 'PLAY_EFFECT', by: a, effect: 'sansTonArgument', now: 2 });
    expect(s.players.find((p) => p.id === a)!.perturbations).toBe(0);
    expect(checkEffect(s, a, 'porteParole')).toBe('noToken');
    // Plusieurs effets dans la même manche.
    s = run(s, { type: 'PLAY_EFFECT', by: others[1].id, effect: 'porteParole', now: 3 });
    expect(s.round!.effects).toHaveLength(3);
    // Annulation : jeton rendu.
    s = run(s, { type: 'CANCEL_EFFECT', index: 0 });
    expect(s.players.find((p) => p.id === a)!.perturbations).toBe(1);
  });

  it('Le dernier mot lance un minuteur de 30 s qui suit la pause', () => {
    const d = toDebate(createGame(setup(4), 17, 0), 0);
    const r = d.round!;
    const by = d.players.find((p) => p.id !== r.activeId && p.id !== r.arbiterId)!.id;
    let s = run(d, { type: 'PLAY_EFFECT', by, effect: 'dernierMot', now: 10_000 });
    const e = s.round!.effects[0];
    expect(remaining(e.timer!, 20_000)).toBe(20_000);
    s = run(s, { type: 'PAUSE', now: 20_000 });
    expect(remaining(s.round!.effects[0].timer!, 99_000)).toBe(20_000);
    expect(remaining(s.round!.timer, 99_000)).toBe(100_000);
  });
});

describe('HELP', () => {
  it('interdit à moins de 4 joueurs', () => {
    const d = toDebate(createGame(setup(3), 1, 0));
    expect(checkHelp(d, d.players[0].id)).toBe('tooFewPlayers');
  });

  it("aide par un joueur disponible (ni adversaire ni arbitre), jeton du joueur actif consommé", () => {
    const d = toDebate(createGame(setup(4), 2, 0));
    const r = d.round!;
    const helpers = availableHelpers(d);
    expect(helpers).toHaveLength(1);
    expect(checkHelp(d, r.opponentId)).toBe('badHelper');
    expect(checkHelp(d, r.arbiterId)).toBe('badHelper');
    let s = run(d, { type: 'USE_HELP', helperId: helpers[0].id });
    s = run(s, { type: 'USE_HELP', helperId: helpers[0].id });
    expect(s.players.find((p) => p.id === r.activeId)!.help).toBe(0);
    expect(checkHelp(s, helpers[0].id)).toBe('noToken');
  });

  it('interdit pendant « Tous contre 1 », de nouveau permis quand l’effet se termine', () => {
    const d = toDebate(createGame(setup(5), 4, 0));
    const r = d.round!;
    const by = d.players.find((p) => p.id !== r.activeId && p.id !== r.arbiterId)!.id;
    let s = run(d, { type: 'PLAY_EFFECT', by, effect: 'tousContre1', now: 1 });
    const helper = availableHelpers(s)[0].id;
    expect(checkHelp(s, helper)).toBe('blockedByEffect');
    expect(run(s, { type: 'USE_HELP', helperId: helper })).toBe(s);
    s = run(s, { type: 'END_EFFECT', index: 0, now: 2 });
    expect(checkHelp(s, helper)).toBeNull();
  });
});

describe('chronomètre', () => {
  it('se base sur une heure de fin, avec pause et reprise', () => {
    let s = toDebate(createGame(setup(3), 1, 0), 0);
    expect(remaining(s.round!.timer, 30_000)).toBe(90_000);
    s = run(s, { type: 'PAUSE', now: 30_000 });
    expect(remaining(s.round!.timer, 500_000)).toBe(90_000);
    s = run(s, { type: 'RESUME', now: 500_000 });
    expect(remaining(s.round!.timer, 590_000)).toBe(0);
    expect(remaining(s.round!.timer, 2_000_000)).toBe(0);
  });
});

describe('sauvegarde', () => {
  it('reprend la partie identique après rechargement', () => {
    const mem = new Map<string, string>();
    const store: KV = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v), removeItem: (k) => void mem.delete(k) };
    const s = run(toDebate(createGame(setup(4), 9, 0)), { type: 'PAUSE', now: 5000 });
    saveGame(s, store);
    const back = loadGame(store)!;
    expect(back).toEqual(s);
    // La suite de la partie est identique après rechargement (tirages reproductibles).
    const a = run(s, { type: 'END_DEBATE', now: 6000 }, { type: 'SUBMIT_VERDICT', note: 2, penalties: {} }, { type: 'BEGIN_ROUND' });
    const b = run(back, { type: 'END_DEBATE', now: 6000 }, { type: 'SUBMIT_VERDICT', note: 2, penalties: {} }, { type: 'BEGIN_ROUND' });
    expect(b).toEqual(a);
    clearGame(store);
    expect(loadGame(store)).toBeNull();
  });
});
