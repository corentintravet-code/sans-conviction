import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { checkEffect, playerById } from '../../engine/game';
import { t } from '../../i18n';
import { sfx } from '../../audio/sound';
import { Avatar } from './Avatar';
import { Button, Sheet } from './common';
/** Saisie des perturbations par l'arbitre, entre le tirage du duel et la révélation du sujet. */
export function PerturbationPanel({ game, dispatch }) {
    const r = game.round;
    const [open, setOpen] = useState(false);
    const [perturber, setPerturber] = useState(null);
    const perturbers = game.players.filter((p) => p.id !== r.activeId && p.id !== r.arbiterId);
    const anyToken = perturbers.some((p) => p.perturbations > 0);
    return (_jsxs("section", { className: "card perturb-panel", children: [_jsxs("h2", { children: ["\u26A1 ", t.duel.perturbTitle] }), _jsx("p", { className: "hint", children: t.duel.perturbHint }), r.effects.length > 0 && (_jsx("ul", { className: "played", children: r.effects.map((e, i) => {
                    const by = playerById(game, e.by);
                    return (_jsxs("li", { className: "on", children: [_jsx(Avatar, { id: by.avatar, size: 28 }), _jsxs("div", { className: "played-main", children: [_jsx("strong", { children: t.effects[e.effect].name }), _jsx("small", { children: by.name })] }), _jsx("button", { className: "mini ghost", onClick: () => dispatch({ type: 'CANCEL_EFFECT', index: i }), children: t.debate.undo })] }, i));
                }) })), _jsxs(Button, { variant: "secondary", className: "perturb-btn", disabled: !anyToken, onClick: () => {
                    setPerturber(null);
                    setOpen(true);
                }, children: ["\u26A1 ", t.debate.perturbation] }), open && (_jsx(Sheet, { title: perturber ? t.debate.whichEffect : t.debate.whoPlays, onClose: () => setOpen(false), children: !perturber ? (_jsx("ul", { className: "choice-list", children: perturbers.map((p) => (_jsx("li", { children: _jsxs("button", { className: "choice", disabled: p.perturbations <= 0, onClick: () => setPerturber(p.id), children: [_jsx(Avatar, { id: p.avatar, size: 40 }), _jsxs("span", { className: "choice-main", children: [_jsx("strong", { children: p.name }), _jsx("small", { children: p.perturbations > 0 ? t.debate.tokensLeft(p.perturbations) : t.effectRefusals.noToken })] }), _jsxs("span", { className: "tok tok-p", children: ["\u26A1", p.perturbations] })] }) }, p.id))) })) : (_jsx("ul", { className: "choice-list", children: game.config.effects.map((e) => {
                        const id = e.id;
                        const why = checkEffect(game, perturber, id);
                        return (_jsx("li", { children: _jsx("button", { className: "choice effect", disabled: !!why, onClick: () => {
                                    dispatch({ type: 'PLAY_EFFECT', by: perturber, effect: id, now: Date.now() });
                                    sfx.perturb();
                                    setOpen(false);
                                }, children: _jsxs("span", { className: "choice-main", children: [_jsx("strong", { children: t.effects[id].name }), _jsx("small", { children: why ? t.effectRefusals[why] : t.effects[id].rule })] }) }) }, id));
                    }) })) }))] }));
}
