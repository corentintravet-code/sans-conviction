import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { computeGain, penaltyLimits, playerById } from '../../engine/game';
import { t } from '../../i18n';
import { Avatar } from '../components/Avatar';
import { Button, TopBar } from '../components/common';
export function VerdictScreen({ game, onSubmit, onFinal, onMenu, }) {
    const r = game.round;
    if (r.kind === 'ultimate')
        return _jsx(UltimateVerdict, { game: game, onFinal: onFinal, onMenu: onMenu });
    return _jsx(NormalVerdict, { game: game, onSubmit: onSubmit, onMenu: onMenu });
}
function UltimateVerdict({ game, onFinal, onMenu }) {
    const r = game.round;
    const arbiter = playerById(game, r.arbiterId);
    const [pick, setPick] = useState(null);
    const finalists = [playerById(game, r.activeId), playerById(game, r.opponentId)];
    return (_jsxs("main", { className: "screen", children: [_jsx(TopBar, { title: `🏆 ${t.duel.ultimateTitle}`, onMenu: onMenu }), _jsxs("div", { className: "scroll stack", children: [_jsx("h2", { className: "center", children: t.verdict.ultimateQuestion }), _jsx("p", { className: "muted small center", children: t.verdict.ultimateHint(arbiter.name) }), _jsxs("p", { className: "impartial", children: ["\u2696\uFE0F ", t.impartial] }), _jsx("div", { className: "final-pick", role: "radiogroup", "aria-label": t.verdict.ultimateQuestion, children: finalists.map((p) => (_jsxs("button", { role: "radio", "aria-checked": pick === p.id, className: `note-card ${pick === p.id ? 'on' : ''}`, onClick: () => setPick(p.id), children: [_jsx(Avatar, { id: p.avatar, size: 72 }), _jsx("strong", { children: p.name }), _jsx("span", { className: "note-crit", children: t.positions[p.id === r.activeId ? r.activePosition : r.activePosition === 'POUR' ? 'CONTRE' : 'POUR'] })] }, p.id))) })] }), _jsx("div", { className: "footer-actions", children: _jsx(Button, { disabled: !pick, onClick: () => pick && onFinal(pick), children: pick ? t.verdict.ultimateConfirm(playerById(game, pick).name) : t.verdict.ultimateQuestion }) })] }));
}
function NormalVerdict({ game, onSubmit, onMenu }) {
    const r = game.round;
    const active = playerById(game, r.activeId);
    const arbiter = playerById(game, r.arbiterId);
    const limits = penaltyLimits(game);
    const [note, setNote] = useState(null);
    const [pen, setPen] = useState({});
    const penaltyTotal = game.config.penalties.reduce((s, p) => s + (pen[p.id] ?? 0) * p.value, 0);
    const before = active.score;
    const gain = note === null ? null : Math.max(game.config.minScore, before + computeGain(game.config, note, penaltyTotal)) - before;
    const floored = note !== null && before + computeGain(game.config, note, penaltyTotal) < game.config.minScore;
    const available = game.config.penalties.filter((p) => (limits[p.id] ?? 0) > 0);
    const penaltyLabel = (id) => (id === 'preuve' ? t.verdict.penaltyProof : id);
    return (_jsxs("main", { className: "screen", children: [_jsx(TopBar, { title: t.verdict.title, onMenu: onMenu }), _jsxs("div", { className: "scroll stack", children: [_jsxs("div", { className: "verdict-head", children: [_jsx(Avatar, { id: active.avatar, size: 64 }), _jsxs("div", { children: [_jsx("h2", { children: t.verdict.question(active.name) }), _jsx("p", { className: "muted small", children: t.verdict.arbiterSays(arbiter.name) })] })] }), _jsxs("p", { className: "impartial", children: ["\u2696\uFE0F ", t.impartial] }), _jsx("div", { className: "notes", role: "radiogroup", "aria-label": t.verdict.question(active.name), children: game.config.verdictNotes.map((n, i) => (_jsxs("button", { role: "radio", "aria-checked": note === n, className: `note-card ${note === n ? 'on' : ''}`, onClick: () => setNote(n), children: [_jsx("span", { className: "note-value", children: t.verdictNotes[i]?.label ?? n }), _jsxs("span", { className: "note-text", children: [_jsx("strong", { children: t.verdictNotes[i]?.title }), _jsx("span", { className: "note-crit", children: t.verdictNotes[i]?.criterion })] })] }, n))) }), _jsxs("section", { className: "card", children: [_jsx("h2", { children: t.verdict.penalties }), available.length === 0 && _jsx("p", { className: "muted small", children: t.verdict.noPenaltyAvailable }), available.map((p) => (_jsxs("div", { className: "penalty-row", children: [_jsxs("span", { className: "penalty-chip", children: ["\u2212", p.value] }), _jsx("span", { children: penaltyLabel(p.id) }), _jsxs("div", { className: "stepper", children: [_jsx("button", { className: "icon-btn", disabled: (pen[p.id] ?? 0) <= 0, onClick: () => setPen({ ...pen, [p.id]: (pen[p.id] ?? 0) - 1 }), "aria-label": "\u2212", children: "\u2212" }), _jsx("span", { children: pen[p.id] ?? 0 }), _jsx("button", { className: "icon-btn", disabled: (pen[p.id] ?? 0) >= limits[p.id], onClick: () => setPen({ ...pen, [p.id]: (pen[p.id] ?? 0) + 1 }), "aria-label": "+", children: "+" })] })] }, p.id)))] })] }), _jsxs("div", { className: "footer-actions", children: [_jsxs("div", { className: "net", children: [t.verdict.net, " : ", _jsx("strong", { children: gain === null ? '—' : gain > 0 ? `+${gain}` : `${gain}` }), gain !== null && _jsxs("span", { className: "muted small", children: [" (", active.score, " \u2192 ", active.score + gain, " pts)"] }), floored && _jsx("div", { className: "muted small", children: t.verdict.floor(game.config.minScore) })] }), _jsx(Button, { disabled: note === null, onClick: () => note !== null && onSubmit(note, pen), children: t.verdict.confirm })] })] }));
}
