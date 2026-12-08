import { useEffect, useMemo, useState } from 'react';
import { activePlayer, competitors, finalLapThreshold, playerById, ranking, type RankedPlayer } from '../../engine/game';
import type { GameState, Player } from '../../engine/types';
import { t } from '../../i18n';
import { sfx } from '../../audio/sound';
import { Avatar } from '../components/Avatar';
import { Button, Tokens, TopBar } from '../components/common';
import { FREE_COUNT, totalLabel } from '../freeVersion';

const ROW_H = 76;

/** Classement animé : les lignes glissent vers leur nouvelle place après chaque verdict. */
export function RankingBoard({
  players,
  before,
  winScore,
  highlightId,
  standings,
}: {
  players: Player[];
  before?: Player[];
  winScore: number;
  highlightId?: string;
  /** Ordre imposé (ex. classement final après une manche ultime). */
  standings?: RankedPlayer[];
}) {
  const [settled, setSettled] = useState(!before);
  useEffect(() => {
    if (!before) return;
    const id = window.setTimeout(() => {
      setSettled(true);
      sfx.points();
    }, 700);
    return () => window.clearTimeout(id);
  }, [before]);
  const shown = settled || !before ? players : before;
  const ranked = standings ?? ranking(shown);
  const pos = new Map(ranked.map((r, i) => [r.player.id, i]));
  return (
    <ol className="board" style={{ height: players.length * ROW_H }} aria-label={t.ranking.title}>
      {players.map((p) => {
        const sp = shown.find((x) => x.id === p.id)!;
        const r = ranked.find((x) => x.player.id === p.id)!;
        const pct = Math.min(100, (sp.score / winScore) * 100);
        return (
          <li key={p.id} className={`board-row ${p.id === highlightId ? 'hl' : ''}`} style={{ transform: `translateY(${pos.get(p.id)! * ROW_H}px)` }}>
            <span className="board-rank">{t.common.rank(r.rank)}</span>
            <Avatar id={p.avatar} size={46} />
            <div className="board-main">
              <div className="board-line">
                <strong>{p.name}</strong>
                <Tokens player={p} />
              </div>
              <div className="gauge" aria-hidden>
                <div className="gauge-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <span className="board-score">{sp.score}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function RankingScreen({ game, onBegin, onMenu }: { game: GameState; onBegin: () => void; onMenu: () => void }) {
  const last = game.lastResult;
  const before = useMemo(() => (last ? competitors(game).map((p) => (p.id === last.activeId ? { ...p, score: p.score - last.gain } : p)) : undefined), [game.id, last?.number]); // eslint-disable-line
  const goal = game.settings.winScore;
  const u = game.ultimate;
  const initial = game.history.length === 0;
  const next = u ? null : activePlayer(game);
  const reacher = game.finalLap ? ranking(competitors(game)).find((r) => r.player.score >= goal)?.player : undefined;
  const names = (ids: string[]) => ids.map((id) => playerById(game, id).name).join(' et ');
  const lastDuel = u?.duels[u.duels.length - 1];
  return (
    <main className="screen">
      <TopBar title={initial ? t.ranking.initialTitle : t.ranking.title} onMenu={onMenu} right={<span className="pill">{t.ranking.goal(goal)}</span>} />
      <div className="scroll stack">
        {last && <p className={`gain-banner ${last.gain > 0 ? 'pos' : last.gain < 0 ? 'neg' : ''}`}>{t.ranking.gained(playerById(game, last.activeId).name, last.gain)}</p>}
        {u && !lastDuel && <p className="final-banner">🏆 {t.ranking.ultimateIntro(names(u.contenders), t.themes[u.theme])}</p>}
        {u && lastDuel && <p className="final-banner">🏆 {t.ranking.ultimateNext(playerById(game, lastDuel.winnerId).name, playerById(game, u.contenders[1]).name)}</p>}
        {game.settings.limited && game.history.length >= FREE_COUNT && !u && <p className="free-banner">{t.free.exhausted(FREE_COUNT, totalLabel())}</p>}
        {!u && reacher && <p className="final-banner">🔔 {t.ranking.finalLap(reacher.name, goal, finalLapThreshold(game))}</p>}
        {game.fixedArbiterId && <p className="muted small center">⚖️ {t.ranking.fixedArbiter(playerById(game, game.fixedArbiterId).name)}</p>}
        <RankingBoard key={last?.number ?? 0} players={competitors(game)} before={before} winScore={goal} highlightId={last?.activeId} />
      </div>
      <div className="footer-actions">
        {next && (
          <div className="next-up">
            <Avatar id={next.avatar} size={40} />
            <span>{t.ranking.nextTurn(next.name)}</span>
          </div>
        )}
        <Button onClick={onBegin}>{u ? t.ranking.startUltimate : t.ranking.startRound}</Button>
      </div>
    </main>
  );
}
