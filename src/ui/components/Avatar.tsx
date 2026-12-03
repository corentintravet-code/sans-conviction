import { AVATAR_COLORS, type AvatarId } from '../../config/gameConfig';
import { t } from '../../i18n';

/**
 * Les six « petits contradicteurs », dessinés en SVG (provisoires, en attendant
 * les illustrations définitives). Aucun pouvoir spécifique.
 */
export function Avatar({ id, size = 56, title = true }: { id: AvatarId; size?: number; title?: boolean }) {
  const c = AVATAR_COLORS[id];
  const g = `g-${id}`;
  return (
    <svg className={`avatar avatar-${id}`} width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={title ? t.avatars[id].name : undefined} aria-hidden={title ? undefined : true}>
      <defs>
        <radialGradient id={g} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="35%" stopColor={c} />
          <stop offset="100%" stopColor={c} stopOpacity="0.85" />
        </radialGradient>
      </defs>
      {id === 'avocat' && <path d="M22 58 Q12 86 26 94 L74 94 Q88 86 78 58 Z" fill="#c2410c" />}
      {id === 'reveur' && (
        <g fill="#fff" opacity="0.9">
          <circle cx="84" cy="10" r="9" />
          <circle cx="76" cy="9" r="6" />
          <circle cx="91" cy="15" r="5" />
          <circle cx="74" cy="22" r="2.5" />
        </g>
      )}
      <ellipse cx="50" cy="92" rx="30" ry="6" fill={c} opacity="0.35" />
      <rect x="31" y="64" width="38" height="26" rx="13" fill={`url(#${g})`} />
      <circle cx="50" cy="44" r="30" fill={`url(#${g})`} />
      <Face id={id} />
    </svg>
  );
}

function Face({ id }: { id: AvatarId }) {
  const ink = '#1b1030';
  switch (id) {
    case 'logicien':
      return (
        <g>
          <rect x="27" y="35" width="19" height="14" rx="5" fill="#fff" fillOpacity="0.35" stroke={ink} strokeWidth="3.5" />
          <rect x="54" y="35" width="19" height="14" rx="5" fill="#fff" fillOpacity="0.35" stroke={ink} strokeWidth="3.5" />
          <path d="M46 41 H54" stroke={ink} strokeWidth="3" />
          <circle cx="37" cy="42" r="3" fill={ink} />
          <circle cx="63" cy="42" r="3" fill={ink} />
          <path d="M41 58 Q50 63 59 57" stroke={ink} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'diplomate':
      return (
        <g stroke={ink} strokeWidth="3.5" fill="none" strokeLinecap="round">
          <path d="M32 42 Q38 36 44 42" />
          <path d="M56 42 Q62 36 68 42" />
          <path d="M36 54 Q50 68 64 54" fill="#fff" fillOpacity="0.9" />
          <circle cx="30" cy="52" r="4" fill="#ff8a65" stroke="none" opacity="0.6" />
          <circle cx="70" cy="52" r="4" fill="#ff8a65" stroke="none" opacity="0.6" />
        </g>
      );
    case 'provocateur':
      return (
        <g stroke={ink} strokeWidth="3.5" strokeLinecap="round">
          <path d="M30 33 L44 38" />
          <path d="M70 33 L56 38" />
          <circle cx="38" cy="44" r="3.5" fill={ink} />
          <circle cx="62" cy="44" r="3.5" fill={ink} />
          <path d="M38 56 Q52 66 64 53" fill="#fff" />
        </g>
      );
    case 'sceptique':
      return (
        <g strokeLinecap="round">
          <path d="M30 34 Q37 30 43 34" stroke={ink} strokeWidth="3.5" fill="none" />
          <circle cx="37" cy="43" r="3.5" fill={ink} />
          <path d="M42 58 H58" stroke={ink} strokeWidth="3.5" />
          <circle cx="63" cy="42" r="11" fill="#fff" fillOpacity="0.3" stroke={ink} strokeWidth="4" />
          <circle cx="63" cy="42" r="5" fill={ink} />
          <path d="M71 50 L82 64" stroke={ink} strokeWidth="6" />
        </g>
      );
    case 'reveur':
      return (
        <g stroke={ink} strokeWidth="3.5" fill="none" strokeLinecap="round">
          <path d="M32 40 Q38 45 44 40" />
          <path d="M56 40 Q62 45 68 40" />
          <path d="M40 54 Q50 62 60 54" />
          <circle cx="31" cy="50" r="4" fill="#fff" stroke="none" opacity="0.35" />
          <circle cx="69" cy="50" r="4" fill="#fff" stroke="none" opacity="0.35" />
        </g>
      );
    case 'avocat':
      return (
        <g stroke={ink} strokeWidth="3.5" strokeLinecap="round">
          <path d="M30 32 L45 39" />
          <path d="M70 32 L55 39" />
          <circle cx="39" cy="45" r="3.5" fill={ink} />
          <circle cx="61" cy="45" r="3.5" fill={ink} />
          <path d="M40 58 Q48 55 60 59" fill="none" />
        </g>
      );
  }
}
