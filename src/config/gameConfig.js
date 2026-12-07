export const DEFAULT_CONFIG = {
    winScoreOptions: [5, 7],
    defaultWinScore: 7,
    finishTableRound: true,
    finalRule: 'allQualified',
    minPlayers: 3,
    maxPlayers: 6,
    debateDurations: [90, 120, 180],
    defaultDebateSec: 90,
    perturbationTokens: 2,
    helpTokens: 2,
    helpMinPlayers: 4,
    verdictNotes: [0, 1, 2],
    allowNegativeGain: true,
    minScore: 0,
    freeVersionOptionalOnly: true,
    themeDraw: 'uniform',
    recycleWhenExhausted: true,
    allowSameEffectTwicePerRound: false,
    maxHelpPerRound: null,
    themes: [
        { id: 'societe', color: '#ff8a2a', optional: false },
        { id: 'politique', color: '#3d8bff', optional: false },
        { id: 'futur', color: '#a35bff', optional: false },
        { id: 'touchy', color: '#ff4fa3', optional: true },
        { id: 'absurde', color: '#a6f23a', optional: false },
    ],
    effects: [
        { id: 'preuve' },
        { id: 'porteParole', minPlayers: 4 },
        { id: 'sansTonArgument' },
        { id: 'tousContre1', blocksHelp: true, minPlayers: 4 },
        { id: 'dernierMot', durationSec: 30 },
    ],
    penalties: [{ id: 'preuve', value: 1, linkedEffect: 'preuve' }],
    avatars: ['logicien', 'diplomate', 'provocateur', 'sceptique', 'reveur', 'avocat'],
};
export const AVATAR_COLORS = {
    logicien: '#2bb8ff',
    diplomate: '#ffd21f',
    provocateur: '#ff2f9a',
    sceptique: '#9b4dff',
    reveur: '#59e02b',
    avocat: '#ff7a1a',
};
export function themeColor(config, id) {
    return config.themes.find((t) => t.id === id)?.color ?? '#ffffff';
}
