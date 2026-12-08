import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_CONFIG } from '../config/gameConfig';
import { QUESTIONS } from '../data/questions';
import { createGame, reduce } from '../engine/game';
import { randomSeed } from '../engine/rng';
import type { Action, GameSetup, GameState } from '../engine/types';
import { t } from '../i18n';
import { setSoundEnabled, sfx } from '../audio/sound';
import { initPurchases } from '../purchase/purchase';
import { clearGame, loadGame, loadPrefs, saveGame, savePrefs, type Prefs } from '../storage/persist';
import { Button, Sheet } from './components/common';
import { DebateScreen } from './screens/Debate';
import { DuelScreen } from './screens/Duel';
import { Home } from './screens/Home';
import { RankingScreen } from './screens/Ranking';
import { RevealScreen } from './screens/Reveal';
import { Rules } from './screens/Rules';
import { Settings } from './screens/Settings';
import { Setup } from './screens/Setup';
import { VerdictScreen } from './screens/Verdict';
import { VictoryScreen } from './screens/Victory';

type View = 'home' | 'rules' | 'settings' | 'setup' | 'game';

function setupFrom(game: GameState): GameSetup {
  return {
    players: game.players.map((p) => ({ name: p.name, avatar: p.avatar })),
    firstPlayerIndex: game.firstIndex,
    winScore: game.settings.winScore,
    debateSec: game.settings.debateSec,
    enabledThemes: game.settings.enabledThemes,
    fixedArbiterIndex: game.fixedArbiterId ? game.players.findIndex((p) => p.id === game.fixedArbiterId) : null,
  };
}

export function App() {
  const [game, setGame] = useState<GameState | null>(() => loadGame());
  const [view, setView] = useState<View>('home');
  const [back, setBack] = useState<View>('home');
  const [prefs, setPrefs] = useState<Prefs>(() => loadPrefs());
  const [setupSeed, setSetupSeed] = useState<GameSetup | null>(null);
  const [menu, setMenu] = useState(false);

  const systemReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const reduced = prefs.reducedMotion || !!systemReduced;

  useEffect(() => {
    setSoundEnabled(prefs.sound);
    savePrefs(prefs);
    document.documentElement.classList.toggle('reduce-motion', reduced);
  }, [prefs, reduced]);

  // Achat « Version complète » (appli des stores uniquement) : débloque dès qu'il est constaté.
  useEffect(() => initPurchases(() => setPrefs((p) => (p.fullVersion ? p : { ...p, fullVersion: true }))), []);

  // Sauvegarde après chaque action.
  useEffect(() => {
    if (game) saveGame(game);
  }, [game]);

  const dispatch = useCallback((a: Action) => setGame((g) => (g ? reduce(g, a, QUESTIONS) : g)), []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view, game?.phase]);

  const go = (v: View) => {
    sfx.tap();
    setBack(view);
    setView(v);
  };

  const startGame = (s: GameSetup) => {
    // La version (gratuite ou complète) est celle du moment où la partie commence.
    const g = createGame({ ...s, limited: !prefs.fullVersion }, randomSeed(), Date.now(), DEFAULT_CONFIG);
    setGame(g);
    setView('game');
  };

  const openMenu = () => setMenu(true);

  let content: React.ReactNode = null;
  if (view === 'rules') content = <Rules onBack={() => setView(back === 'rules' ? 'home' : back)} />;
  else if (view === 'settings')
    content = (
      <Settings
        prefs={prefs}
        onChange={setPrefs}
        hasGame={!!game}
        onErase={() => {
          clearGame();
          setGame(null);
        }}
        onBack={() => setView(back === 'setup' ? 'setup' : 'home')}
      />
    );
  else if (view === 'setup') content = <Setup initial={setupSeed} fullVersion={prefs.fullVersion} onStart={startGame} onBack={() => setView('home')} onUnlock={() => go('settings')} />;
  else if (view === 'game' && game) {
    switch (game.phase) {
      case 'ranking':
        content = <RankingScreen game={game} onBegin={() => dispatch({ type: 'BEGIN_ROUND' })} onMenu={openMenu} />;
        break;
      case 'duel':
        content = <DuelScreen key={game.round!.number} game={game} reduced={reduced} dispatch={dispatch} onMenu={openMenu} />;
        break;
      case 'reveal':
        content = <RevealScreen key={game.round!.number} game={game} reduced={reduced} onStart={() => dispatch({ type: 'START_DEBATE', now: Date.now() })} onMenu={openMenu} />;
        break;
      case 'debate':
        content = <DebateScreen key={game.round!.number} game={game} dispatch={dispatch} onMenu={openMenu} />;
        break;
      case 'verdict':
        content = <VerdictScreen
            key={game.round!.number}
            game={game}
            onSubmit={(note, penalties) => dispatch({ type: 'SUBMIT_VERDICT', note, penalties })}
            onFinal={(winnerId) => dispatch({ type: 'SUBMIT_FINAL', winnerId })}
            onMenu={openMenu}
          />;
        break;
      case 'victory':
        content = (
          <VictoryScreen
            game={game}
            reduced={reduced}
            onReplay={() => startGame(setupFrom(game))}
            onNew={() => {
              setSetupSeed(setupFrom(game));
              setView('setup');
            }}
            onHome={() => {
              clearGame();
              setGame(null);
              setView('home');
            }}
          />
        );
        break;
    }
  } else {
    content = (
      <Home
        saved={game}
        fullVersion={prefs.fullVersion}
        onNew={() => {
          setSetupSeed(game ? setupFrom(game) : null);
          go('setup');
        }}
        onResume={() => go('game')}
        onRules={() => go('rules')}
        onSettings={() => go('settings')}
      />
    );
  }

  return (
    <div className={`app ${reduced ? 'reduce-motion' : ''}`}>
      {content}
      {menu && (
        <Sheet title={t.common.menu} onClose={() => setMenu(false)}>
          <div className="stack">
            <Button
              variant="secondary"
              onClick={() => {
                setMenu(false);
                setBack('game');
                setView('rules');
              }}
            >
              {t.home.rules}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setPrefs({ ...prefs, sound: !prefs.sound });
              }}
            >
              {t.settings.sound} : {prefs.sound ? t.common.yes : t.common.no}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setMenu(false);
                setView('home');
              }}
            >
              {t.common.home}
            </Button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
