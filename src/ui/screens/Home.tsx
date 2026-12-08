import { useState } from 'react';
import { AVATAR_COLORS } from '../../config/gameConfig';
import { DEFAULT_CONFIG } from '../../config/gameConfig';
import { competitors, ranking } from '../../engine/game';
import type { GameState } from '../../engine/types';
import { t } from '../../i18n';
import { Avatar } from '../components/Avatar';
import { Button, Confirm } from '../components/common';
import { FREE_COUNT, totalLabel } from '../freeVersion';

export function Home({
  saved,
  fullVersion,
  onNew,
  onResume,
  onRules,
  onSettings,
}: {
  saved: GameState | null;
  fullVersion: boolean;
  onNew: () => void;
  onResume: () => void;
  onRules: () => void;
  onSettings: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const inProgress = saved && saved.phase !== 'victory' ? saved : null;
  const leader = inProgress ? ranking(competitors(inProgress))[0].player : null;
  return (
    <main className="screen home">
      <div className="home-avatars" aria-hidden>
        {DEFAULT_CONFIG.avatars.map((a, i) => (
          <div key={a} className="home-avatar" style={{ animationDelay: `${i * 0.12}s`, ['--glow' as string]: AVATAR_COLORS[a] }}>
            <Avatar id={a} size={52} title={false} />
          </div>
        ))}
      </div>
      <h1 className="logo">
        <span>100</span>
        <span>Convictions</span>
      </h1>
      <p className="tagline">{t.tagline}</p>
      {!fullVersion && (
        <button className="free-pill" onClick={onSettings}>
          <strong className="free-pitch">{t.free.pitch(totalLabel())}</strong>
          <span>{t.free.home(FREE_COUNT, totalLabel())}</span> <u>{t.free.cta}</u>
        </button>
      )}
      <div className="stack home-actions">
        {inProgress && (
          <Button onClick={onResume}>
            {t.home.resume}
            <small>{t.home.resumeInfo(inProgress.history.length + (inProgress.round ? 1 : 0) || 1, `${leader!.name} (${leader!.score})`)}</small>
          </Button>
        )}
        <Button variant={inProgress ? 'secondary' : 'primary'} onClick={() => (inProgress ? setConfirm(true) : onNew())}>
          {t.home.newGame}
        </Button>
        <Button variant="secondary" onClick={onRules}>
          {t.home.rules}
        </Button>
        <Button variant="ghost" onClick={onSettings}>
          {t.home.settings}
        </Button>
      </div>
      {confirm && (
        <Confirm
          message={t.home.confirmErase}
          onNo={() => setConfirm(false)}
          onYes={() => {
            setConfirm(false);
            onNew();
          }}
        />
      )}
    </main>
  );
}
