import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { AVATAR_COLORS } from '../../config/gameConfig';
import { DEFAULT_CONFIG } from '../../config/gameConfig';
import { competitors, ranking } from '../../engine/game';
import { t } from '../../i18n';
import { Avatar } from '../components/Avatar';
import { Button, Confirm } from '../components/common';
export function Home({ saved, onNew, onResume, onRules, onSettings }) {
    const [confirm, setConfirm] = useState(false);
    const inProgress = saved && saved.phase !== 'victory' ? saved : null;
    const leader = inProgress ? ranking(competitors(inProgress))[0].player : null;
    return (_jsxs("main", { className: "screen home", children: [_jsx("div", { className: "home-avatars", "aria-hidden": true, children: DEFAULT_CONFIG.avatars.map((a, i) => (_jsx("div", { className: "home-avatar", style: { animationDelay: `${i * 0.12}s`, ['--glow']: AVATAR_COLORS[a] }, children: _jsx(Avatar, { id: a, size: 52, title: false }) }, a))) }), _jsxs("h1", { className: "logo", children: [_jsx("span", { children: "100" }), _jsx("span", { children: "Convictions" })] }), _jsx("p", { className: "tagline", children: t.tagline }), _jsxs("div", { className: "stack home-actions", children: [inProgress && (_jsxs(Button, { onClick: onResume, children: [t.home.resume, _jsx("small", { children: t.home.resumeInfo(inProgress.history.length + (inProgress.round ? 1 : 0) || 1, `${leader.name} (${leader.score})`) })] })), _jsx(Button, { variant: inProgress ? 'secondary' : 'primary', onClick: () => (inProgress ? setConfirm(true) : onNew()), children: t.home.newGame }), _jsx(Button, { variant: "secondary", onClick: onRules, children: t.home.rules }), _jsx(Button, { variant: "ghost", onClick: onSettings, children: t.home.settings })] }), confirm && (_jsx(Confirm, { message: t.home.confirmErase, onNo: () => setConfirm(false), onYes: () => {
                    setConfirm(false);
                    onNew();
                } }))] }));
}
