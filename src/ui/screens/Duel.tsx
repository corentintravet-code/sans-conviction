import { useEffect, useState } from 'react';
import { competitors, playerById, rankOf } from '../../engine/game';
import type { Action, GameState } from '../../engine/types';
import { PerturbationPanel } from '../components/Perturbations';
import { t } from '../../i18n';
import { sfx } from '../../audio/sound';
import { Avatar } from '../components/Avatar';
import { Button, TopBar } from '../components/common';

/** Tirage du duel : le contradicteur « roule » parmi les autres joueurs, puis l'arbitre apparaît. */
export function DuelScreen({ game, reduced, dispatch, onMenu }: { game: GameState; reduced: boolean; dispatch: (a: Action) => void; onMenu: () => void }) {
  const r = game.round!;
  const ultimate = r.kind === 'ultimate';
  const active = playerById(game, r.activeId);
  const opponent = playerById(game, r.opponentId);
  const arbiter = playerById(game, r.arbiterId);
  const others = competitors(game).filter((p) => p.id !== active.id);
  // En manche ultime, les finalistes sont connus : pas de tirage du contradicteur.
  const [step, setStep] = useState(reduced || ultimate ? 2 : 0); // 0 tirage, 1 VS, 2 arbitre
  const [spin, setSpin] = useState(0);

  useEffect(() => {
    if (reduced || ultimate) return;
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
  }, [reduced, ultimate]);

  const shownOpp = step === 0 ? others[spin % others.length] : opponent;
  return (
    <main className="screen duel">
      <TopBar title={ultimate ? `🏆 ${t.duel.ultimateTitle}` : t.duel.round(r.number)} onMenu={onMenu} />
      <div className="scroll">
        <div className="vs-stage">
          <div className="fighter left">
            <div className="role">{ultimate ? t.duel.finalist : t.duel.active}</div>
            <Avatar id={active.avatar} size={110} />
            <strong>{active.name}</strong>
            <small>
              {t.common.points(active.score)} · {t.common.rank(rankOf(competitors(game), active.id))}
            </small>
          </div>
          <div className={`vs ${step >= 1 ? 'bang' : ''}`}>{t.duel.vs}</div>
          <div className={`fighter right ${step === 0 ? 'spinning' : 'landed'}`}>
            <div className="role">{ultimate ? t.duel.finalist : t.duel.opponent}</div>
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
        {!ultimate && step >= 2 && <PerturbationPanel game={game} dispatch={dispatch} />}
      </div>
      <div className="footer-actions">
        <Button onClick={() => dispatch({ type: 'REVEAL' })} disabled={step < 2}>
          {t.duel.reveal}
        </Button>
      </div>
    </main>
  );
}
