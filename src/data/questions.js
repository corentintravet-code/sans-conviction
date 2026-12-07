import raw from './questions.json';
/** Garde uniquement les questions validées, sans doublon d'id ni de texte. */
export function cleanQuestions(list) {
    const ids = new Set();
    const texts = new Set();
    const out = [];
    for (const q of list) {
        if (!q.valide)
            continue;
        const key = q.texte.trim().toLowerCase();
        if (ids.has(q.id) || texts.has(key))
            continue;
        ids.add(q.id);
        texts.add(key);
        out.push({ ...q, texte: q.texte.trim() });
    }
    return out;
}
export const QUESTIONS = cleanQuestions(raw);
