import { useEffect, useState } from 'react';
import { HELP_URL, PRIVACY_URL } from '../../config/site';
import { t } from '../../i18n';
import { buyFullVersion, purchasesSupported, restorePurchases, subscribePurchase, type PurchaseState } from '../../purchase/purchase';
import type { Prefs } from '../../storage/persist';
import { Button, Confirm, TopBar } from '../components/common';
import { totalLabel } from '../freeVersion';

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
        {purchasesSupported() ? (
          <FullVersionCard owned={prefs.fullVersion} />
        ) : (
          <label className="toggle card">
            <span>
              {t.settings.fullVersionTest}
              <small className="muted small" style={{ display: 'block', fontWeight: 400 }}>
                {t.settings.fullVersionTestHint}
              </small>
            </span>
            <input type="checkbox" checked={prefs.fullVersion} onChange={(e) => onChange({ ...prefs, fullVersion: e.target.checked })} />
          </label>
        )}
        {hasGame && (
          <Button variant="danger" onClick={() => setConfirm(true)}>
            {t.settings.eraseGame}
          </Button>
        )}
        <nav className="links center">
          <a href={HELP_URL} target="_blank" rel="noopener">
            {t.settings.help}
          </a>
          <a href={PRIVACY_URL} target="_blank" rel="noopener">
            {t.settings.privacy}
          </a>
        </nav>
        <p className="muted center small">{t.settings.about}</p>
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

/** Achat de la version complète dans l'appli des stores. */
function FullVersionCard({ owned }: { owned: boolean }) {
  const [p, setP] = useState<PurchaseState | null>(null);
  useEffect(() => subscribePurchase(setP), []);
  if (owned)
    return (
      <section className="card">
        <h2>✓ {t.settings.fullOwned}</h2>
        <p className="muted small">{t.settings.fullPitch(totalLabel())}</p>
      </section>
    );
  return (
    <section className="card stack">
      <h2>{t.settings.fullTitle}</h2>
      <p className="muted small">{t.settings.fullPitch(totalLabel())}</p>
      <Button disabled={!p?.ready || p.busy} onClick={() => buyFullVersion()}>
        {p?.busy ? t.settings.fullBusy : t.settings.fullBuy(p?.price ?? t.settings.fullDefaultPrice)}
      </Button>
      <Button variant="ghost" disabled={p?.busy} onClick={() => restorePurchases()}>
        {t.settings.restore}
      </Button>
      {p?.error && <p className="error small">{t.settings.purchaseErrors[p.error]}</p>}
    </section>
  );
}
