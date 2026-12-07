import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { t } from '../../i18n';
import { Button, Confirm, TopBar } from '../components/common';
export function Settings({ prefs, onChange, hasGame, onErase, onBack }) {
    const [confirm, setConfirm] = useState(false);
    return (_jsxs("main", { className: "screen", children: [_jsx(TopBar, { title: t.settings.title }), _jsxs("div", { className: "scroll stack", children: [_jsxs("label", { className: "toggle card", children: [_jsx("span", { children: t.settings.sound }), _jsx("input", { type: "checkbox", checked: prefs.sound, onChange: (e) => onChange({ ...prefs, sound: e.target.checked }) })] }), _jsxs("label", { className: "toggle card", children: [_jsx("span", { children: t.settings.reducedMotion }), _jsx("input", { type: "checkbox", checked: prefs.reducedMotion, onChange: (e) => onChange({ ...prefs, reducedMotion: e.target.checked }) })] }), _jsxs("label", { className: "toggle card", children: [_jsxs("span", { children: [t.settings.fullVersion, _jsx("small", { className: "muted small", style: { display: 'block', fontWeight: 400 }, children: t.settings.fullVersionHint })] }), _jsx("input", { type: "checkbox", checked: prefs.fullVersion, onChange: (e) => onChange({ ...prefs, fullVersion: e.target.checked }) })] }), hasGame && (_jsx(Button, { variant: "danger", onClick: () => setConfirm(true), children: t.settings.eraseGame })), _jsx("p", { className: "muted center", children: t.settings.about })] }), _jsx("div", { className: "footer-actions", children: _jsx(Button, { onClick: onBack, children: t.common.back }) }), confirm && (_jsx(Confirm, { message: t.settings.confirmErase, onNo: () => setConfirm(false), onYes: () => {
                    setConfirm(false);
                    onErase();
                } }))] }));
}
