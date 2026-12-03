/**
 * Chronomètre fondé sur une heure de fin : il reste juste même si l'application
 * est fermée puis rouverte, ou si le téléphone met l'onglet en veille.
 */
export interface Timer {
  durationMs: number;
  /** Heure de fin (ms epoch) quand le chrono tourne, sinon null. */
  endsAt: number | null;
  /** Temps restant quand le chrono est en pause ou pas encore lancé. */
  remainingMs: number;
}

export function createTimer(durationMs: number): Timer {
  return { durationMs, endsAt: null, remainingMs: durationMs };
}

export function startTimer(t: Timer, now: number): Timer {
  if (t.endsAt !== null) return t;
  return { ...t, endsAt: now + t.remainingMs };
}

export function pauseTimer(t: Timer, now: number): Timer {
  if (t.endsAt === null) return t;
  return { ...t, endsAt: null, remainingMs: Math.max(0, t.endsAt - now) };
}

export function remaining(t: Timer, now: number): number {
  return t.endsAt === null ? t.remainingMs : Math.max(0, t.endsAt - now);
}

export function isRunning(t: Timer): boolean {
  return t.endsAt !== null;
}
