import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AVATAR_COLORS } from '../../config/gameConfig';
import { t } from '../../i18n';
/**
 * Les six « petits contradicteurs », dessinés en SVG (provisoires, en attendant
 * les illustrations définitives). Aucun pouvoir spécifique.
 */
export function Avatar({ id, size = 56, title = true }) {
    const c = AVATAR_COLORS[id];
    const g = `g-${id}`;
    return (_jsxs("svg", { className: `avatar avatar-${id}`, width: size, height: size, viewBox: "0 0 100 100", role: "img", "aria-label": title ? t.avatars[id].name : undefined, "aria-hidden": title ? undefined : true, children: [_jsx("defs", { children: _jsxs("radialGradient", { id: g, cx: "35%", cy: "30%", r: "75%", children: [_jsx("stop", { offset: "0%", stopColor: "#ffffff", stopOpacity: "0.55" }), _jsx("stop", { offset: "35%", stopColor: c }), _jsx("stop", { offset: "100%", stopColor: c, stopOpacity: "0.85" })] }) }), id === 'avocat' && _jsx("path", { d: "M22 58 Q12 86 26 94 L74 94 Q88 86 78 58 Z", fill: "#c2410c" }), id === 'reveur' && (_jsxs("g", { fill: "#fff", opacity: "0.9", children: [_jsx("circle", { cx: "84", cy: "10", r: "9" }), _jsx("circle", { cx: "76", cy: "9", r: "6" }), _jsx("circle", { cx: "91", cy: "15", r: "5" }), _jsx("circle", { cx: "74", cy: "22", r: "2.5" })] })), _jsx("ellipse", { cx: "50", cy: "92", rx: "30", ry: "6", fill: c, opacity: "0.35" }), _jsx("rect", { x: "31", y: "64", width: "38", height: "26", rx: "13", fill: `url(#${g})` }), _jsx("circle", { cx: "50", cy: "44", r: "30", fill: `url(#${g})` }), _jsx(Face, { id: id })] }));
}
function Face({ id }) {
    const ink = '#1b1030';
    switch (id) {
        case 'logicien':
            return (_jsxs("g", { children: [_jsx("rect", { x: "27", y: "35", width: "19", height: "14", rx: "5", fill: "#fff", fillOpacity: "0.35", stroke: ink, strokeWidth: "3.5" }), _jsx("rect", { x: "54", y: "35", width: "19", height: "14", rx: "5", fill: "#fff", fillOpacity: "0.35", stroke: ink, strokeWidth: "3.5" }), _jsx("path", { d: "M46 41 H54", stroke: ink, strokeWidth: "3" }), _jsx("circle", { cx: "37", cy: "42", r: "3", fill: ink }), _jsx("circle", { cx: "63", cy: "42", r: "3", fill: ink }), _jsx("path", { d: "M41 58 Q50 63 59 57", stroke: ink, strokeWidth: "3.5", fill: "none", strokeLinecap: "round" })] }));
        case 'diplomate':
            return (_jsxs("g", { stroke: ink, strokeWidth: "3.5", fill: "none", strokeLinecap: "round", children: [_jsx("path", { d: "M32 42 Q38 36 44 42" }), _jsx("path", { d: "M56 42 Q62 36 68 42" }), _jsx("path", { d: "M36 54 Q50 68 64 54", fill: "#fff", fillOpacity: "0.9" }), _jsx("circle", { cx: "30", cy: "52", r: "4", fill: "#ff8a65", stroke: "none", opacity: "0.6" }), _jsx("circle", { cx: "70", cy: "52", r: "4", fill: "#ff8a65", stroke: "none", opacity: "0.6" })] }));
        case 'provocateur':
            return (_jsxs("g", { stroke: ink, strokeWidth: "3.5", strokeLinecap: "round", children: [_jsx("path", { d: "M30 33 L44 38" }), _jsx("path", { d: "M70 33 L56 38" }), _jsx("circle", { cx: "38", cy: "44", r: "3.5", fill: ink }), _jsx("circle", { cx: "62", cy: "44", r: "3.5", fill: ink }), _jsx("path", { d: "M38 56 Q52 66 64 53", fill: "#fff" })] }));
        case 'sceptique':
            return (_jsxs("g", { strokeLinecap: "round", children: [_jsx("path", { d: "M30 34 Q37 30 43 34", stroke: ink, strokeWidth: "3.5", fill: "none" }), _jsx("circle", { cx: "37", cy: "43", r: "3.5", fill: ink }), _jsx("path", { d: "M42 58 H58", stroke: ink, strokeWidth: "3.5" }), _jsx("circle", { cx: "63", cy: "42", r: "11", fill: "#fff", fillOpacity: "0.3", stroke: ink, strokeWidth: "4" }), _jsx("circle", { cx: "63", cy: "42", r: "5", fill: ink }), _jsx("path", { d: "M71 50 L82 64", stroke: ink, strokeWidth: "6" })] }));
        case 'reveur':
            return (_jsxs("g", { stroke: ink, strokeWidth: "3.5", fill: "none", strokeLinecap: "round", children: [_jsx("path", { d: "M32 40 Q38 45 44 40" }), _jsx("path", { d: "M56 40 Q62 45 68 40" }), _jsx("path", { d: "M40 54 Q50 62 60 54" }), _jsx("circle", { cx: "31", cy: "50", r: "4", fill: "#fff", stroke: "none", opacity: "0.35" }), _jsx("circle", { cx: "69", cy: "50", r: "4", fill: "#fff", stroke: "none", opacity: "0.35" })] }));
        case 'avocat':
            return (_jsxs("g", { stroke: ink, strokeWidth: "3.5", strokeLinecap: "round", children: [_jsx("path", { d: "M30 32 L45 39" }), _jsx("path", { d: "M70 32 L55 39" }), _jsx("circle", { cx: "39", cy: "45", r: "3.5", fill: ink }), _jsx("circle", { cx: "61", cy: "45", r: "3.5", fill: ink }), _jsx("path", { d: "M40 58 Q48 55 60 59", fill: "none" })] }));
    }
}
