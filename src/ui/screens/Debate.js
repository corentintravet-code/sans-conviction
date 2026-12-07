import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { themeColor } from '../../config/gameConfig';
import { availableHelpers, checkHelp, helpBlocked, playerById } from '../../engine/game';
import { isRunning, remaining } from '../../engine/timer';
import { t } from '../../i18n';
import { sfx } from '../../audio/sound';
import { Avatar } from '../components/Avatar';
import { Button, Confirm, Sheet, TopBar, useNow } from '../components/common';
import { questionText } from './Reveal';
const fmt = (ms) => {
    const s = Math.ceil(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const opposite = (p) => (p === 'POUR' ? 'CONTRE' : 'POUR');
export function DebateScreen({ game, dispatch, onMenu }) {
    const r = game.round;
    const now = useNow(200);
    const active = playerById(game, r.activeId);
    const opponent = playerById(game, r.opponentId);
    const arbiter = playerById(game, r.arbiterId);
    const left = remaining(r.timer, now);
    const running = isRunning(r.timer);
    const timeUp = left <= 0;
    const pct = left / r.timer.durationMs;
    const [sheet, setSheet] = useState(null);
    // Signal sonore à la fin du chrono (une seule fois).
    const rang = useRef(timeUp);
    useEffect(() => {
        if (timeUp && !rang.current) {
            rang.current = true;
            sfx.timeUp();
            navigator.vibrate?.([200, 100, 200]);
        }
    }, [timeUp]);
    const helpReason = helpBlocked(game);
    const helpers = availableHelpers(game);
    const R = 54;
    const C = 2 * Math.PI * R;
    return (_jsxs("main", { className: "screen debate", style: { ['--accent']: themeColor(game.config, r.theme) }, children: [_jsx(TopBar, { title: r.kind === 'ultimate' ? `🏆 ${t.duel.ultimateTitle}` : t.duel.round(r.number), onMenu: onMenu, right: _jsx("span", { className: "pill accent", children: t.themes[r.theme] }) }), _jsxs("div", { className: "scroll stack", children: [_jsx("p", { className: "subject small-subject", children: questionText(r.questionId) }), _jsxs("div", { className: "debaters", children: [_jsxs("div", { className: "debater", children: [_jsx(Avatar, { id: active.avatar, size: 48 }), _jsx("strong", { children: active.name }), _jsx("span", { className: `badge ${r.activePosition.toLowerCase()}`, children: t.positions[r.activePosition] })] }), _jsxs("div", { className: `timer ${timeUp ? 'up' : ''} ${!running && !timeUp ? 'paused' : ''}`, role: "timer", "aria-live": "off", children: [_jsxs("svg", { viewBox: "0 0 120 120", "aria-hidden": true, children: [_jsx("circle", { cx: "60", cy: "60", r: R, className: "timer-bg" }), _jsx("circle", { cx: "60", cy: "60", r: R, className: "timer-fg", strokeDasharray: C, strokeDashoffset: C * (1 - pct) })] }), _jsxs("div", { className: "timer-text", children: [_jsx("span", { children: fmt(left) }), _jsx("small", { children: timeUp ? t.debate.timeUp : running ? '' : t.debate.paused })] })] }), _jsxs("div", { className: "debater", children: [_jsx(Avatar, { id: opponent.avatar, size: 48 }), _jsx("strong", { children: opponent.name }), _jsx("span", { className: `badge ${opposite(r.activePosition).toLowerCase()}`, children: t.positions[opposite(r.activePosition)] })] })] }), _jsxs("p", { className: "muted small center", children: [r.effects.length === 0 && r.helps.length === 0 ? t.debate.startsFirst(active.name) + ' ' : '', "\u2696\uFE0F ", arbiter.name, " \u2014 ", t.debate.arbiterHint] }), _jsxs("p", { className: "impartial", children: ["\u2696\uFE0F ", t.impartial] }), (r.effects.length > 0 || r.helps.length > 0) && (_jsxs("section", { className: "card", children: [_jsx("h2", { children: t.debate.activeEffects }), _jsxs("ul", { className: "played", children: [r.effects.map((e, i) => {
                                        const by = playerById(game, e.by);
                                        const eLeft = e.timer ? remaining(e.timer, now) : null;
                                        return (_jsxs("li", { className: e.active ? 'on' : 'off', children: [_jsx(Avatar, { id: by.avatar, size: 28 }), _jsxs("div", { className: "played-main", children: [_jsx("strong", { children: t.effects[e.effect].name }), _jsxs("small", { children: [by.name, !e.active && ` · ${t.debate.ended}`, e.active && eLeft !== null && ` · ${t.debate.lastWord} ${fmt(eLeft)}`] })] }), e.active && (e.effect === 'tousContre1' || e.timer) && (_jsx("button", { className: "mini", onClick: () => dispatch({ type: 'END_EFFECT', index: i, now: Date.now() }), children: t.debate.endEffect }))] }, i));
                                    }), r.helps.map((h, i) => (_jsxs("li", { className: "on", children: [_jsx(Avatar, { id: playerById(game, h.helperId).avatar, size: 28 }), _jsxs("div", { className: "played-main", children: [_jsx("strong", { children: "HELP" }), _jsx("small", { children: t.debate.helpBy(playerById(game, h.helperId).name) })] }), _jsx("button", { className: "mini ghost", onClick: () => dispatch({ type: 'CANCEL_HELP', index: i }), children: t.debate.undo })] }, `h${i}`)))] })] }))] }), _jsxs("div", { className: "footer-actions stack", children: [_jsx("div", { className: "row gap", children: r.kind === 'normal' && game.players.length >= game.config.helpMinPlayers && (_jsxs(Button, { variant: "secondary", disabled: !!helpReason, onClick: () => setSheet('help'), children: ["\u270B ", t.debate.help, " (", active.help, ")"] })) }), helpReason === 'blockedByEffect' && _jsx("p", { className: "muted small center", children: t.helpRefusals.blockedByEffect }), _jsxs("div", { className: "row gap", children: [!timeUp && (_jsx(Button, { variant: "ghost", onClick: () => dispatch({ type: running ? 'PAUSE' : 'RESUME', now: Date.now() }), children: running ? `⏸ ${t.debate.pause}` : `▶ ${t.debate.resume}` })), _jsx(Button, { variant: timeUp ? 'primary' : 'secondary', onClick: () => (timeUp ? dispatch({ type: 'END_DEBATE', now: Date.now() }) : setSheet('verdict')), children: t.debate.toVerdict })] })] }), sheet === 'help' && (_jsxs(Sheet, { title: t.debate.helpTitle(active.name), onClose: () => setSheet(null), children: [_jsx("p", { className: "muted small", children: t.debate.whoHelps }), _jsx("ul", { className: "choice-list", children: helpers.map((p) => {
                            const why = checkHelp(game, p.id);
                            return (_jsx("li", { children: _jsxs("button", { className: "choice", disabled: !!why, onClick: () => {
                                        dispatch({ type: 'USE_HELP', helperId: p.id });
                                        sfx.reveal();
                                        setSheet(null);
                                    }, children: [_jsx(Avatar, { id: p.avatar, size: 40 }), _jsxs("span", { className: "choice-main", children: [_jsx("strong", { children: p.name }), why && _jsx("small", { children: t.helpRefusals[why] })] })] }) }, p.id));
                        }) })] })), sheet === 'verdict' && (_jsx(Confirm, { message: t.debate.confirmVerdict, onNo: () => setSheet(null), onYes: () => {
                    setSheet(null);
                    dispatch({ type: 'END_DEBATE', now: Date.now() });
                } }))] }));
}
