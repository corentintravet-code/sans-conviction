import raw from './questions.json';
import type { ThemeId } from '../config/gameConfig';

export interface Question {
  id: string;
  theme: ThemeId;
  texte: string;
  valide: boolean;
  note?: string;
}

/** Garde uniquement les questions validées, sans doublon d'id ni de texte. */
export function cleanQuestions(list: Question[]): Question[] {
  const ids = new Set<string>();
  const texts = new Set<string>();
  const out: Question[] = [];
  for (const q of list) {
    if (!q.valide) continue;
    const key = q.texte.trim().toLowerCase();
    if (ids.has(q.id) || texts.has(key)) continue;
    ids.add(q.id);
    texts.add(key);
    out.push({ ...q, texte: q.texte.trim() });
  }
  return out;
}

export const QUESTIONS: Question[] = cleanQuestions(raw as Question[]);
