import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { themeColor } from '../../config/gameConfig';
import { QUESTIONS } from '../../data/questions';
import { playerById } from '../../engine/game';
import { t } from '../../i18n';
import { sfx } from '../../audio/sound';
import { Avatar } from '../components/Avatar';
import { Button, TopBar } from '../components/common';
export function questionText(id) {
    return QUESTIONS.find((q) => q.id === id)?.texte ?? '—';
}
const opposite = (p) => (p === 'POUR' ? 'CONTRE' : 'POUR');
/** Révélation : carte du thème, puis le sujet, puis la roulette POUR / CONTRE. */
export function RevealScreen({ game, reduced, onStart, onMenu }) {
    const r = game.round;
    const active = playerById(game, r.activeId);
    const opponent = playerById(game, r.opponentId);
    const arbiter = playerById(game, r.arbiterId);
    const color = themeColor(game.config, r.theme);
    const [step, setStep] = useState(reduced ? 3 : 0); // 0 carte, 1 sujet, 2 roulette, 3 résultat
    const [flip, setFlip] = useState(0);
    useEffect(() => {
        if (reduced)
            return;
        const timers = [];
        timers.push(window.setTimeout(() => (setStep(1), sfx.reveal()), 500));
        timers.push(window.setTimeout(() => setStep(2), 1500));
        let n = 0;
        const spins = 14;
        const go = () => {
            n++;
            setFlip(n);
            sfx.tick();
            if (n < spins)
                timers.push(window.setTimeout(go, 60 + n * 12));
            else
                timers.push(window.setTimeout(() => (setStep(3), sfx.vs()), 150));
        };
        timers.push(window.setTimeout(go, 1700));
        return () => timers.forEach((x) => window.clearTimeout(x));
    }, [reduced]);
    // Pendant la roulette, la position affichée alterne ; elle se pose sur le vrai tirage.
    const shownActive = step < 3 ? (flip % 2 === 0 ? r.activePosition : opposite(r.activePosition)) : r.activePosition;
    return (_jsxs("main", { className: "screen reveal", style: { ['--accent']: color }, children: [_jsx(TopBar, { title: t.duel.round(r.number), onMenu: onMenu }), _jsxs("div", { className: "scroll stack", children: [_jsxs("div", { className: `theme-card ${step >= 1 ? 'open' : ''}`, children: [_jsx("div", { className: "theme-name", children: t.themes[r.theme] }), _jsx("p", { className: "subject", "aria-live": "polite", children: step >= 1 ? questionText(r.questionId) : '' })] }), _jsxs("div", { className: `positions ${step >= 2 ? 'show' : ''} ${step === 3 ? 'done' : ''}`, "aria-live": "polite", children: [step >= 2 && step < 3 && _jsx("div", { className: "muted center", children: t.reveal.spinning }), _jsxs("div", { className: "position-row", children: [_jsx(Avatar, { id: active.avatar, size: 44 }), _jsx("strong", { children: active.name }), _jsx("span", { className: `badge ${shownActive.toLowerCase()}`, children: t.positions[shownActive] })] }), _jsxs("div", { className: "position-row", children: [_jsx(Avatar, { id: opponent.avatar, size: 44 }), _jsx("strong", { children: opponent.name }), _jsx("span", { className: `badge ${opposite(shownActive).toLowerCase()}`, children: t.positions[opposite(shownActive)] })] })] }), step === 3 && _jsx("p", { className: "hint center", children: t.reveal.handTo(arbiter.name) })] }), _jsx("div", { className: "footer-actions", children: _jsx(Button, { onClick: onStart, disabled: step < 3, children: t.reveal.startDebate }) })] }));
}
