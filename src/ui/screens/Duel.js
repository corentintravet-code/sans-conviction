import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { competitors, playerById, rankOf } from '../../engine/game';
import { PerturbationPanel } from '../components/Perturbations';
import { t } from '../../i18n';
import { sfx } from '../../audio/sound';
import { Avatar } from '../components/Avatar';
import { Button, TopBar } from '../components/common';
/** Tirage du duel : le contradicteur « roule » parmi les autres joueurs, puis l'arbitre apparaît. */
export function DuelScreen({ game, reduced, dispatch, onMenu }) {
    const r = game.round;
    const ultimate = r.kind === 'ultimate';
    const active = playerById(game, r.activeId);
    const opponent = playerById(game, r.opponentId);
    const arbiter = playerById(game, r.arbiterId);
    const others = competitors(game).filter((p) => p.id !== active.id);
    // En manche ultime, les finalistes sont connus : pas de tirage du contradicteur.
    const [step, setStep] = useState(reduced || ultimate ? 2 : 0); // 0 tirage, 1 VS, 2 arbitre
    const [spin, setSpin] = useState(0);
    useEffect(() => {
        if (reduced || ultimate)
            return;
        let i = 0;
        const id = window.setInterval(() => {
            i++;
            setSpin(i);
            sfx.tick();
            if (i >= 12) {
                window.clearInterval(id);
                setStep(1);
                sfx.vs();
                window.setTimeout(() => setStep(2), 900);
            }
        }, 90 + 0);
        return () => window.clearInterval(id);
    }, [reduced, ultimate]);
    const shownOpp = step === 0 ? others[spin % others.length] : opponent;
    return (_jsxs("main", { className: "screen duel", children: [_jsx(TopBar, { title: ultimate ? `🏆 ${t.duel.ultimateTitle}` : t.duel.round(r.number), onMenu: onMenu }), _jsxs("div", { className: "scroll", children: [_jsxs("div", { className: "vs-stage", children: [_jsxs("div", { className: "fighter left", children: [_jsx("div", { className: "role", children: ultimate ? t.duel.finalist : t.duel.active }), _jsx(Avatar, { id: active.avatar, size: 110 }), _jsx("strong", { children: active.name }), _jsxs("small", { children: [t.common.points(active.score), " \u00B7 ", t.common.rank(rankOf(competitors(game), active.id))] })] }), _jsx("div", { className: `vs ${step >= 1 ? 'bang' : ''}`, children: t.duel.vs }), _jsxs("div", { className: `fighter right ${step === 0 ? 'spinning' : 'landed'}`, children: [_jsx("div", { className: "role", children: ultimate ? t.duel.finalist : t.duel.opponent }), _jsx(Avatar, { id: shownOpp.avatar, size: 110 }), _jsx("strong", { children: step === 0 ? '…' : opponent.name }), _jsx("small", { children: step === 0 ? t.duel.drawing : t.common.points(opponent.score) })] })] }), _jsxs("div", { className: `arbiter-card ${step >= 2 ? 'show' : ''}`, children: [_jsx("span", { className: "whistle", "aria-hidden": true, children: "\u2696\uFE0F" }), _jsx(Avatar, { id: arbiter.avatar, size: 52 }), _jsxs("div", { children: [_jsx("div", { className: "tag-label", children: t.duel.arbiter }), _jsx("div", { className: "tag-name", children: arbiter.name })] })] }), !ultimate && step >= 2 && _jsx(PerturbationPanel, { game: game, dispatch: dispatch })] }), _jsx("div", { className: "footer-actions", children: _jsx(Button, { onClick: () => dispatch({ type: 'REVEAL' }), disabled: step < 2, children: t.duel.reveal }) })] }));
}
