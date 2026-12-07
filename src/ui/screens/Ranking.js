import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { activePlayer, competitors, finalLapThreshold, playerById, ranking } from '../../engine/game';
import { t } from '../../i18n';
import { sfx } from '../../audio/sound';
import { Avatar } from '../components/Avatar';
import { Button, Tokens, TopBar } from '../components/common';
const ROW_H = 76;
/** Classement animé : les lignes glissent vers leur nouvelle place après chaque verdict. */
export function RankingBoard({ players, before, winScore, highlightId, standings, }) {
    const [settled, setSettled] = useState(!before);
    useEffect(() => {
        if (!before)
            return;
        const id = window.setTimeout(() => {
            setSettled(true);
            sfx.points();
        }, 700);
        return () => window.clearTimeout(id);
    }, [before]);
    const shown = settled || !before ? players : before;
    const ranked = standings ?? ranking(shown);
    const pos = new Map(ranked.map((r, i) => [r.player.id, i]));
    return (_jsx("ol", { className: "board", style: { height: players.length * ROW_H }, "aria-label": t.ranking.title, children: players.map((p) => {
            const sp = shown.find((x) => x.id === p.id);
            const r = ranked.find((x) => x.player.id === p.id);
            const pct = Math.min(100, (sp.score / winScore) * 100);
            return (_jsxs("li", { className: `board-row ${p.id === highlightId ? 'hl' : ''}`, style: { transform: `translateY(${pos.get(p.id) * ROW_H}px)` }, children: [_jsx("span", { className: "board-rank", children: t.common.rank(r.rank) }), _jsx(Avatar, { id: p.avatar, size: 46 }), _jsxs("div", { className: "board-main", children: [_jsxs("div", { className: "board-line", children: [_jsx("strong", { children: p.name }), _jsx(Tokens, { player: p })] }), _jsx("div", { className: "gauge", "aria-hidden": true, children: _jsx("div", { className: "gauge-fill", style: { width: `${pct}%` } }) })] }), _jsx("span", { className: "board-score", children: sp.score })] }, p.id));
        }) }));
}
export function RankingScreen({ game, onBegin, onMenu }) {
    const last = game.lastResult;
    const before = useMemo(() => (last ? competitors(game).map((p) => (p.id === last.activeId ? { ...p, score: p.score - last.gain } : p)) : undefined), [game.id, last?.number]); // eslint-disable-line
    const goal = game.settings.winScore;
    const u = game.ultimate;
    const initial = game.history.length === 0;
    const next = u ? null : activePlayer(game);
    const reacher = game.finalLap ? ranking(competitors(game)).find((r) => r.player.score >= goal)?.player : undefined;
    const names = (ids) => ids.map((id) => playerById(game, id).name).join(' et ');
    const lastDuel = u?.duels[u.duels.length - 1];
    return (_jsxs("main", { className: "screen", children: [_jsx(TopBar, { title: initial ? t.ranking.initialTitle : t.ranking.title, onMenu: onMenu, right: _jsx("span", { className: "pill", children: t.ranking.goal(goal) }) }), _jsxs("div", { className: "scroll stack", children: [last && _jsx("p", { className: `gain-banner ${last.gain > 0 ? 'pos' : last.gain < 0 ? 'neg' : ''}`, children: t.ranking.gained(playerById(game, last.activeId).name, last.gain) }), u && !lastDuel && _jsxs("p", { className: "final-banner", children: ["\uD83C\uDFC6 ", t.ranking.ultimateIntro(names(u.contenders), t.themes[u.theme])] }), u && lastDuel && _jsxs("p", { className: "final-banner", children: ["\uD83C\uDFC6 ", t.ranking.ultimateNext(playerById(game, lastDuel.winnerId).name, playerById(game, u.contenders[1]).name)] }), !u && reacher && _jsxs("p", { className: "final-banner", children: ["\uD83D\uDD14 ", t.ranking.finalLap(reacher.name, goal, finalLapThreshold(game))] }), game.fixedArbiterId && _jsxs("p", { className: "muted small center", children: ["\u2696\uFE0F ", t.ranking.fixedArbiter(playerById(game, game.fixedArbiterId).name)] }), _jsx(RankingBoard, { players: competitors(game), before: before, winScore: goal, highlightId: last?.activeId }, last?.number ?? 0)] }), _jsxs("div", { className: "footer-actions", children: [next && (_jsxs("div", { className: "next-up", children: [_jsx(Avatar, { id: next.avatar, size: 40 }), _jsx("span", { children: t.ranking.nextTurn(next.name) })] })), _jsx(Button, { onClick: onBegin, children: u ? t.ranking.startUltimate : t.ranking.startRound })] })] }));
}
