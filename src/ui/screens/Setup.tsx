import { useState } from 'react';
import { DEFAULT_CONFIG, themeColor, type AvatarId, type ThemeId } from '../../config/gameConfig';
import { validateSetup } from '../../engine/game';
import { FREE_COUNT, totalLabel } from '../freeVersion';
import type { GameSetup, PlayerSetup } from '../../engine/types';
import { t } from '../../i18n';
import { Avatar } from '../components/Avatar';
import { Button, Sheet, TopBar } from '../components/common';

const cfg = DEFAULT_CONFIG;

interface Row extends PlayerSetup {
  key: number;
}

let keySeq = 1;

function freeAvatar(rows: Row[]): AvatarId {
  return cfg.avatars.find((a) => !rows.some((r) => r.avatar === a)) ?? cfg.avatars[0];
}

export function Setup({
  initial,
  fullVersion,
  onStart,
  onBack,
  onUnlock,
}: {
  initial: GameSetup | null;
  fullVersion: boolean;
  onStart: (s: GameSetup) => void;
  onBack: () => void;
  onUnlock: () => void;
}) {
  // Version gratuite : familles imposées, celles de la version complète exclues.
  const isPaid = (id: ThemeId) => cfg.paidThemes.includes(id);
  const [rows, setRows] = useState<Row[]>(() => {
    if (initial) return initial.players.map((p) => ({ ...p, key: keySeq++ }));
    const out: Row[] = [];
    for (let i = 0; i < cfg.minPlayers; i++) out.push({ key: keySeq++, name: '', avatar: freeAvatar(out) });
    return out;
  });
  const [firstKey, setFirstKey] = useState<number>(() => rows[initial?.firstPlayerIndex ?? 0]?.key ?? rows[0].key);
  const [debateSec, setDebateSec] = useState(initial?.debateSec ?? cfg.defaultDebateSec);
  const [winScore, setWinScore] = useState(initial?.winScore && cfg.winScoreOptions.includes(initial.winScore) ? initial.winScore : cfg.defaultWinScore);
  const [themes, setThemes] = useState<ThemeId[]>(() => {
    const all = cfg.themes.map((th) => th.id);
    return initial?.enabledThemes && fullVersion ? all.filter((id) => initial.enabledThemes.includes(id)) : all;
  });
  const [arbiterKey, setArbiterKey] = useState<number | null>(() =>
    initial?.fixedArbiterIndex != null ? rows[initial.fixedArbiterIndex]?.key ?? null : null,
  );
  const [picking, setPicking] = useState<number | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  const firstIndex = Math.max(0, rows.findIndex((r) => r.key === firstKey));
  const arbiterIndex = arbiterKey === null ? -1 : rows.findIndex((r) => r.key === arbiterKey);
  // L'arbitre unique ne joue pas : il ne peut pas commencer.
  const pickArbiter = (key: number | null) => {
    setArbiterKey(key);
    if (key !== null && key === firstKey) setFirstKey(rows.find((x) => x.key !== key)!.key);
  };
  const setup: GameSetup = {
    players: rows.map(({ name, avatar }) => ({ name, avatar })),
    firstPlayerIndex: firstIndex,
    winScore,
    debateSec,
    enabledThemes: fullVersion ? themes : cfg.themes.map((th) => th.id).filter((id) => !isPaid(id)),
    limited: !fullVersion,
    fixedArbiterIndex: arbiterIndex >= 0 ? arbiterIndex : null,
  };
  const error = validateSetup(setup, cfg);

  const update = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const move = (i: number, d: -1 | 1) =>
    setRows((rs) => {
      const j = i + d;
      if (j < 0 || j >= rs.length) return rs;
      const copy = [...rs];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
  const chooseAvatar = (key: number, avatar: AvatarId) =>
    setRows((rs) => {
      const current = rs.find((r) => r.key === key)!.avatar;
      // Si le personnage est déjà pris, les deux joueurs échangent.
      return rs.map((r) => (r.key === key ? { ...r, avatar } : r.avatar === avatar ? { ...r, avatar: current } : r));
    });

  return (
    <main className="screen">
      <TopBar title={t.setup.title} />
      <div className="scroll stack">
        <p className="muted">{t.setup.subtitle}</p>
        <ol className="setup-list">
          {rows.map((r, i) => (
            <li key={r.key} className="setup-row card">
              <button className="avatar-btn" onClick={() => setPicking(r.key)} aria-label={`${t.setup.chooseAvatar} — ${t.avatars[r.avatar].name}`}>
                <Avatar id={r.avatar} size={52} title={false} />
              </button>
              <div className="setup-main">
                <input
                  className="name-input"
                  value={r.name}
                  maxLength={16}
                  placeholder={t.setup.namePlaceholder(i + 1)}
                  aria-label={t.setup.namePlaceholder(i + 1)}
                  autoComplete="off"
                  enterKeyHint="next"
                  onChange={(e) => update(r.key, { name: e.target.value })}
                />
                <div className="setup-sub">
                  <span className="muted small">{t.avatars[r.avatar].name}</span>
                  {arbiterKey !== r.key && (
                    <label className={`first-pick ${firstKey === r.key ? 'on' : ''}`}>
                      <input type="radio" name="first" checked={firstKey === r.key} onChange={() => setFirstKey(r.key)} />
                      {t.setup.starts}
                    </label>
                  )}
                  {arbiterKey !== null && (
                    <label className={`first-pick ${arbiterKey === r.key ? 'on' : ''}`}>
                      <input type="radio" name="arbiter" checked={arbiterKey === r.key} onChange={() => pickArbiter(r.key)} />
                      ⚖️ {t.setup.arbiter}
                    </label>
                  )}
                </div>
              </div>
              <div className="setup-tools">
                <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={t.setup.moveUp}>
                  ▲
                </button>
                <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label={t.setup.moveDown}>
                  ▼
                </button>
                {rows.length > cfg.minPlayers && (
                  <button
                    className="icon-btn"
                    aria-label={t.setup.remove}
                    onClick={() => {
                      setRows((rs) => rs.filter((x) => x.key !== r.key));
                      if (firstKey === r.key) setFirstKey(rows.find((x) => x.key !== r.key)!.key);
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
            </li>
          ))}
        </ol>
        {rows.length < cfg.maxPlayers && (
          <Button variant="secondary" onClick={() => setRows((rs) => [...rs, { key: keySeq++, name: '', avatar: freeAvatar(rs) }])}>
            + {t.setup.addPlayer}
          </Button>
        )}
        <p className="muted small">
          <strong>{t.setup.firstPlayer}</strong> {t.setup.firstPlayerHint}
        </p>

        <section className="card">
          <label className="toggle">
            <span>
              ⚖️ {t.setup.fixedArbiter}
              <small className="theme-hint">{t.setup.fixedArbiterHint}</small>
            </span>
            <input
              type="checkbox"
              checked={arbiterKey !== null}
              onChange={(e) => pickArbiter(e.target.checked ? (rows.find((x) => x.key !== firstKey) ?? rows[0]).key : null)}
            />
          </label>
        </section>

        <section className="card">
          <h2>{t.setup.winScore}</h2>
          <div className="segmented" role="radiogroup" aria-label={t.setup.winScore}>
            {cfg.winScoreOptions.map((n) => (
              <button key={n} role="radio" aria-checked={winScore === n} className={winScore === n ? 'on' : ''} onClick={() => setWinScore(n)}>
                {t.setup.winScoreValue(n)}
              </button>
            ))}
          </div>
        </section>

        <section className="card">
          <h2>{t.setup.duration}</h2>
          <div className="segmented" role="radiogroup" aria-label={t.setup.duration}>
            {cfg.debateDurations.map((d) => (
              <button key={d} role="radio" aria-checked={debateSec === d} className={debateSec === d ? 'on' : ''} onClick={() => setDebateSec(d)}>
                {t.setup.seconds(d)}
              </button>
            ))}
          </div>
        </section>

        <section className="card">
          <h2>{t.setup.themes}</h2>
          {!fullVersion && (
            <div className="free-banner">
              <strong>{t.free.title}</strong>
              <span>{t.free.setup(FREE_COUNT, totalLabel())}</span>
              <span className="free-pitch">{t.free.pitch(totalLabel())}</span>
              <button className="mini" onClick={onUnlock}>
                {t.free.cta}
              </button>
            </div>
          )}
          <ul className="theme-toggles">
            {cfg.themes.map((th) => {
              const locked = !fullVersion && isPaid(th.id);
              const on = fullVersion ? themes.includes(th.id) : !locked;
              return (
                <li key={th.id}>
                  <label className={`toggle ${locked ? 'locked' : ''}`} style={{ ['--accent' as string]: themeColor(cfg, th.id) }}>
                    <span className="theme-dot" />
                    <span className={on ? '' : 'muted'}>
                      {t.themes[th.id]}
                      {locked && <em className="paid-tag"> · {t.free.paidOnly}</em>}
                      {fullVersion && !on && <em> · {t.setup.themeOff}</em>}
                      <small className="theme-hint">{t.themeHints[th.id]}</small>
                    </span>
                    <input
                      type="checkbox"
                      checked={on}
                      disabled={!fullVersion}
                      onChange={(e) => setThemes((ts) => (e.target.checked ? [...ts, th.id] : ts.filter((x) => x !== th.id)))}
                    />
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
      <div className="footer-actions">
        {showErrors && error && <p className="error">{t.setup.errors[error]}</p>}
        <div className="row gap">
          <Button variant="secondary" onClick={onBack}>
            {t.common.back}
          </Button>
          <Button
            onClick={() => {
              if (error) setShowErrors(true);
              else onStart(setup);
            }}
          >
            {t.setup.start}
          </Button>
        </div>
      </div>

      {picking !== null && (
        <Sheet title={t.setup.chooseAvatar} onClose={() => setPicking(null)}>
          <div className="avatars-grid">
            {cfg.avatars.map((a) => {
              const owner = rows.find((r) => r.avatar === a);
              const mine = owner?.key === picking;
              return (
                <button
                  key={a}
                  className={`avatar-card pick ${mine ? 'on' : ''}`}
                  onClick={() => {
                    chooseAvatar(picking, a);
                    setPicking(null);
                  }}
                >
                  <Avatar id={a} size={64} />
                  <strong>{t.avatars[a].name}</strong>
                  <small>{t.avatars[a].desc}</small>
                  {owner && !mine && <span className="taken">{owner.name || '…'} ⇄</span>}
                </button>
              );
            })}
          </div>
        </Sheet>
      )}
    </main>
  );
}
