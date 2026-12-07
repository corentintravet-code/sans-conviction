import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from 'react';
import { competitors, finalStandings, playerById } from '../../engine/game';
import { t } from '../../i18n';
import { sfx } from '../../audio/sound';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/common';
import { RankingBoard } from './Ranking';
export function VictoryScreen({ game, reduced, onReplay, onNew, onHome }) {
    const winner = playerById(game, game.winnerId);
    const ranked = finalStandings(game);
    const podium = ranked.slice(0, 3);
    useEffect(() => {
        sfx.victory();
    }, []);
    const order = [1, 0, 2].filter((i) => podium[i]); // 2e, 1er, 3e
    return (_jsxs("main", { className: "screen victory", children: [!reduced && _jsx(Confetti, {}), _jsxs("div", { className: "scroll stack", children: [_jsx("h1", { className: "victory-title", children: t.victory.title }), _jsxs("div", { className: "winner", children: [_jsx(Avatar, { id: winner.avatar, size: 120 }), _jsx("h2", { children: t.victory.winner(winner.name) }), _jsxs("p", { className: "muted", children: [t.common.points(winner.score), " \u00B7 ", t.victory.rounds(game.history.length)] }), game.ultimate && _jsxs("span", { className: "pill trophy", children: ["\uD83C\uDFC6 ", t.victory.byUltimate] })] }), _jsx("div", { className: "podium", children: order.map((i) => {
                            const r = podium[i];
                            return (_jsxs("div", { className: `step step-${i + 1}`, children: [_jsx(Avatar, { id: r.player.avatar, size: 48 }), _jsx("strong", { children: r.player.name }), _jsxs("div", { className: "step-block", children: [_jsx("span", { children: t.common.rank(r.rank) }), _jsx("small", { children: r.player.score })] })] }, r.player.id));
                        }) }), _jsx("h2", { children: t.victory.finalRanking }), _jsx(RankingBoard, { players: competitors(game), standings: ranked, winScore: game.settings.winScore, highlightId: winner.id })] }), _jsxs("div", { className: "footer-actions stack", children: [_jsx(Button, { onClick: onReplay, children: t.victory.replay }), _jsxs("div", { className: "row gap", children: [_jsx(Button, { variant: "secondary", onClick: onNew, children: t.victory.newGame }), _jsx(Button, { variant: "ghost", onClick: onHome, children: t.victory.home })] })] })] }));
}
function Confetti() {
    const colors = ['#2bb8ff', '#ffd21f', '#ff2f9a', '#9b4dff', '#59e02b', '#ff7a1a'];
    return (_jsx("div", { className: "confetti", "aria-hidden": true, children: Array.from({ length: 40 }, (_, i) => (_jsx("i", { style: {
                left: `${(i * 37) % 100}%`,
                background: colors[i % colors.length],
                animationDelay: `${(i % 10) * 0.15}s`,
                animationDuration: `${2.4 + (i % 5) * 0.4}s`,
            } }, i))) }));
}
