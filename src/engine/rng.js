/** Générateur pseudo-aléatoire déterministe (mulberry32). L'état est stocké dans la partie. */
export function nextRandom(seed) {
    const s = (seed + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return [value, s];
}
/** Petit utilitaire pour enchaîner plusieurs tirages dans un même réducteur. */
export class Rng {
    seed;
    constructor(seed) {
        this.seed = seed;
    }
    next() {
        const [v, s] = nextRandom(this.seed);
        this.seed = s;
        return v;
    }
    pick(list) {
        if (list.length === 0)
            throw new Error('Tirage dans une liste vide');
        return list[Math.floor(this.next() * list.length)];
    }
}
export function randomSeed() {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
        return crypto.getRandomValues(new Uint32Array(1))[0];
    }
    return Math.floor(Math.random() * 2 ** 32);
}
