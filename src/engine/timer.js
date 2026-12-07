export function createTimer(durationMs) {
    return { durationMs, endsAt: null, remainingMs: durationMs };
}
export function startTimer(t, now) {
    if (t.endsAt !== null)
        return t;
    return { ...t, endsAt: now + t.remainingMs };
}
export function pauseTimer(t, now) {
    if (t.endsAt === null)
        return t;
    return { ...t, endsAt: null, remainingMs: Math.max(0, t.endsAt - now) };
}
export function remaining(t, now) {
    return t.endsAt === null ? t.remainingMs : Math.max(0, t.endsAt - now);
}
export function isRunning(t) {
    return t.endsAt !== null;
}
