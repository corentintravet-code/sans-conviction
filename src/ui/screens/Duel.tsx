import { useEffect, useState } from 'react';
import { playerById, rankOf } from '../../engine/game';
import type { GameState } from '../../engine/types';
import { t } from '../../i18n';
import { sfx } from '../../audio/sound';
import { Avatar } from '../components/Avatar';
import { Button, TopBar } from '../components/common';

/** Tirage du duel : le contradicteur « roule » parmi les autres joueurs, puis l'arbitre apparaît. */
export function DuelScreen({ game, reduced, onNext, onMenu }: { game: GameState; reduced: boolean; onNext: () => void; onMenu: () => void }) {
  const r = game.round!;
  const active = playerById(game, r.activeId);
  const opponent = playerById(game, r.opponentId);
  const arbiter = playerById(game, r.arbiterId);
  const others = game.players.filter((p) => p.id !== active.id);
  const [step, setStep] = useState(reduced ? 2 : 0); // 0 tirage, 1 VS, 2 arbitre
  const [spin, setSpin] = useState(0);

  useEffect(() => {
    if (reduced) return;
    let i = 0;
    const id = window.setInterval(() => {
      i++;
      setSpin(i);
      sfx.tick();
      if (i >= 12) {
        window.clearInterval(id);
        setStep(1);
        sfx.vs();
        window.setTimeout(() => setStep(2), 900);
      }
    }, 90 + 0);
    return () => window.clearInterval(id);
  }, [reduced]);

  const shownOpp = step === 0 ? others[spin % others.length] : opponent;
  return (
    <main className="screen duel">
      <TopBar title={t.duel.round(r.number)} onMenu={onMenu} />
      <div className="scroll">
        <div className="vs-stage">
          <div className="fighter left">
            <div className="role">{t.duel.active}</div>
            <Avatar id={active.avatar} size={110} />
            <strong>{active.name}</strong>
            <small>
              {t.common.points(active.score)} · {t.common.rank(rankOf(game.players, active.id))}
            </small>
          </div>
          <div className={`vs ${step >= 1 ? 'bang' : ''}`}>{t.duel.vs}</div>
          <div className={`fighter right ${step === 0 ? 'spinning' : 'landed'}`}>
            <div className="role">{t.duel.opponent}</div>
            <Avatar id={shownOpp.avatar} size={110} />
            <strong>{step === 0 ? '…' : opponent.name}</strong>
            <small>{step === 0 ? t.duel.drawing : t.common.points(opponent.score)}</small>
          </div>
        </div>
        <div className={`arbiter-card ${step >= 2 ? 'show' : ''}`}>
          <span className="whistle" aria-hidden>
            ⚖️
          </span>
          <Avatar id={arbiter.avatar} size={52} />
          <div>
            <div className="tag-label">{t.duel.arbiter}</div>
            <div className="tag-name">{arbiter.name}</div>
          </div>
        </div>
      </div>
      <div className="footer-actions">
        <Button onClick={onNext} disabled={step < 2}>
          {t.duel.reveal}
        </Button>
      </div>
    </main>
  );
}
