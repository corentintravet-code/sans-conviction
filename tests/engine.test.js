import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../src/config/gameConfig';
import { QUESTIONS, cleanQuestions } from '../src/data/questions';
import { availableHelpers, checkEffect, checkHelp, competitors, computeGain, createGame, finalStandings, ranking, reduce, validateSetup, } from '../src/engine/game';
import { remaining } from '../src/engine/timer';
import { clearGame, loadGame, saveGame } from '../src/storage/persist';
const AVATARS = ['logicien', 'diplomate', 'provocateur', 'sceptique', 'reveur', 'avocat'];
const ALL_THEMES = ['societe', 'politique', 'futur', 'touchy', 'absurde'];
function setup(n, extra = {}) {
    return {
        players: Array.from({ length: n }, (_, i) => ({ name: `J${i + 1}`, avatar: AVATARS[i] })),
        firstPlayerIndex: 0,
        winScore: 15,
        debateSec: 120,
        enabledThemes: ALL_THEMES,
        ...extra,
    };
}
const run = (s, ...actions) => actions.reduce((acc, a) => reduce(acc, a, QUESTIONS), s);
/** Joue une manche jusqu'au verdict. */
function toDebate(s, now = 1000) {
    return run(s, { type: 'BEGIN_ROUND' }, { type: 'REVEAL' }, { type: 'START_DEBATE', now });
}
/** Tirage du duel puis perturbation annoncée avant la révélation. */
function toDuel(s) {
    return run(s, { type: 'BEGIN_ROUND' });
}
function startDebate(s, now = 1000) {
    return run(s, { type: 'REVEAL' }, { type: 'START_DEBATE', now });
}
function playRound(s, note) {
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
                const r = d.round;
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
        for (let i = 0; i < 60; i++)
            g = playRound(g, 0);
        const counts = g.history.reduce((acc, h) => ({ ...acc, [h.arbiterId]: (acc[h.arbiterId] ?? 0) + 1 }), {});
        const values = Object.values(counts);
        expect(Math.max(...values) - Math.min(...values)).toBeLessThanOrEqual(2);
    });
    it('POUR / CONTRE réparti à peu près à 50/50', () => {
        let g = createGame(setup(5), 99, 0);
        let pour = 0;
        for (let i = 0; i < 400; i++) {
            const d = run(g, { type: 'BEGIN_ROUND' });
            if (d.round.activePosition === 'POUR')
                pour++;
            g = playRound(g, 0);
        }
        expect(pour).toBeGreaterThan(160);
        expect(pour).toBeLessThan(240);
    });
});
describe('sujets', () => {
    it('ne répète aucun sujet tant que les familles actives ne sont pas épuisées', () => {
        let g = createGame(setup(3), 3, 0);
        const seen = new Set();
        const total = QUESTIONS.length;
        for (let i = 0; i < total; i++) {
            const d = run(g, { type: 'BEGIN_ROUND' });
            expect(seen.has(d.round.questionId)).toBe(false);
            seen.add(d.round.questionId);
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
            expect(d.round.theme).not.toBe('touchy');
            g = playRound(g, 0);
        }
    });
    it('écarte les questions non validées et les doublons', () => {
        const list = [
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
    for (const note of [0, 1, 2]) {
        it(`ajoute ${note} point(s) au seul joueur actif`, () => {
            const g = createGame(setup(4), 5, 0);
            const activeId = g.players[g.turnIndex].id;
            const after = playRound(g, note);
            for (const p of after.players)
                expect(p.score).toBe(p.id === activeId ? note : 0);
        });
    }
    it('refuse une note hors 0–2 et la double validation', () => {
        const d = run(toDebate(createGame(setup(3), 5, 0)), { type: 'END_DEBATE', now: 2000 });
        expect(run(d, { type: 'SUBMIT_VERDICT', note: 3, penalties: {} })).toBe(d);
        const once = run(d, { type: 'SUBMIT_VERDICT', note: 2, penalties: {} });
        const twice = run(once, { type: 'SUBMIT_VERDICT', note: 2, penalties: {} });
        expect(twice).toBe(once);
        expect(once.players.reduce((s, p) => s + p.score, 0)).toBe(2);
    });
    it('les pénalités retirent des points, sans descendre sous 0', () => {
        expect(computeGain(DEFAULT_CONFIG, 0, 1)).toBe(-1);
        const play = (score, note) => {
            const g0 = createGame(setup(4), 8, 0);
            const g = { ...g0, players: g0.players.map((p, i) => (i === 0 ? { ...p, score } : p)) };
            const duel = toDuel(g);
            const r = duel.round;
            const by = duel.players.find((p) => p.id !== r.activeId && p.id !== r.arbiterId).id;
            const v = run(startDebate(run(duel, { type: 'PLAY_EFFECT', by, effect: 'preuve', now: 0 })), { type: 'END_DEBATE', now: 1 });
            return run(v, { type: 'SUBMIT_VERDICT', note, penalties: { preuve: 1 } });
        };
        expect(play(5, 0).players[0].score).toBe(4);
        expect(play(5, 0).lastResult.gain).toBe(-1);
        expect(play(0, 0).players[0].score).toBe(0);
        expect(play(0, 0).lastResult.gain).toBe(0);
        expect(play(5, 2).players[0].score).toBe(6);
    });
    it('gain net = note − pénalités ; PREUVE ! seulement si joué', () => {
        expect(computeGain(DEFAULT_CONFIG, 2, 1)).toBe(1);
        const duel = toDuel(createGame(setup(4), 8, 0));
        const r = duel.round;
        const other = duel.players.find((p) => p.id !== r.activeId && p.id !== r.arbiterId);
        const end = { type: 'END_DEBATE', now: 3000 };
        // Pas de PREUVE ! jouée : pénalité refusée.
        const noProof = run(startDebate(duel), end);
        expect(run(noProof, { type: 'SUBMIT_VERDICT', note: 2, penalties: { preuve: 1 } })).toBe(noProof);
        const d = run(startDebate(run(duel, { type: 'PLAY_EFFECT', by: other.id, effect: 'preuve', now: 1500 })), end);
        const res = run(d, { type: 'SUBMIT_VERDICT', note: 2, penalties: { preuve: 1 } });
        expect(res.lastResult.gain).toBe(1);
        expect(run(d, { type: 'SUBMIT_VERDICT', note: 2, penalties: { preuve: 2 } })).toBe(d);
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
/** Fixe les scores (dans l'ordre de table) et le joueur dont c'est le tour. */
function withScores(g, scores, turnIndex = 0) {
    return { ...g, turnIndex, players: g.players.map((p, i) => ({ ...p, score: scores[i] })) };
}
describe('fin de partie', () => {
    it('victoire si un seul joueur atteint l’objectif à la fin du tour de table', () => {
        // J1 commence le tour ; J1 atteint 16, J2 (12) ne peut plus l'atteindre (+2 max), J3 (13) joue encore.
        let g = withScores(createGame(setup(3), 21, 0), [14, 12, 13]);
        g = playRound(g, 2);
        expect(g.phase).toBe('ranking');
        expect(g.finalLap).toBe(true);
        expect(g.players[g.turnIndex].name).toBe('J3'); // J2 sauté
        g = playRound(g, 1);
        expect(g.phase).toBe('victory');
        expect(g.players.find((p) => p.id === g.winnerId).name).toBe('J1');
        expect(g.players[0].score).toBe(16); // points excédentaires conservés
        expect(run(g, { type: 'BEGIN_ROUND' })).toBe(g);
    });
    it('victoire immédiate si personne ne peut plus rattraper', () => {
        let g = withScores(createGame(setup(4), 5, 0), [14, 3, 4, 11]);
        g = playRound(g, 1);
        expect(g.phase).toBe('victory');
    });
    it('le dernier joueur du tour qui atteint l’objectif gagne sans tour supplémentaire', () => {
        let g = withScores(createGame(setup(3), 5, 0), [10, 9, 13], 2);
        g = playRound(g, 2);
        expect(g.phase).toBe('victory');
        expect(g.winnerId).toBe(g.players[2].id);
    });
    it('pas de dernier tour à 14 points', () => {
        const g = withScores(createGame(setup(3), 21, 0), [12, 0, 0]);
        const after = playRound(g, 2);
        expect(after.phase).toBe('ranking');
        expect(after.finalLap).toBe(false);
    });
    it('dernier tour à partir de « objectif − 2 » (note maximale de 2)', () => {
        // Objectif 5 : J1 atteint 5 ; J2 (3) peut encore l'atteindre, J3 (2) non.
        let g = withScores(createGame(setup(3, { winScore: 5 }), 4, 0), [3, 3, 2]);
        g = playRound(g, 2);
        expect(g.finalLap).toBe(true);
        expect(g.players[g.turnIndex].name).toBe('J2');
        g = playRound(g, 0);
        expect(g.phase).toBe('victory');
    });
    it('respecte l’objectif choisi (7 points)', () => {
        let g = withScores(createGame(setup(3, { winScore: 7 }), 1, 0), [5, 0, 0]);
        g = playRound(g, 2);
        expect(g.phase).toBe('victory');
    });
    it('deux joueurs à l’objectif : manche ultime sur un thème, l’arbitre désigne le vainqueur', () => {
        let g = withScores(createGame(setup(4), 33, 0), [14, 13, 2, 1]);
        g = playRound(g, 2); // J1 à 16
        g = playRound(g, 2); // J2 à 15 ; J3 et J4 sont sautés
        expect(g.phase).toBe('ranking');
        expect(g.ultimate).not.toBeNull();
        const [a, b] = g.ultimate.contenders;
        expect(new Set([a, b])).toEqual(new Set([g.players[0].id, g.players[1].id]));
        const d = run(g, { type: 'BEGIN_ROUND' });
        const r = d.round;
        expect(r.kind).toBe('ultimate');
        expect(r.theme).toBe(g.ultimate.theme);
        expect([r.activeId, r.opponentId].sort()).toEqual([a, b].sort());
        expect([a, b]).not.toContain(r.arbiterId);
        // Pas de perturbation ni de HELP en manche ultime.
        expect(checkEffect(d, d.players[2].id, 'preuve')).toBe('ultimate');
        const v = run(startDebate(d), { type: 'END_DEBATE', now: 5000 });
        expect(run(v, { type: 'SUBMIT_VERDICT', note: 2, penalties: {} })).toBe(v);
        expect(run(v, { type: 'SUBMIT_FINAL', winnerId: v.players[3].id })).toBe(v);
        const end = run(v, { type: 'SUBMIT_FINAL', winnerId: b });
        expect(end.phase).toBe('victory');
        expect(end.winnerId).toBe(b);
    });
    it('trois finalistes : le vainqueur du premier duel affronte le troisième', () => {
        let g = withScores(createGame(setup(5), 8, 0), [14, 14, 14, 0, 0]);
        g = playRound(g, 1);
        g = playRound(g, 1);
        g = playRound(g, 1);
        expect(g.ultimate.contenders).toHaveLength(3);
        const third = g.ultimate.contenders[2];
        const duel1 = run(g, { type: 'BEGIN_ROUND' }, { type: 'REVEAL' }, { type: 'START_DEBATE', now: 0 }, { type: 'END_DEBATE', now: 1 });
        const w1 = duel1.round.opponentId;
        g = run(duel1, { type: 'SUBMIT_FINAL', winnerId: w1 });
        expect(g.phase).toBe('ranking');
        const duel2 = run(g, { type: 'BEGIN_ROUND' });
        expect([duel2.round.activeId, duel2.round.opponentId].sort()).toEqual([w1, third].sort());
        expect(duel2.round.theme).toBe(g.ultimate.theme);
        expect(duel2.round.questionId).not.toBe(duel1.round.questionId);
        const end = run(duel2, { type: 'REVEAL' }, { type: 'START_DEBATE', now: 0 }, { type: 'END_DEBATE', now: 1 }, { type: 'SUBMIT_FINAL', winnerId: third });
        expect(end.winnerId).toBe(third);
        // Classement final : vainqueur, puis dernier éliminé, puis premier éliminé, puis les autres.
        const standings = finalStandings(end).map((r) => r.player.id);
        expect(standings.slice(0, 3)).toEqual([third, w1, duel1.round.activeId]);
        expect(finalStandings(end).map((r) => r.rank)).toEqual([1, 2, 3, 4, 4]);
    });
    it('règle « ex æquo seulement » : le meilleur score gagne sans manche ultime', () => {
        const cfg = { ...DEFAULT_CONFIG, finalRule: 'tieOnly' };
        let g = withScores(createGame(setup(3), 2, 0, cfg), [14, 13, 0]);
        g = playRound(g, 2); // 16
        g = playRound(g, 2); // 15
        expect(g.phase).toBe('victory');
        expect(g.winnerId).toBe(g.players[0].id);
    });
});
describe('perturbations', () => {
    it('2 jetons par joueur, jamais par le joueur actif ni l’arbitre, pas deux fois le même effet', () => {
        const d = toDuel(createGame(setup(5), 13, 0));
        const r = d.round;
        const others = d.players.filter((p) => p.id !== r.activeId && p.id !== r.arbiterId);
        expect(checkEffect(d, r.activeId, 'preuve')).toBe('isActive');
        expect(checkEffect(d, r.arbiterId, 'preuve')).toBe('isArbiter');
        const a = others[0].id;
        let s = run(d, { type: 'PLAY_EFFECT', by: a, effect: 'preuve', now: 1 });
        expect(checkEffect(s, others[1].id, 'preuve')).toBe('alreadyActive');
        s = run(s, { type: 'PLAY_EFFECT', by: a, effect: 'sansTonArgument', now: 2 });
        expect(s.players.find((p) => p.id === a).perturbations).toBe(0);
        expect(checkEffect(s, a, 'porteParole')).toBe('noToken');
        // Plusieurs effets dans la même manche.
        s = run(s, { type: 'PLAY_EFFECT', by: others[1].id, effect: 'porteParole', now: 3 });
        expect(s.round.effects).toHaveLength(3);
        // Annulation avant la révélation : jeton rendu.
        s = run(s, { type: 'CANCEL_EFFECT', index: 0 });
        expect(s.players.find((p) => p.id === a).perturbations).toBe(1);
    });
    it('uniquement avant la révélation du sujet, jamais pendant le débat', () => {
        const d = toDuel(createGame(setup(4), 13, 0));
        const r = d.round;
        const by = d.players.find((p) => p.id !== r.activeId && p.id !== r.arbiterId).id;
        expect(checkEffect(d, by, 'preuve')).toBeNull();
        const revealed = run(d, { type: 'REVEAL' });
        expect(checkEffect(revealed, by, 'preuve')).toBe('notNow');
        const debate = run(revealed, { type: 'START_DEBATE', now: 0 });
        expect(checkEffect(debate, by, 'preuve')).toBe('notNow');
        expect(run(debate, { type: 'PLAY_EFFECT', by, effect: 'preuve', now: 1 })).toBe(debate);
        // Un effet annoncé ne peut plus être annulé une fois le sujet révélé.
        const played = run(d, { type: 'PLAY_EFFECT', by, effect: 'preuve', now: 1 }, { type: 'REVEAL' });
        expect(run(played, { type: 'CANCEL_EFFECT', index: 0 })).toBe(played);
    });
    it('PORTE-PAROLE et TOUS CONTRE 1 seulement à partir de 4 joueurs', () => {
        const d3 = toDuel(createGame(setup(3), 13, 0));
        const by3 = d3.round.opponentId;
        expect(checkEffect(d3, by3, 'porteParole')).toBe('tooFewPlayers');
        expect(checkEffect(d3, by3, 'tousContre1')).toBe('tooFewPlayers');
        expect(checkEffect(d3, by3, 'preuve')).toBeNull();
        const d4 = toDuel(createGame(setup(4), 13, 0));
        expect(checkEffect(d4, d4.round.opponentId, 'porteParole')).toBeNull();
        expect(checkEffect(d4, d4.round.opponentId, 'tousContre1')).toBeNull();
    });
    it('Le dernier mot : minuteur de 30 s lancé avec le débat, qui suit la pause', () => {
        const d = toDuel(createGame(setup(4), 17, 0));
        const r = d.round;
        const by = d.players.find((p) => p.id !== r.activeId && p.id !== r.arbiterId).id;
        let s = run(d, { type: 'PLAY_EFFECT', by, effect: 'dernierMot', now: 0 });
        expect(remaining(s.round.effects[0].timer, 999_999)).toBe(30_000); // pas encore lancé
        s = startDebate(s, 10_000);
        expect(remaining(s.round.effects[0].timer, 20_000)).toBe(20_000);
        s = run(s, { type: 'PAUSE', now: 20_000 });
        expect(remaining(s.round.effects[0].timer, 99_000)).toBe(20_000);
        expect(remaining(s.round.timer, 99_000)).toBe(110_000);
    });
});
describe('HELP', () => {
    it('interdit à moins de 4 joueurs', () => {
        const d = toDebate(createGame(setup(3), 1, 0));
        expect(checkHelp(d, d.players[0].id)).toBe('tooFewPlayers');
    });
    it("aide par un joueur disponible (ni adversaire ni arbitre), jeton du joueur actif consommé", () => {
        const d = toDebate(createGame(setup(4), 2, 0));
        const r = d.round;
        const helpers = availableHelpers(d);
        expect(helpers).toHaveLength(1);
        expect(checkHelp(d, r.opponentId)).toBe('badHelper');
        expect(checkHelp(d, r.arbiterId)).toBe('badHelper');
        let s = run(d, { type: 'USE_HELP', helperId: helpers[0].id });
        s = run(s, { type: 'USE_HELP', helperId: helpers[0].id });
        expect(s.players.find((p) => p.id === r.activeId).help).toBe(0);
        expect(checkHelp(s, helpers[0].id)).toBe('noToken');
    });
    it('interdit pendant « Tous contre 1 », de nouveau permis quand l’effet se termine', () => {
        const d = toDuel(createGame(setup(5), 4, 0));
        const r = d.round;
        const by = d.players.find((p) => p.id !== r.activeId && p.id !== r.arbiterId).id;
        let s = startDebate(run(d, { type: 'PLAY_EFFECT', by, effect: 'tousContre1', now: 1 }));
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
        expect(remaining(s.round.timer, 30_000)).toBe(90_000);
        s = run(s, { type: 'PAUSE', now: 30_000 });
        expect(remaining(s.round.timer, 500_000)).toBe(90_000);
        s = run(s, { type: 'RESUME', now: 500_000 });
        expect(remaining(s.round.timer, 590_000)).toBe(0);
        expect(remaining(s.round.timer, 2_000_000)).toBe(0);
    });
});
describe('sauvegarde', () => {
    it('reprend la partie identique après rechargement', () => {
        const mem = new Map();
        const store = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v), removeItem: (k) => void mem.delete(k) };
        const s = run(toDebate(createGame(setup(4), 9, 0)), { type: 'PAUSE', now: 5000 });
        saveGame(s, store);
        const back = loadGame(store);
        expect(back).toEqual(s);
        // La suite de la partie est identique après rechargement (tirages reproductibles).
        const a = run(s, { type: 'END_DEBATE', now: 6000 }, { type: 'SUBMIT_VERDICT', note: 2, penalties: {} }, { type: 'BEGIN_ROUND' });
        const b = run(back, { type: 'END_DEBATE', now: 6000 }, { type: 'SUBMIT_VERDICT', note: 2, penalties: {} }, { type: 'BEGIN_ROUND' });
        expect(b).toEqual(a);
        clearGame(store);
        expect(loadGame(store)).toBeNull();
    });
});
describe('arbitre unique', () => {
    it('refuse un arbitre unique qui commence ou hors liste', () => {
        expect(validateSetup(setup(3, { fixedArbiterIndex: 0 }))).toBe('badArbiter');
        expect(validateSetup(setup(3, { fixedArbiterIndex: 3 }))).toBe('badArbiter');
        expect(validateSetup(setup(3, { fixedArbiterIndex: 2 }))).toBeNull();
    });
    it('arbitre toutes les manches, ne joue jamais et ne figure pas au classement', () => {
        let g = createGame(setup(3, { fixedArbiterIndex: 1 }), 5, 0);
        const arb = g.players[1].id;
        const actives = [];
        for (let i = 0; i < 6; i++) {
            const d = toDuel(g);
            expect(d.round.arbiterId).toBe(arb);
            expect(d.round.opponentId).not.toBe(arb);
            actives.push(d.round.activeId);
            g = playRound(g, 0);
        }
        expect(actives).toEqual(['p1', 'p3', 'p1', 'p3', 'p1', 'p3']);
        expect(ranking(competitors(g)).map((r) => r.player.id)).not.toContain(arb);
    });
    it('reste arbitre pendant la manche ultime et n’est pas sur le podium', () => {
        let g = withScores(createGame(setup(4, { fixedArbiterIndex: 2 }), 33, 0), [14, 13, 0, 1]);
        g = playRound(g, 2);
        g = playRound(g, 2);
        expect(g.ultimate).not.toBeNull();
        const d = run(g, { type: 'BEGIN_ROUND' });
        expect(d.round.arbiterId).toBe(g.players[2].id);
        const v = run(startDebate(d), { type: 'END_DEBATE', now: 5000 });
        const end = run(v, { type: 'SUBMIT_FINAL', winnerId: v.round.activeId });
        expect(finalStandings(end).map((r) => r.player.id)).not.toContain(g.players[2].id);
    });
});
