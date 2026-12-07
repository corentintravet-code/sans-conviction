import { useEffect } from 'react';
import { competitors, finalStandings, playerById } from '../../engine/game';
import type { GameState } from '../../engine/types';
import { t } from '../../i18n';
import { sfx } from '../../audio/sound';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/common';
import { RankingBoard } from './Ranking';

export function VictoryScreen({ game, reduced, onReplay, onNew, onHome }: { game: GameState; reduced: boolean; onReplay: () => void; onNew: () => void; onHome: () => void }) {
  const winner = playerById(game, game.winnerId!);
  const ranked = finalStandings(game);
  const podium = ranked.slice(0, 3);
  useEffect(() => {
    sfx.victory();
  }, []);
  const order = [1, 0, 2].filter((i) => podium[i]); // 2e, 1er, 3e
  return (
    <main className="screen victory">
      {!reduced && <Confetti />}
      <div className="scroll stack">
        <h1 className="victory-title">{t.victory.title}</h1>
        <div className="winner">
          <Avatar id={winner.avatar} size={120} />
          <h2>{t.victory.winner(winner.name)}</h2>
          <p className="muted">
            {t.common.points(winner.score)} · {t.victory.rounds(game.history.length)}
          </p>
          {game.ultimate && <span className="pill trophy">🏆 {t.victory.byUltimate}</span>}
        </div>
        <div className="podium">
          {order.map((i) => {
            const r = podium[i];
            return (
              <div key={r.player.id} className={`step step-${i + 1}`}>
                <Avatar id={r.player.avatar} size={48} />
                <strong>{r.player.name}</strong>
                <div className="step-block">
                  <span>{t.common.rank(r.rank)}</span>
                  <small>{r.player.score}</small>
                </div>
              </div>
            );
          })}
        </div>
        <h2>{t.victory.finalRanking}</h2>
        <RankingBoard players={competitors(game)} standings={ranked} winScore={game.settings.winScore} highlightId={winner.id} />
      </div>
      <div className="footer-actions stack">
        <Button onClick={onReplay}>{t.victory.replay}</Button>
        <div className="row gap">
          <Button variant="secondary" onClick={onNew}>
            {t.victory.newGame}
          </Button>
          <Button variant="ghost" onClick={onHome}>
            {t.victory.home}
          </Button>
        </div>
      </div>
    </main>
  );
}

function Confetti() {
  const colors = ['#2bb8ff', '#ffd21f', '#ff2f9a', '#9b4dff', '#59e02b', '#ff7a1a'];
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: 40 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            background: colors[i % colors.length],
            animationDelay: `${(i % 10) * 0.15}s`,
            animationDuration: `${2.4 + (i % 5) * 0.4}s`,
          }}
        />
      ))}
    </div>
  );
}
