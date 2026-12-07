import { useState } from 'react';
import { t } from '../../i18n';
import type { Prefs } from '../../storage/persist';
import { Button, Confirm, TopBar } from '../components/common';

export function Settings({ prefs, onChange, hasGame, onErase, onBack }: { prefs: Prefs; onChange: (p: Prefs) => void; hasGame: boolean; onErase: () => void; onBack: () => void }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <main className="screen">
      <TopBar title={t.settings.title} />
      <div className="scroll stack">
        <label className="toggle card">
          <span>{t.settings.sound}</span>
          <input type="checkbox" checked={prefs.sound} onChange={(e) => onChange({ ...prefs, sound: e.target.checked })} />
        </label>
        <label className="toggle card">
          <span>{t.settings.reducedMotion}</span>
          <input type="checkbox" checked={prefs.reducedMotion} onChange={(e) => onChange({ ...prefs, reducedMotion: e.target.checked })} />
        </label>
        <label className="toggle card">
          <span>
            {t.settings.fullVersion}
            <small className="muted small" style={{ display: 'block', fontWeight: 400 }}>
              {t.settings.fullVersionHint}
            </small>
          </span>
          <input type="checkbox" checked={prefs.fullVersion} onChange={(e) => onChange({ ...prefs, fullVersion: e.target.checked })} />
        </label>
        {hasGame && (
          <Button variant="danger" onClick={() => setConfirm(true)}>
            {t.settings.eraseGame}
          </Button>
        )}
        <p className="muted center">{t.settings.about}</p>
      </div>
      <div className="footer-actions">
        <Button onClick={onBack}>{t.common.back}</Button>
      </div>
      {confirm && (
        <Confirm
          message={t.settings.confirmErase}
          onNo={() => setConfirm(false)}
          onYes={() => {
            setConfirm(false);
            onErase();
          }}
        />
      )}
    </main>
  );
}
