import { useEffect, useRef, useState } from 'react';
import { themeColor, type EffectId } from '../../config/gameConfig';
import { availableHelpers, checkEffect, checkHelp, helpBlocked, playerById } from '../../engine/game';
import { isRunning, remaining } from '../../engine/timer';
import type { Action, GameState, Position } from '../../engine/types';
import { t } from '../../i18n';
import { sfx } from '../../audio/sound';
import { Avatar } from '../components/Avatar';
import { Button, Confirm, Sheet, TopBar, useNow } from '../components/common';
import { questionText } from './Reveal';

const fmt = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const opposite = (p: Position): Position => (p === 'POUR' ? 'CONTRE' : 'POUR');

export function DebateScreen({ game, dispatch, onMenu }: { game: GameState; dispatch: (a: Action) => void; onMenu: () => void }) {
  const r = game.round!;
  const now = useNow(200);
  const active = playerById(game, r.activeId);
  const opponent = playerById(game, r.opponentId);
  const arbiter = playerById(game, r.arbiterId);
  const left = remaining(r.timer, now);
  const running = isRunning(r.timer);
  const timeUp = left <= 0;
  const pct = left / r.timer.durationMs;
  const [sheet, setSheet] = useState<'perturb' | 'help' | 'verdict' | null>(null);
  const [perturber, setPerturber] = useState<string | null>(null);

  // Signal sonore à la fin du chrono (une seule fois).
  const rang = useRef(timeUp);
  useEffect(() => {
    if (timeUp && !rang.current) {
      rang.current = true;
      sfx.timeUp();
      navigator.vibrate?.([200, 100, 200]);
    }
  }, [timeUp]);

  const perturbers = game.players.filter((p) => p.id !== r.activeId && p.id !== r.arbiterId);
  const helpReason = helpBlocked(game);
  const helpers = availableHelpers(game);
  const R = 54;
  const C = 2 * Math.PI * R;

  return (
    <main className="screen debate" style={{ ['--accent' as string]: themeColor(game.config, r.theme) }}>
      <TopBar title={t.duel.round(r.number)} onMenu={onMenu} right={<span className="pill accent">{t.themes[r.theme]}</span>} />
      <div className="scroll stack">
        <p className="subject small-subject">{questionText(r.questionId)}</p>

        <div className="debaters">
          <div className="debater">
            <Avatar id={active.avatar} size={48} />
            <strong>{active.name}</strong>
            <span className={`badge ${r.activePosition.toLowerCase()}`}>{t.positions[r.activePosition]}</span>
          </div>
          <div className={`timer ${timeUp ? 'up' : ''} ${!running && !timeUp ? 'paused' : ''}`} role="timer" aria-live="off">
            <svg viewBox="0 0 120 120" aria-hidden>
              <circle cx="60" cy="60" r={R} className="timer-bg" />
              <circle cx="60" cy="60" r={R} className="timer-fg" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
            </svg>
            <div className="timer-text">
              <span>{fmt(left)}</span>
              <small>{timeUp ? t.debate.timeUp : running ? '' : t.debate.paused}</small>
            </div>
          </div>
          <div className="debater">
            <Avatar id={opponent.avatar} size={48} />
            <strong>{opponent.name}</strong>
            <span className={`badge ${opposite(r.activePosition).toLowerCase()}`}>{t.positions[opposite(r.activePosition)]}</span>
          </div>
        </div>
        <p className="muted small center">
          {r.effects.length === 0 && r.helps.length === 0 ? t.debate.startsFirst(active.name) + ' ' : ''}⚖️ {arbiter.name} — {t.debate.arbiterHint}
        </p>

        {(r.effects.length > 0 || r.helps.length > 0) && (
          <section className="card">
            <h2>{t.debate.activeEffects}</h2>
            <ul className="played">
              {r.effects.map((e, i) => {
                const by = playerById(game, e.by);
                const eLeft = e.timer ? remaining(e.timer, now) : null;
                return (
                  <li key={i} className={e.active ? 'on' : 'off'}>
                    <Avatar id={by.avatar} size={28} />
                    <div className="played-main">
                      <strong>{t.effects[e.effect].name}</strong>
                      <small>
                        {by.name}
                        {!e.active && ` · ${t.debate.ended}`}
                        {e.active && eLeft !== null && ` · ${t.debate.lastWord} ${fmt(eLeft)}`}
                      </small>
                    </div>
                    {e.active && (e.effect === 'tousContre1' || e.timer) && (
                      <button className="mini" onClick={() => dispatch({ type: 'END_EFFECT', index: i, now: Date.now() })}>
                        {t.debate.endEffect}
                      </button>
                    )}
                    <button className="mini ghost" onClick={() => dispatch({ type: 'CANCEL_EFFECT', index: i })}>
                      {t.debate.undo}
                    </button>
                  </li>
                );
              })}
              {r.helps.map((h, i) => (
                <li key={`h${i}`} className="on">
                  <Avatar id={playerById(game, h.helperId).avatar} size={28} />
                  <div className="played-main">
                    <strong>HELP</strong>
                    <small>{t.debate.helpBy(playerById(game, h.helperId).name)}</small>
                  </div>
                  <button className="mini ghost" onClick={() => dispatch({ type: 'CANCEL_HELP', index: i })}>
                    {t.debate.undo}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="footer-actions stack">
        <div className="row gap">
          <Button variant="secondary" className="perturb-btn" onClick={() => (setPerturber(null), setSheet('perturb'))}>
            ⚡ {t.debate.perturbation}
          </Button>
          {game.players.length >= game.config.helpMinPlayers && (
            <Button variant="secondary" disabled={!!helpReason} onClick={() => setSheet('help')}>
              ✋ {t.debate.help} ({active.help})
            </Button>
          )}
        </div>
        {helpReason === 'blockedByEffect' && <p className="muted small center">{t.helpRefusals.blockedByEffect}</p>}
        <div className="row gap">
          {!timeUp && (
            <Button variant="ghost" onClick={() => dispatch({ type: running ? 'PAUSE' : 'RESUME', now: Date.now() })}>
              {running ? `⏸ ${t.debate.pause}` : `▶ ${t.debate.resume}`}
            </Button>
          )}
          <Button variant={timeUp ? 'primary' : 'secondary'} onClick={() => (timeUp ? dispatch({ type: 'END_DEBATE', now: Date.now() }) : setSheet('verdict'))}>
            {t.debate.toVerdict}
          </Button>
        </div>
      </div>

      {sheet === 'perturb' && (
        <Sheet title={perturber ? t.debate.whichEffect : t.debate.whoPlays} onClose={() => setSheet(null)}>
          {!perturber ? (
            <ul className="choice-list">
              {perturbers.map((p) => (
                <li key={p.id}>
                  <button className="choice" disabled={p.perturbations <= 0} onClick={() => setPerturber(p.id)}>
                    <Avatar id={p.avatar} size={40} />
                    <span className="choice-main">
                      <strong>{p.name}</strong>
                      <small>{p.perturbations > 0 ? t.debate.tokensLeft(p.perturbations) : t.effectRefusals.noToken}</small>
                    </span>
                    <span className="tok tok-p">⚡{p.perturbations}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="choice-list">
              {game.config.effects.map((e) => {
                const why = checkEffect(game, perturber, e.id as EffectId);
                return (
                  <li key={e.id}>
                    <button
                      className="choice effect"
                      disabled={!!why}
                      onClick={() => {
                        dispatch({ type: 'PLAY_EFFECT', by: perturber, effect: e.id as EffectId, now: Date.now() });
                        sfx.perturb();
                        setSheet(null);
                      }}
                    >
                      <span className="choice-main">
                        <strong>{t.effects[e.id as EffectId].name}</strong>
                        <small>{why ? t.effectRefusals[why] : t.effects[e.id as EffectId].rule}</small>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Sheet>
      )}

      {sheet === 'help' && (
        <Sheet title={t.debate.helpTitle(active.name)} onClose={() => setSheet(null)}>
          <p className="muted small">{t.debate.whoHelps}</p>
          <ul className="choice-list">
            {helpers.map((p) => {
              const why = checkHelp(game, p.id);
              return (
                <li key={p.id}>
                  <button
                    className="choice"
                    disabled={!!why}
                    onClick={() => {
                      dispatch({ type: 'USE_HELP', helperId: p.id });
                      sfx.reveal();
                      setSheet(null);
                    }}
                  >
                    <Avatar id={p.avatar} size={40} />
                    <span className="choice-main">
                      <strong>{p.name}</strong>
                      {why && <small>{t.helpRefusals[why]}</small>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Sheet>
      )}

      {sheet === 'verdict' && (
        <Confirm
          message={t.debate.confirmVerdict}
          onNo={() => setSheet(null)}
          onYes={() => {
            setSheet(null);
            dispatch({ type: 'END_DEBATE', now: Date.now() });
          }}
        />
      )}
    </main>
  );
}
