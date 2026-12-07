import { useState } from 'react';
import { computeGain, penaltyLimits, playerById } from '../../engine/game';
import type { GameState } from '../../engine/types';
import { t } from '../../i18n';
import { Avatar } from '../components/Avatar';
import { Button, TopBar } from '../components/common';

export function VerdictScreen({
  game,
  onSubmit,
  onFinal,
  onMenu,
}: {
  game: GameState;
  onSubmit: (note: number, penalties: Record<string, number>) => void;
  onFinal: (winnerId: string) => void;
  onMenu: () => void;
}) {
  const r = game.round!;
  if (r.kind === 'ultimate') return <UltimateVerdict game={game} onFinal={onFinal} onMenu={onMenu} />;
  return <NormalVerdict game={game} onSubmit={onSubmit} onMenu={onMenu} />;
}

function UltimateVerdict({ game, onFinal, onMenu }: { game: GameState; onFinal: (winnerId: string) => void; onMenu: () => void }) {
  const r = game.round!;
  const arbiter = playerById(game, r.arbiterId);
  const [pick, setPick] = useState<string | null>(null);
  const finalists = [playerById(game, r.activeId), playerById(game, r.opponentId)];
  return (
    <main className="screen">
      <TopBar title={`🏆 ${t.duel.ultimateTitle}`} onMenu={onMenu} />
      <div className="scroll stack">
        <h2 className="center">{t.verdict.ultimateQuestion}</h2>
        <p className="muted small center">{t.verdict.ultimateHint(arbiter.name)}</p>
        <p className="impartial">⚖️ {t.impartial}</p>
        <div className="final-pick" role="radiogroup" aria-label={t.verdict.ultimateQuestion}>
          {finalists.map((p) => (
            <button key={p.id} role="radio" aria-checked={pick === p.id} className={`note-card ${pick === p.id ? 'on' : ''}`} onClick={() => setPick(p.id)}>
              <Avatar id={p.avatar} size={72} />
              <strong>{p.name}</strong>
              <span className="note-crit">{t.positions[p.id === r.activeId ? r.activePosition : r.activePosition === 'POUR' ? 'CONTRE' : 'POUR']}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="footer-actions">
        <Button disabled={!pick} onClick={() => pick && onFinal(pick)}>
          {pick ? t.verdict.ultimateConfirm(playerById(game, pick).name) : t.verdict.ultimateQuestion}
        </Button>
      </div>
    </main>
  );
}

function NormalVerdict({ game, onSubmit, onMenu }: { game: GameState; onSubmit: (note: number, penalties: Record<string, number>) => void; onMenu: () => void }) {
  const r = game.round!;
  const active = playerById(game, r.activeId);
  const arbiter = playerById(game, r.arbiterId);
  const limits = penaltyLimits(game);
  const [note, setNote] = useState<number | null>(null);
  const [pen, setPen] = useState<Record<string, number>>({});
  const penaltyTotal = game.config.penalties.reduce((s, p) => s + (pen[p.id] ?? 0) * p.value, 0);
  const before = active.score;
  const gain = note === null ? null : Math.max(game.config.minScore, before + computeGain(game.config, note, penaltyTotal)) - before;
  const floored = note !== null && before + computeGain(game.config, note, penaltyTotal) < game.config.minScore;
  const available = game.config.penalties.filter((p) => (limits[p.id] ?? 0) > 0);
  const penaltyLabel = (id: string) => (id === 'preuve' ? t.verdict.penaltyProof : id);

  return (
    <main className="screen">
      <TopBar title={t.verdict.title} onMenu={onMenu} />
      <div className="scroll stack">
        <div className="verdict-head">
          <Avatar id={active.avatar} size={64} />
          <div>
            <h2>{t.verdict.question(active.name)}</h2>
            <p className="muted small">{t.verdict.arbiterSays(arbiter.name)}</p>
          </div>
        </div>
        <p className="impartial">⚖️ {t.impartial}</p>
        <div className="notes" role="radiogroup" aria-label={t.verdict.question(active.name)}>
          {game.config.verdictNotes.map((n, i) => (
            <button key={n} role="radio" aria-checked={note === n} className={`note-card ${note === n ? 'on' : ''}`} onClick={() => setNote(n)}>
              <span className="note-value">{t.verdictNotes[i]?.label ?? n}</span>
              <span className="note-text">
                <strong>{t.verdictNotes[i]?.title}</strong>
                <span className="note-crit">{t.verdictNotes[i]?.criterion}</span>
              </span>
            </button>
          ))}
        </div>
        <section className="card">
          <h2>{t.verdict.penalties}</h2>
          {available.length === 0 && <p className="muted small">{t.verdict.noPenaltyAvailable}</p>}
          {available.map((p) => (
            <div key={p.id} className="penalty-row">
              <span className="penalty-chip">−{p.value}</span>
              <span>{penaltyLabel(p.id)}</span>
              <div className="stepper">
                <button className="icon-btn" disabled={(pen[p.id] ?? 0) <= 0} onClick={() => setPen({ ...pen, [p.id]: (pen[p.id] ?? 0) - 1 })} aria-label="−">
                  −
                </button>
                <span>{pen[p.id] ?? 0}</span>
                <button className="icon-btn" disabled={(pen[p.id] ?? 0) >= limits[p.id]} onClick={() => setPen({ ...pen, [p.id]: (pen[p.id] ?? 0) + 1 })} aria-label="+">
                  +
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
      <div className="footer-actions">
        <div className="net">
          {t.verdict.net} : <strong>{gain === null ? '—' : gain > 0 ? `+${gain}` : `${gain}`}</strong>
          {gain !== null && <span className="muted small"> ({active.score} → {active.score + gain} pts)</span>}
          {floored && <div className="muted small">{t.verdict.floor(game.config.minScore)}</div>}
        </div>
        <Button disabled={note === null} onClick={() => note !== null && onSubmit(note, pen)}>
          {t.verdict.confirm}
        </Button>
      </div>
    </main>
  );
}
