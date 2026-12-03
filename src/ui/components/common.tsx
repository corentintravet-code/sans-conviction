import { useEffect, useState, type ReactNode } from 'react';
import { t } from '../../i18n';
import type { Player } from '../../engine/types';
import { Avatar } from './Avatar';

export function useNow(intervalMs = 250, active = true): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    const onVis = () => setNow(Date.now());
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [intervalMs, active]);
  return now;
}

/** Bouton protégé contre le double appui (une seule action par 600 ms). */
export function Button({
  children,
  onClick,
  variant = 'primary',
  disabled,
  className = '',
  type = 'button',
  ...rest
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
  'aria-label'?: string;
  'aria-pressed'?: boolean;
}) {
  const [lock, setLock] = useState(false);
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${className}`}
      disabled={disabled || lock}
      onClick={() => {
        if (!onClick) return;
        setLock(true);
        window.setTimeout(() => setLock(false), 600);
        onClick();
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label={t.common.close}>
            ✕
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}

export function Confirm({ message, onYes, onNo, yes = t.common.confirm }: { message: string; onYes: () => void; onNo: () => void; yes?: string }) {
  return (
    <Sheet title={message} onClose={onNo}>
      <div className="row gap">
        <Button variant="secondary" onClick={onNo}>
          {t.common.cancel}
        </Button>
        <Button onClick={onYes}>{yes}</Button>
      </div>
    </Sheet>
  );
}

export function PlayerTag({ player, label, size = 44 }: { player: Player; label?: string; size?: number }) {
  return (
    <div className="player-tag">
      <Avatar id={player.avatar} size={size} />
      <div>
        {label && <div className="tag-label">{label}</div>}
        <div className="tag-name">{player.name}</div>
      </div>
    </div>
  );
}

export function Tokens({ player }: { player: Player }) {
  return (
    <span className="tokens" aria-label={`${player.perturbations} perturbation(s), ${player.help} HELP`}>
      <span className="tok tok-p" title={t.debate.perturbation}>
        ⚡{player.perturbations}
      </span>
      <span className="tok tok-h" title={t.debate.help}>
        ✋{player.help}
      </span>
    </span>
  );
}

export function TopBar({ title, onMenu, right }: { title?: string; onMenu?: () => void; right?: ReactNode }) {
  return (
    <header className="topbar">
      {onMenu ? (
        <button className="icon-btn" onClick={onMenu} aria-label={t.common.menu}>
          ☰
        </button>
      ) : (
        <span />
      )}
      <div className="topbar-title">{title}</div>
      <div>{right}</div>
    </header>
  );
}
