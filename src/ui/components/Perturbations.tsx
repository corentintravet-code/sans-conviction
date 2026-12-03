import { useState } from 'react';
import type { EffectId } from '../../config/gameConfig';
import { checkEffect, playerById } from '../../engine/game';
import type { Action, GameState } from '../../engine/types';
import { t } from '../../i18n';
import { sfx } from '../../audio/sound';
import { Avatar } from './Avatar';
import { Button, Sheet } from './common';

/** Saisie des perturbations par l'arbitre, entre le tirage du duel et la révélation du sujet. */
export function PerturbationPanel({ game, dispatch }: { game: GameState; dispatch: (a: Action) => void }) {
  const r = game.round!;
  const [open, setOpen] = useState(false);
  const [perturber, setPerturber] = useState<string | null>(null);
  const perturbers = game.players.filter((p) => p.id !== r.activeId && p.id !== r.arbiterId);
  const anyToken = perturbers.some((p) => p.perturbations > 0);

  return (
    <section className="card perturb-panel">
      <h2>⚡ {t.duel.perturbTitle}</h2>
      <p className="hint">{t.duel.perturbHint}</p>
      {r.effects.length > 0 && (
        <ul className="played">
          {r.effects.map((e, i) => {
            const by = playerById(game, e.by);
            return (
              <li key={i} className="on">
                <Avatar id={by.avatar} size={28} />
                <div className="played-main">
                  <strong>{t.effects[e.effect].name}</strong>
                  <small>{by.name}</small>
                </div>
                <button className="mini ghost" onClick={() => dispatch({ type: 'CANCEL_EFFECT', index: i })}>
                  {t.debate.undo}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <Button
        variant="secondary"
        className="perturb-btn"
        disabled={!anyToken}
        onClick={() => {
          setPerturber(null);
          setOpen(true);
        }}
      >
        ⚡ {t.debate.perturbation}
      </Button>

      {open && (
        <Sheet title={perturber ? t.debate.whichEffect : t.debate.whoPlays} onClose={() => setOpen(false)}>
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
                const id = e.id as EffectId;
                const why = checkEffect(game, perturber, id);
                return (
                  <li key={id}>
                    <button
                      className="choice effect"
                      disabled={!!why}
                      onClick={() => {
                        dispatch({ type: 'PLAY_EFFECT', by: perturber, effect: id, now: Date.now() });
                        sfx.perturb();
                        setOpen(false);
                      }}
                    >
                      <span className="choice-main">
                        <strong>{t.effects[id].name}</strong>
                        <small>{why ? t.effectRefusals[why] : t.effects[id].rule}</small>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Sheet>
      )}
    </section>
  );
}
