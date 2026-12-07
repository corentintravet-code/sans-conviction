import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { DEFAULT_CONFIG, themeColor } from '../../config/gameConfig';
import { validateSetup } from '../../engine/game';
import { t } from '../../i18n';
import { Avatar } from '../components/Avatar';
import { Button, Sheet, TopBar } from '../components/common';
const cfg = DEFAULT_CONFIG;
let keySeq = 1;
function freeAvatar(rows) {
    return cfg.avatars.find((a) => !rows.some((r) => r.avatar === a)) ?? cfg.avatars[0];
}
export function Setup({ initial, fullVersion, onStart, onBack }) {
    const canToggle = (optional) => fullVersion || optional || !cfg.freeVersionOptionalOnly;
    const [rows, setRows] = useState(() => {
        if (initial)
            return initial.players.map((p) => ({ ...p, key: keySeq++ }));
        const out = [];
        for (let i = 0; i < cfg.minPlayers; i++)
            out.push({ key: keySeq++, name: '', avatar: freeAvatar(out) });
        return out;
    });
    const [firstKey, setFirstKey] = useState(() => rows[initial?.firstPlayerIndex ?? 0]?.key ?? rows[0].key);
    const [debateSec, setDebateSec] = useState(initial?.debateSec ?? cfg.defaultDebateSec);
    const [winScore, setWinScore] = useState(initial?.winScore ?? cfg.defaultWinScore);
    const [themes, setThemes] = useState(() => {
        const all = cfg.themes.map((th) => th.id);
        const prev = initial?.enabledThemes ?? all;
        // En version gratuite, les familles verrouillées sont toujours actives.
        return all.filter((id) => prev.includes(id) || !canToggle(cfg.themes.find((th) => th.id === id).optional));
    });
    const [arbiterKey, setArbiterKey] = useState(() => initial?.fixedArbiterIndex != null ? rows[initial.fixedArbiterIndex]?.key ?? null : null);
    const [picking, setPicking] = useState(null);
    const [showErrors, setShowErrors] = useState(false);
    const firstIndex = Math.max(0, rows.findIndex((r) => r.key === firstKey));
    const arbiterIndex = arbiterKey === null ? -1 : rows.findIndex((r) => r.key === arbiterKey);
    // L'arbitre unique ne joue pas : il ne peut pas commencer.
    const pickArbiter = (key) => {
        setArbiterKey(key);
        if (key !== null && key === firstKey)
            setFirstKey(rows.find((x) => x.key !== key).key);
    };
    const setup = {
        players: rows.map(({ name, avatar }) => ({ name, avatar })),
        firstPlayerIndex: firstIndex,
        winScore,
        debateSec,
        enabledThemes: themes,
        fixedArbiterIndex: arbiterIndex >= 0 ? arbiterIndex : null,
    };
    const error = validateSetup(setup, cfg);
    const update = (key, patch) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
    const move = (i, d) => setRows((rs) => {
        const j = i + d;
        if (j < 0 || j >= rs.length)
            return rs;
        const copy = [...rs];
        [copy[i], copy[j]] = [copy[j], copy[i]];
        return copy;
    });
    const chooseAvatar = (key, avatar) => setRows((rs) => {
        const current = rs.find((r) => r.key === key).avatar;
        // Si le personnage est déjà pris, les deux joueurs échangent.
        return rs.map((r) => (r.key === key ? { ...r, avatar } : r.avatar === avatar ? { ...r, avatar: current } : r));
    });
    return (_jsxs("main", { className: "screen", children: [_jsx(TopBar, { title: t.setup.title }), _jsxs("div", { className: "scroll stack", children: [_jsx("p", { className: "muted", children: t.setup.subtitle }), _jsx("ol", { className: "setup-list", children: rows.map((r, i) => (_jsxs("li", { className: "setup-row card", children: [_jsx("button", { className: "avatar-btn", onClick: () => setPicking(r.key), "aria-label": `${t.setup.chooseAvatar} — ${t.avatars[r.avatar].name}`, children: _jsx(Avatar, { id: r.avatar, size: 52, title: false }) }), _jsxs("div", { className: "setup-main", children: [_jsx("input", { className: "name-input", value: r.name, maxLength: 16, placeholder: t.setup.namePlaceholder(i + 1), "aria-label": t.setup.namePlaceholder(i + 1), autoComplete: "off", enterKeyHint: "next", onChange: (e) => update(r.key, { name: e.target.value }) }), _jsxs("div", { className: "setup-sub", children: [_jsx("span", { className: "muted small", children: t.avatars[r.avatar].name }), arbiterKey !== r.key && (_jsxs("label", { className: `first-pick ${firstKey === r.key ? 'on' : ''}`, children: [_jsx("input", { type: "radio", name: "first", checked: firstKey === r.key, onChange: () => setFirstKey(r.key) }), t.setup.starts] })), arbiterKey !== null && (_jsxs("label", { className: `first-pick ${arbiterKey === r.key ? 'on' : ''}`, children: [_jsx("input", { type: "radio", name: "arbiter", checked: arbiterKey === r.key, onChange: () => pickArbiter(r.key) }), "\u2696\uFE0F ", t.setup.arbiter] }))] })] }), _jsxs("div", { className: "setup-tools", children: [_jsx("button", { className: "icon-btn", onClick: () => move(i, -1), disabled: i === 0, "aria-label": t.setup.moveUp, children: "\u25B2" }), _jsx("button", { className: "icon-btn", onClick: () => move(i, 1), disabled: i === rows.length - 1, "aria-label": t.setup.moveDown, children: "\u25BC" }), rows.length > cfg.minPlayers && (_jsx("button", { className: "icon-btn", "aria-label": t.setup.remove, onClick: () => {
                                                setRows((rs) => rs.filter((x) => x.key !== r.key));
                                                if (firstKey === r.key)
                                                    setFirstKey(rows.find((x) => x.key !== r.key).key);
                                            }, children: "\u2715" }))] })] }, r.key))) }), rows.length < cfg.maxPlayers && (_jsxs(Button, { variant: "secondary", onClick: () => setRows((rs) => [...rs, { key: keySeq++, name: '', avatar: freeAvatar(rs) }]), children: ["+ ", t.setup.addPlayer] })), _jsxs("p", { className: "muted small", children: [_jsx("strong", { children: t.setup.firstPlayer }), " ", t.setup.firstPlayerHint] }), _jsx("section", { className: "card", children: _jsxs("label", { className: "toggle", children: [_jsxs("span", { children: ["\u2696\uFE0F ", t.setup.fixedArbiter, _jsx("small", { className: "theme-hint", children: t.setup.fixedArbiterHint })] }), _jsx("input", { type: "checkbox", checked: arbiterKey !== null, onChange: (e) => pickArbiter(e.target.checked ? (rows.find((x) => x.key !== firstKey) ?? rows[0]).key : null) })] }) }), _jsxs("section", { className: "card", children: [_jsx("h2", { children: t.setup.winScore }), _jsx("div", { className: "segmented", role: "radiogroup", "aria-label": t.setup.winScore, children: cfg.winScoreOptions.map((n) => (_jsx("button", { role: "radio", "aria-checked": winScore === n, className: winScore === n ? 'on' : '', onClick: () => setWinScore(n), children: t.setup.winScoreValue(n) }, n))) })] }), _jsxs("section", { className: "card", children: [_jsx("h2", { children: t.setup.duration }), _jsx("div", { className: "segmented", role: "radiogroup", "aria-label": t.setup.duration, children: cfg.debateDurations.map((d) => (_jsx("button", { role: "radio", "aria-checked": debateSec === d, className: debateSec === d ? 'on' : '', onClick: () => setDebateSec(d), children: t.setup.seconds(d) }, d))) })] }), _jsxs("section", { className: "card", children: [_jsx("h2", { children: t.setup.themes }), _jsx("ul", { className: "theme-toggles", children: cfg.themes.map((th) => {
                                    const on = themes.includes(th.id);
                                    return (_jsx("li", { children: _jsxs("label", { className: "toggle", style: { ['--accent']: themeColor(cfg, th.id) }, children: [_jsx("span", { className: "theme-dot" }), _jsxs("span", { className: on ? '' : 'muted', children: [t.themes[th.id], !on && _jsxs("em", { children: [" \u00B7 ", t.setup.themeOff] }), _jsx("small", { className: "theme-hint", children: t.themeHints[th.id] })] }), _jsx("input", { type: "checkbox", checked: on, disabled: !canToggle(th.optional), onChange: (e) => setThemes((ts) => (e.target.checked ? [...ts, th.id] : ts.filter((x) => x !== th.id))) })] }) }, th.id));
                                }) }), !fullVersion && cfg.freeVersionOptionalOnly && _jsx("p", { className: "muted small", children: t.setup.lockedHint })] })] }), _jsxs("div", { className: "footer-actions", children: [showErrors && error && _jsx("p", { className: "error", children: t.setup.errors[error] }), _jsxs("div", { className: "row gap", children: [_jsx(Button, { variant: "secondary", onClick: onBack, children: t.common.back }), _jsx(Button, { onClick: () => {
                                    if (error)
                                        setShowErrors(true);
                                    else
                                        onStart(setup);
                                }, children: t.setup.start })] })] }), picking !== null && (_jsx(Sheet, { title: t.setup.chooseAvatar, onClose: () => setPicking(null), children: _jsx("div", { className: "avatars-grid", children: cfg.avatars.map((a) => {
                        const owner = rows.find((r) => r.avatar === a);
                        const mine = owner?.key === picking;
                        return (_jsxs("button", { className: `avatar-card pick ${mine ? 'on' : ''}`, onClick: () => {
                                chooseAvatar(picking, a);
                                setPicking(null);
                            }, children: [_jsx(Avatar, { id: a, size: 64 }), _jsx("strong", { children: t.avatars[a].name }), _jsx("small", { children: t.avatars[a].desc }), owner && !mine && _jsxs("span", { className: "taken", children: [owner.name || '…', " \u21C4"] })] }, a));
                    }) }) }))] }));
}
