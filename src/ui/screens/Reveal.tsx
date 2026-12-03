import { useEffect, useState } from 'react';
import { themeColor } from '../../config/gameConfig';
import { QUESTIONS } from '../../data/questions';
import { playerById } from '../../engine/game';
import type { GameState, Position } from '../../engine/types';
import { t } from '../../i18n';
import { sfx } from '../../audio/sound';
import { Avatar } from '../components/Avatar';
import { Button, TopBar } from '../components/common';

export function questionText(id: string): string {
  return QUESTIONS.find((q) => q.id === id)?.texte ?? '—';
}

const opposite = (p: Position): Position => (p === 'POUR' ? 'CONTRE' : 'POUR');

/** Révélation : carte du thème, puis le sujet, puis la roulette POUR / CONTRE. */
export function RevealScreen({ game, reduced, onStart, onMenu }: { game: GameState; reduced: boolean; onStart: () => void; onMenu: () => void }) {
  const r = game.round!;
  const active = playerById(game, r.activeId);
  const opponent = playerById(game, r.opponentId);
  const arbiter = playerById(game, r.arbiterId);
  const color = themeColor(game.config, r.theme);
  const [step, setStep] = useState(reduced ? 3 : 0); // 0 carte, 1 sujet, 2 roulette, 3 résultat
  const [flip, setFlip] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const timers: number[] = [];
    timers.push(window.setTimeout(() => (setStep(1), sfx.reveal()), 500));
    timers.push(window.setTimeout(() => setStep(2), 1500));
    let n = 0;
    const spins = 14;
    const go = () => {
      n++;
      setFlip(n);
      sfx.tick();
      if (n < spins) timers.push(window.setTimeout(go, 60 + n * 12));
      else timers.push(window.setTimeout(() => (setStep(3), sfx.vs()), 150));
    };
    timers.push(window.setTimeout(go, 1700));
    return () => timers.forEach((x) => window.clearTimeout(x));
  }, [reduced]);

  // Pendant la roulette, la position affichée alterne ; elle se pose sur le vrai tirage.
  const shownActive: Position = step < 3 ? (flip % 2 === 0 ? r.activePosition : opposite(r.activePosition)) : r.activePosition;

  return (
    <main className="screen reveal" style={{ ['--accent' as string]: color }}>
      <TopBar title={t.duel.round(r.number)} onMenu={onMenu} />
      <div className="scroll stack">
        <div className={`theme-card ${step >= 1 ? 'open' : ''}`}>
          <div className="theme-name">{t.themes[r.theme]}</div>
          <p className="subject" aria-live="polite">
            {step >= 1 ? questionText(r.questionId) : ''}
          </p>
        </div>
        <div className={`positions ${step >= 2 ? 'show' : ''} ${step === 3 ? 'done' : ''}`} aria-live="polite">
          {step >= 2 && step < 3 && <div className="muted center">{t.reveal.spinning}</div>}
          <div className="position-row">
            <Avatar id={active.avatar} size={44} />
            <strong>{active.name}</strong>
            <span className={`badge ${shownActive.toLowerCase()}`}>{t.positions[shownActive]}</span>
          </div>
          <div className="position-row">
            <Avatar id={opponent.avatar} size={44} />
            <strong>{opponent.name}</strong>
            <span className={`badge ${opposite(shownActive).toLowerCase()}`}>{t.positions[opposite(shownActive)]}</span>
          </div>
        </div>
        {step === 3 && <p className="hint center">{t.reveal.handTo(arbiter.name)}</p>}
      </div>
      <div className="footer-actions">
        <Button onClick={onStart} disabled={step < 3}>
          {t.reveal.startDebate}
        </Button>
      </div>
    </main>
  );
}
