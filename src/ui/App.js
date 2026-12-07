import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_CONFIG } from '../config/gameConfig';
import { QUESTIONS } from '../data/questions';
import { createGame, reduce } from '../engine/game';
import { randomSeed } from '../engine/rng';
import { t } from '../i18n';
import { setSoundEnabled, sfx } from '../audio/sound';
import { clearGame, loadGame, loadPrefs, saveGame, savePrefs } from '../storage/persist';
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
function setupFrom(game) {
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
    const [game, setGame] = useState(() => loadGame());
    const [view, setView] = useState('home');
    const [back, setBack] = useState('home');
    const [prefs, setPrefs] = useState(() => loadPrefs());
    const [setupSeed, setSetupSeed] = useState(null);
    const [menu, setMenu] = useState(false);
    const systemReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const reduced = prefs.reducedMotion || !!systemReduced;
    useEffect(() => {
        setSoundEnabled(prefs.sound);
        savePrefs(prefs);
        document.documentElement.classList.toggle('reduce-motion', reduced);
    }, [prefs, reduced]);
    // Sauvegarde après chaque action.
    useEffect(() => {
        if (game)
            saveGame(game);
    }, [game]);
    const dispatch = useCallback((a) => setGame((g) => (g ? reduce(g, a, QUESTIONS) : g)), []);
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [view, game?.phase]);
    const go = (v) => {
        sfx.tap();
        setBack(view);
        setView(v);
    };
    const startGame = (s) => {
        const g = createGame(s, randomSeed(), Date.now(), DEFAULT_CONFIG);
        setGame(g);
        setView('game');
    };
    const openMenu = () => setMenu(true);
    let content = null;
    if (view === 'rules')
        content = _jsx(Rules, { onBack: () => setView(back === 'rules' ? 'home' : back) });
    else if (view === 'settings')
        content = (_jsx(Settings, { prefs: prefs, onChange: setPrefs, hasGame: !!game, onErase: () => {
                clearGame();
                setGame(null);
            }, onBack: () => setView('home') }));
    else if (view === 'setup')
        content = _jsx(Setup, { initial: setupSeed, fullVersion: prefs.fullVersion, onStart: startGame, onBack: () => setView('home') });
    else if (view === 'game' && game) {
        switch (game.phase) {
            case 'ranking':
                content = _jsx(RankingScreen, { game: game, onBegin: () => dispatch({ type: 'BEGIN_ROUND' }), onMenu: openMenu });
                break;
            case 'duel':
                content = _jsx(DuelScreen, { game: game, reduced: reduced, dispatch: dispatch, onMenu: openMenu }, game.round.number);
                break;
            case 'reveal':
                content = _jsx(RevealScreen, { game: game, reduced: reduced, onStart: () => dispatch({ type: 'START_DEBATE', now: Date.now() }), onMenu: openMenu }, game.round.number);
                break;
            case 'debate':
                content = _jsx(DebateScreen, { game: game, dispatch: dispatch, onMenu: openMenu }, game.round.number);
                break;
            case 'verdict':
                content = _jsx(VerdictScreen, { game: game, onSubmit: (note, penalties) => dispatch({ type: 'SUBMIT_VERDICT', note, penalties }), onFinal: (winnerId) => dispatch({ type: 'SUBMIT_FINAL', winnerId }), onMenu: openMenu }, game.round.number);
                break;
            case 'victory':
                content = (_jsx(VictoryScreen, { game: game, reduced: reduced, onReplay: () => startGame(setupFrom(game)), onNew: () => {
                        setSetupSeed(setupFrom(game));
                        setView('setup');
                    }, onHome: () => {
                        clearGame();
                        setGame(null);
                        setView('home');
                    } }));
                break;
        }
    }
    else {
        content = (_jsx(Home, { saved: game, onNew: () => {
                setSetupSeed(game ? setupFrom(game) : null);
                go('setup');
            }, onResume: () => go('game'), onRules: () => go('rules'), onSettings: () => go('settings') }));
    }
    return (_jsxs("div", { className: `app ${reduced ? 'reduce-motion' : ''}`, children: [content, menu && (_jsx(Sheet, { title: t.common.menu, onClose: () => setMenu(false), children: _jsxs("div", { className: "stack", children: [_jsx(Button, { variant: "secondary", onClick: () => {
                                setMenu(false);
                                setBack('game');
                                setView('rules');
                            }, children: t.home.rules }), _jsxs(Button, { variant: "secondary", onClick: () => {
                                setPrefs({ ...prefs, sound: !prefs.sound });
                            }, children: [t.settings.sound, " : ", prefs.sound ? t.common.yes : t.common.no] }), _jsx(Button, { variant: "ghost", onClick: () => {
                                setMenu(false);
                                setView('home');
                            }, children: t.common.home })] }) }))] }));
}
