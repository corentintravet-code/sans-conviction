const GAME_KEY = 'sans-conviction:partie';
const PREFS_KEY = 'sans-conviction:reglages';
export const DEFAULT_PREFS = { sound: true, reducedMotion: false, fullVersion: false };
function defaultStore() {
    try {
        return typeof localStorage !== 'undefined' ? localStorage : null;
    }
    catch {
        return null;
    }
}
export function saveGame(state, store = defaultStore()) {
    try {
        store?.setItem(GAME_KEY, JSON.stringify(state));
    }
    catch {
        /* stockage plein ou indisponible : la partie continue en mémoire */
    }
}
export function loadGame(store = defaultStore()) {
    try {
        const raw = store?.getItem(GAME_KEY);
        if (!raw)
            return null;
        const s = JSON.parse(raw);
        if (s?.schema !== 2 || !Array.isArray(s.players))
            return null;
        return s;
    }
    catch {
        return null;
    }
}
export function clearGame(store = defaultStore()) {
    store?.removeItem(GAME_KEY);
}
export function loadPrefs(store = defaultStore()) {
    try {
        const raw = store?.getItem(PREFS_KEY);
        return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : { ...DEFAULT_PREFS };
    }
    catch {
        return { ...DEFAULT_PREFS };
    }
}
export function savePrefs(p, store = defaultStore()) {
    try {
        store?.setItem(PREFS_KEY, JSON.stringify(p));
    }
    catch {
        /* ignore */
    }
}
