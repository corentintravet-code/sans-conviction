import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { t } from '../../i18n';
import { Avatar } from './Avatar';
export function useNow(intervalMs = 250, active = true) {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        if (!active)
            return;
        const id = window.setInterval(() => setNow(Date.now()), intervalMs);
        const onVis = () => setNow(Date.now());
        document.addEventListener('visibilitychange', onVis);
        return () => {
            window.clearInterval(id);
            document.removeEventListener('visibilitychange', onVis);
        };
    }, [intervalMs, active]);
    return now;
}
/** Bouton protégé contre le double appui (une seule action par 600 ms). */
export function Button({ children, onClick, variant = 'primary', disabled, className = '', type = 'button', ...rest }) {
    const [lock, setLock] = useState(false);
    return (_jsx("button", { type: type, className: `btn btn-${variant} ${className}`, disabled: disabled || lock, onClick: () => {
            if (!onClick)
                return;
            setLock(true);
            window.setTimeout(() => setLock(false), 600);
            onClick();
        }, ...rest, children: children }));
}
export function Sheet({ title, onClose, children }) {
    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);
    return (_jsx("div", { className: "sheet-backdrop", onClick: onClose, children: _jsxs("div", { className: "sheet", role: "dialog", "aria-modal": "true", "aria-label": title, onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: "sheet-head", children: [_jsx("h2", { children: title }), _jsx("button", { className: "icon-btn", onClick: onClose, "aria-label": t.common.close, children: "\u2715" })] }), _jsx("div", { className: "sheet-body", children: children })] }) }));
}
export function Confirm({ message, onYes, onNo, yes = t.common.confirm }) {
    return (_jsx(Sheet, { title: message, onClose: onNo, children: _jsxs("div", { className: "row gap", children: [_jsx(Button, { variant: "secondary", onClick: onNo, children: t.common.cancel }), _jsx(Button, { onClick: onYes, children: yes })] }) }));
}
export function PlayerTag({ player, label, size = 44 }) {
    return (_jsxs("div", { className: "player-tag", children: [_jsx(Avatar, { id: player.avatar, size: size }), _jsxs("div", { children: [label && _jsx("div", { className: "tag-label", children: label }), _jsx("div", { className: "tag-name", children: player.name })] })] }));
}
export function Tokens({ player }) {
    return (_jsxs("span", { className: "tokens", "aria-label": `${player.perturbations} perturbation(s), ${player.help} HELP`, children: [_jsxs("span", { className: "tok tok-p", title: t.debate.perturbation, children: ["\u26A1", player.perturbations] }), _jsxs("span", { className: "tok tok-h", title: t.debate.help, children: ["\u270B", player.help] })] }));
}
export function TopBar({ title, onMenu, right }) {
    return (_jsxs("header", { className: "topbar", children: [onMenu ? (_jsx("button", { className: "icon-btn", onClick: onMenu, "aria-label": t.common.menu, children: "\u2630" })) : (_jsx("span", {})), _jsx("div", { className: "topbar-title", children: title }), _jsx("div", { children: right })] }));
}
