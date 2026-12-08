import { DEFAULT_CONFIG } from '../config/gameConfig';
import { QUESTIONS } from '../data/questions';

/** Nombre de sujets de la version gratuite. */
export const FREE_COUNT = DEFAULT_CONFIG.freeQuestionIds.filter((id) => QUESTIONS.some((q) => q.id === id)).length;

/** Nombre total de sujets, arrondi à la dizaine inférieure (« plus de 180 »). */
export const totalLabel = () => String(Math.floor(QUESTIONS.length / 10) * 10);
