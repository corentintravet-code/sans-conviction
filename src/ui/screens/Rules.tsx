import { DEFAULT_CONFIG, type EffectId } from '../../config/gameConfig';
import { t } from '../../i18n';
import { Avatar } from '../components/Avatar';
import { Button, TopBar } from '../components/common';

export function Rules({ onBack }: { onBack: () => void }) {
  return (
    <main className="screen">
      <TopBar title={t.rules.title} />
      <div className="scroll stack">
        {t.rules.sections.map((s) => (
          <section key={s.h} className="card">
            <h2>{s.h}</h2>
            <p>{s.p}</p>
          </section>
        ))}
        <section className="card">
          <h2>{t.debate.perturbation}s</h2>
          <ul className="effect-list">
            {DEFAULT_CONFIG.effects.map((e) => (
              <li key={e.id}>
                <strong>{t.effects[e.id as EffectId].name}</strong> — {t.effects[e.id as EffectId].rule}
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <h2>{t.verdict.title}</h2>
          <ul className="effect-list">
            {t.verdictNotes.map((n) => (
              <li key={n.label}>
                <strong>{n.label}</strong> — {n.criterion}
              </li>
            ))}
          </ul>
        </section>
        <section className="card avatars-grid">
          {DEFAULT_CONFIG.avatars.map((a) => (
            <div key={a} className="avatar-card">
              <Avatar id={a} size={56} />
              <strong>{t.avatars[a].name}</strong>
              <small>{t.avatars[a].desc}</small>
            </div>
          ))}
        </section>
        <p className="muted center">{t.rules.neutral}</p>
      </div>
      <div className="footer-actions">
        <Button onClick={onBack}>{t.common.back}</Button>
      </div>
    </main>
  );
}
