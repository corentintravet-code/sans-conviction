/** Petits effets sonores synthétisés (aucun fichier audio). Désactivables dans les réglages. */
let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(on: boolean) {
  enabled = on;
}

function audio(): AudioContext | null {
  if (!enabled) return null;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx ??= new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.12) {
  const a = audio();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t0 = a.currentTime + start;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

export const sfx = {
  tap: () => tone(660, 0, 0.06, 'triangle', 0.06),
  tick: () => tone(880, 0, 0.05, 'square', 0.04),
  reveal: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.18, 'triangle')),
  vs: () => {
    tone(196, 0, 0.25, 'sawtooth', 0.08);
    tone(294, 0.12, 0.3, 'sawtooth', 0.08);
  },
  perturb: () => [440, 330].forEach((f, i) => tone(f, i * 0.09, 0.15, 'square', 0.07)),
  points: () => [659, 880].forEach((f, i) => tone(f, i * 0.1, 0.2, 'triangle')),
  timeUp: () => [880, 660, 880, 660].forEach((f, i) => tone(f, i * 0.15, 0.14, 'square', 0.08)),
  victory: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.25, 'triangle', 0.1)),
};
