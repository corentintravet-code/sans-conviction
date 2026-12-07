import type { GameState } from '../engine/types';

const GAME_KEY = 'sans-conviction:partie';
const PREFS_KEY = 'sans-conviction:reglages';

export interface Prefs {
  sound: boolean;
  reducedMotion: boolean;
  /** Version complète débloquée (en attendant l'achat intégré des stores). */
  fullVersion: boolean;
}

export const DEFAULT_PREFS: Prefs = { sound: true, reducedMotion: false, fullVersion: false };

/** Stockage minimal (localStorage dans le navigateur, injectable pour les tests). */
export interface KV {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

function defaultStore(): KV | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function saveGame(state: GameState, store: KV | null = defaultStore()): void {
  try {
    store?.setItem(GAME_KEY, JSON.stringify(state));
  } catch {
    /* stockage plein ou indisponible : la partie continue en mémoire */
  }
}

export function loadGame(store: KV | null = defaultStore()): GameState | null {
  try {
    const raw = store?.getItem(GAME_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as GameState;
    if (s?.schema !== 2 || !Array.isArray(s.players)) return null;
    return s;
  } catch {
    return null;
  }
}

export function clearGame(store: KV | null = defaultStore()): void {
  store?.removeItem(GAME_KEY);
}

export function loadPrefs(store: KV | null = defaultStore()): Prefs {
  try {
    const raw = store?.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : { ...DEFAULT_PREFS };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(p: Prefs, store: KV | null = defaultStore()): void {
  try {
    store?.setItem(PREFS_KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}
