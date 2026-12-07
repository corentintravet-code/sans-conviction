import { AVATAR_COLORS, type AvatarId } from '../../config/gameConfig';
import { t } from '../../i18n';

/**
 * Les six « petits contradicteurs » : des pions dessinés en vectoriel, chacun avec
 * son geste et son accessoire. Aucun pouvoir spécifique.
 */

const INK = '#1b1030';

/** Teinte foncée de chaque personnage (ombres, bras, socle). */
const SHADE: Record<AvatarId, string> = {
  sceptique: '#0f9fb8',
  provocateur: '#d9560a',
  diplomate: '#6f35d9',
  reveur: '#d62c7f',
  logicien: '#7fb81a',
  avocat: '#3d3dd1',
};

export function Avatar({ id, size = 56, title = true }: { id: AvatarId; size?: number; title?: boolean }) {
  const c = AVATAR_COLORS[id];
  const d = SHADE[id];
  const g = `av-${id}`;
  return (
    <svg
      className={`avatar avatar-${id}`}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={title ? t.avatars[id].name : undefined}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <radialGradient id={`${g}-h`} cx="36%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="30%" stopColor={c} />
          <stop offset="100%" stopColor={d} />
        </radialGradient>
        <linearGradient id={`${g}-b`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor={c} />
          <stop offset="100%" stopColor={d} />
        </linearGradient>
      </defs>
      <Behind id={id} c={c} d={d} />
      {/* socle */}
      <ellipse cx="50" cy="93" rx="27" ry="5" fill={d} />
      <ellipse cx="50" cy="89" rx="27" ry="5.5" fill={c} />
      {/* corps */}
      <path d="M42 54 Q41 74 29 88 Q50 93 71 88 Q59 74 58 54 Z" fill={`url(#${g}-b)`} />
      {/* tête */}
      <circle cx="50" cy="36" r="22" fill={`url(#${g}-h)`} />
      <Face id={id} />
      <Front id={id} c={c} d={d} />
    </svg>
  );
}

type Part = { id: AvatarId; c: string; d: string };
const arm = (d: string) => ({ stroke: d, strokeWidth: 7, strokeLinecap: 'round' as const, fill: 'none' });

/** Éléments derrière le pion (cape, bulles, nuage…). */
function Behind({ id, c, d }: Part) {
  switch (id) {
    case 'sceptique':
      return (
        <g stroke={c} strokeWidth="3.5" strokeLinecap="round">
          <path d="M78 8 L82 2" />
          <path d="M84 14 L92 10" />
          <path d="M86 22 L95 22" />
        </g>
      );
    case 'provocateur':
      return (
        <g stroke={c} strokeWidth="3.5" strokeLinecap="round">
          <path d="M76 8 L80 1" />
          <path d="M83 13 L91 7" />
          <path d="M86 21 L95 19" />
        </g>
      );
    case 'diplomate':
      return (
        <g fill="none" stroke={c} strokeWidth="3" strokeLinejoin="round">
          <path d="M6 6 H30 Q34 6 34 10 V17 Q34 21 30 21 H14 L9 26 V21 H6 Q2 21 2 17 V10 Q2 6 6 6 Z" />
          <path d="M70 3 H94 Q98 3 98 7 V14 Q98 18 94 18 H91 V23 L86 18 H70 Q66 18 66 14 V7 Q66 3 70 3 Z" />
        </g>
      );
    case 'reveur':
      return (
        <g>
          <path
            d="M72 20 Q66 20 66 14 Q66 8 72 8 Q74 1 82 2 Q89 1 91 8 Q98 9 97 15 Q96 21 89 20 Z"
            fill="none"
            stroke={c}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M81.5 6.5 L83 11 L87.5 12 L83 13.5 L81.5 18 L80 13.5 L75.5 12 L80 11 Z" fill="#fff" />
          <circle cx="70" cy="25" r="2.5" fill={c} />
          <circle cx="66" cy="30" r="1.6" fill={c} />
        </g>
      );
    case 'logicien':
      return (
        <g fill={c}>
          <rect x="78" y="14" width="4.5" height="8" rx="1.5" />
          <rect x="85" y="9" width="4.5" height="13" rx="1.5" />
          <rect x="92" y="3" width="4.5" height="19" rx="1.5" />
        </g>
      );
    case 'avocat':
      return (
        <g>
          <path d="M42 50 L24 46 L30 56 Q22 72 14 90 Q50 96 86 90 Q78 72 70 56 L76 46 L58 50 Z" fill={d} />
          <circle cx="86" cy="12" r="10" fill="none" stroke={c} strokeWidth="3" />
          <path d="M79 19 L76 25 L83 21" fill={c} />
          <path d="M88 5 L82 13 H87 L84 19 L91 10 H86 Z" fill={c} />
        </g>
      );
  }
}

/** Gestes et objets devant le corps. */
function Front({ id, c, d }: Part) {
  switch (id) {
    case 'sceptique':
      return (
        <g>
          {/* bras croisé + main au menton */}
          <path d="M60 64 Q52 70 42 66" {...arm(d)} />
          <path d="M41 70 Q34 62 41 57" {...arm(d)} />
          <circle cx="43" cy="56" r="5.5" fill={c} stroke={d} strokeWidth="1.5" />
        </g>
      );
    case 'provocateur':
      return (
        <g>
          <path d="M43 62 Q32 64 36 74" {...arm(d)} />
          <path d="M57 62 Q70 60 80 54" {...arm(d)} />
          <circle cx="82" cy="53" r="5" fill={c} stroke={d} strokeWidth="1.5" />
          <path d="M85 51 L93 47" stroke={c} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'diplomate':
      return (
        <g>
          <path d="M43 64 Q32 68 22 62" {...arm(d)} />
          <path d="M57 64 Q68 68 78 62" {...arm(d)} />
          <ellipse cx="18" cy="60" rx="6.5" ry="3.5" fill={c} stroke={d} strokeWidth="1.5" />
          <ellipse cx="82" cy="60" rx="6.5" ry="3.5" fill={c} stroke={d} strokeWidth="1.5" />
        </g>
      );
    case 'reveur':
      return (
        <g>
          <path d="M43 64 Q30 62 30 50" {...arm(d)} />
          <path d="M57 64 Q70 62 70 50" {...arm(d)} />
          <circle cx="31" cy="47" r="5.5" fill={c} stroke={d} strokeWidth="1.5" />
          <circle cx="69" cy="47" r="5.5" fill={c} stroke={d} strokeWidth="1.5" />
        </g>
      );
    case 'logicien':
      return (
        <g>
          {/* bloc-notes */}
          <path d="M43 64 Q48 72 58 70" {...arm(d)} />
          <g transform="rotate(12 68 66)">
            <rect x="58" y="54" width="20" height="25" rx="3" fill="#eaffc4" stroke={d} strokeWidth="2.5" />
            <rect x="64" y="51" width="8" height="5" rx="1.5" fill={d} />
            <path d="M62 62 H74 M62 67 H74 M62 72 H70" stroke={d} strokeWidth="2" strokeLinecap="round" />
          </g>
          <path d="M40 70 Q34 62 41 57" {...arm(d)} />
          <circle cx="43" cy="56" r="5.5" fill={c} stroke={d} strokeWidth="1.5" />
        </g>
      );
    case 'avocat':
      return (
        <g>
          {/* doigts joints */}
          <path d="M42 68 Q44 60 50 56" {...arm(d)} />
          <path d="M58 68 Q56 60 50 56" {...arm(d)} />
          <path d="M46 58 L50 50 L54 58 Z" fill={c} stroke={d} strokeWidth="2" strokeLinejoin="round" />
        </g>
      );
  }
}

function Face({ id }: { id: AvatarId }) {
  const line = { stroke: INK, strokeWidth: 3, strokeLinecap: 'round' as const, fill: 'none' };
  switch (id) {
    case 'sceptique':
      return (
        <g>
          <path d="M36 28 L45 30" {...line} />
          <path d="M55 26 Q61 21 66 25" {...line} />
          <path d="M36 35 H45" {...line} strokeWidth={3.5} />
          <path d="M55 35 H64" {...line} strokeWidth={3.5} />
          <path d="M46 46 Q52 44 57 46" {...line} />
        </g>
      );
    case 'provocateur':
      return (
        <g>
          <path d="M34 26 L45 31" {...line} strokeWidth={3.5} />
          <path d="M66 26 L55 31" {...line} strokeWidth={3.5} />
          <circle cx="41" cy="35" r="3" fill={INK} />
          <circle cx="59" cy="35" r="3" fill={INK} />
          <path d="M38 42 Q50 46 62 42 Q58 54 50 54 Q42 54 38 42 Z" fill={INK} />
          <path d="M41 43.5 Q50 46.5 59 43.5 L58 46 Q50 48 42 46 Z" fill="#fff" />
        </g>
      );
    case 'diplomate':
      return (
        <g>
          <path d="M36 34 Q41 38 46 34" {...line} />
          <path d="M54 34 Q59 38 64 34" {...line} />
          <path d="M43 44 Q50 49 57 44" {...line} />
          <circle cx="35" cy="42" r="3.5" fill="#ff8ac2" opacity="0.6" />
          <circle cx="65" cy="42" r="3.5" fill="#ff8ac2" opacity="0.6" />
        </g>
      );
    case 'reveur':
      return (
        <g>
          <path d="M36 25 Q41 22 45 25" {...line} />
          <path d="M55 25 Q59 22 64 25" {...line} />
          <circle cx="41" cy="33" r="5" fill="#fff" />
          <circle cx="59" cy="33" r="5" fill="#fff" />
          <circle cx="42" cy="31" r="2.6" fill={INK} />
          <circle cx="60" cy="31" r="2.6" fill={INK} />
          <ellipse cx="51" cy="46" rx="3" ry="3.6" fill={INK} />
        </g>
      );
    case 'logicien':
      return (
        <g>
          <path d="M34 25 L45 28" {...line} />
          <path d="M66 25 L55 28" {...line} />
          <rect x="33" y="29" width="14" height="11" rx="3" fill="#fff" fillOpacity="0.3" stroke={INK} strokeWidth="3" />
          <rect x="53" y="29" width="14" height="11" rx="3" fill="#fff" fillOpacity="0.3" stroke={INK} strokeWidth="3" />
          <path d="M47 33 H53" stroke={INK} strokeWidth="2.5" />
          <circle cx="40" cy="35" r="2.3" fill={INK} />
          <circle cx="60" cy="35" r="2.3" fill={INK} />
          <path d="M45 47 H55" {...line} />
        </g>
      );
    case 'avocat':
      return (
        <g>
          <path d="M34 27 L46 32" {...line} strokeWidth={3.5} />
          <path d="M66 27 L54 32" {...line} strokeWidth={3.5} />
          <path d="M37 35 Q41 33 45 36" {...line} strokeWidth={3.5} />
          <path d="M55 36 Q59 33 63 35" {...line} strokeWidth={3.5} />
          <path d="M40 43 Q50 50 61 41" {...line} />
        </g>
      );
  }
}
