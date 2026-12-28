import { logout } from '../../(auth)/actions';
import { SettingsForm } from '@/components/SettingsForm';
import { getEntries, getSession } from '@/lib/data';
import { dateDE } from '@/lib/zeit';
import { getT } from '@/lib/lang-server';
import { LangSwitch } from '@/components/LangSwitch';

export const metadata = { title: 'Zeitkonto' };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ start?: string }> }) {
  const sp = await searchParams;
  const [{ profile }, entries, T] = await Promise.all([getSession(), getEntries(), getT()]);
  const t = T.settings;
  const first = sp.start === '1';
  const nachtrag = entries.filter((e) => e.source === 'nachtrag').length;

  return (
    <main className="page">
      <div className="head">
        <h1>{first ? t.welcome : t.title}</h1>
      </div>

      {first && (
        <div className="note info">
          <span className="small">
            {t.firstHint1}<strong>{t.firstHintStrong}</strong>{t.firstHint2}
          </span>
        </div>
      )}

      <div className="h2">{t.language}</div>
      <LangSwitch />

      <SettingsForm profile={profile} first={first} />

      <div className="h2">{t.exportTitle}</div>
      <section className="card form">
        <p className="small muted" style={{ margin: 0 }}>
          {t.exportHint(entries.length, dateDE(profile.start_date), nachtrag)}
        </p>
        <a className="btn btn-soft btn-block" href="/export?format=excel" download>
          {t.exportExcel}
        </a>
        <a className="btn btn-ghost btn-block" href="/export?format=import" download>
          {t.exportImport}
        </a>
      </section>

      <div className="h2">{t.howTitle}</div>
      <section className="card small" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {t.how.map(([k, v]) => (
          <span key={k}><strong>{k}</strong> {v}</span>
        ))}
      </section>

      <form action={logout}>
        <button className="btn btn-ghost btn-block">{t.logout}</button>
      </form>
    </main>
  );
}
