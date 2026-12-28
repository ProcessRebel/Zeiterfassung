import Link from 'next/link';
import { TodayCard } from '@/components/TodayCard';
import { getEntries, getSession } from '@/lib/data';
import { getT } from '@/lib/lang-server';
import { fmtLongL, wdLongL, wdShortL } from '@/lib/i18n';
import {
  addDays,
  dateDE,
  dayMonth,
  dayRow,
  fmtHM,
  hhmm,
  holidayName,
  monthKey,
  summarize,
  todayBerlin,
  vacationFor,
  weekStart,
} from '@/lib/zeit';

export const metadata = { title: 'Zeitkonto' };

export default async function HomePage() {
  const [{ profile }, entries, T] = await Promise.all([getSession(), getEntries(), getT()]);
  const t = T.home;
  const today = todayBerlin();
  const byDate = new Map(entries.map((e) => [e.work_date, e]));
  const sum = summarize(entries, profile, today);
  const vac = vacationFor(entries, profile, today);
  const todayRow = dayRow(today, byDate.get(today) ?? null, profile, today);

  // Vorschlag für neue Einträge: die Zeiten vom letzten Arbeitstag
  const lastWork = [...entries].reverse().find((e) => e.kind === 'arbeit' && e.end_time);
  const suggest = lastWork ? { start: hhmm(lastWork.start_time), end: hhmm(lastWork.end_time), pause: lastWork.break_min > 0 } : null;

  const mon = weekStart(today);
  const week = Array.from({ length: 5 }, (_, i) => dayRow(addDays(mon, i), byDate.get(addDays(mon, i)) ?? null, profile, today));
  const weekActual = week.reduce((s, d) => s + (d.actual ?? 0), 0);
  const weekTarget = week.reduce((s, d) => s + d.target, 0);

  const hello = t.hello(profile.name);
  const tone = sum.balance > 0 ? 'plus' : sum.balance < 0 ? 'minus' : '';
  const hol = holidayName(today);
  const title = `${wdLongL(T, today)}, ${dateDE(today)}${hol ? ` · ${hol}` : todayRow.target === 0 ? ` · ${t.noWorkday}` : ''}`;

  return (
    <main className="page">
      <div className="head">
        <div>
          <div className="sub">{hello}</div>
          <h1>Zeitkonto</h1>
        </div>
      </div>

      <TodayCard
        date={today}
        title={title}
        entry={todayRow.entry}
        target={todayRow.target}
        actual={todayRow.actual}
        defaultBreak={profile.default_break_min}
        suggest={suggest}
      />

      <section className="balance" aria-label={t.balanceTitle}>
        <div className="label">{t.balanceTitle}</div>
        <div className={`big ${tone}`}>{fmtHM(sum.balance, true)}</div>
        <div className="explain">
          {sum.balance === 0 ? t.even : sum.balance > 0 ? t.plus(fmtLongL(T, sum.balance)) : t.minus(fmtLongL(T, sum.balance))}
        </div>
        <div className="parts">
          <span className="part">{t.carry(dateDE(profile.start_date))} <b>{fmtHM(profile.start_balance_min, true)}</b></span>
          <span className="part">{t.since} <b>{fmtHM(sum.fromEntries, true)}</b></span>
          {vac && <span className="part">{t.vacLeft(vac.year)} <b>{t.days(vac.left)}</b></span>}
        </div>
      </section>

      {sum.openDays.filter((d) => d < today).map((d) => (
        <Link key={d} href={`/monat?m=${monthKey(d)}&tag=${d}`} className="note" style={{ background: 'var(--minus-tint)', color: '#7a2a18' }}>
          <span>
            <strong>{t.forgotOut(dateDE(d))}</strong>
            <br />
            <span className="small">{t.forgotOutHint}</span>
          </span>
          <span className="btn btn-sm" style={{ background: 'var(--minus)' }}>{t.backfill}</span>
        </Link>
      ))}

      {sum.missingDays.length > 0 && (
        <Link href={`/monat?m=${monthKey(sum.firstMissing!)}&nachtragen=1`} className="note">
          <span>
            <strong>{t.missing(sum.missingDays.length)}</strong>
            <br />
            <span className="small">{t.missingHint(dateDE(sum.firstMissing!))}</span>
          </span>
          <span className="btn btn-sm" style={{ background: 'var(--amber)' }}>{t.backfill}</span>
        </Link>
      )}


      <div className="h2">{t.thisWeek}</div>
      <section className="card form" aria-label={t.thisWeek}>
        <div className="week">
          {week.map((d) => (
            <Link key={d.date} href={`/monat?m=${monthKey(d.date)}&tag=${d.date}`} className={d.date === today ? 'today' : ''}>
              <span className="wd">{wdShortL(T, d.date)} {dayMonth(d.date)}</span>
              <span className="h">{d.holiday ? '·' : d.actual === null ? '–' : fmtHM(d.actual)}</span>
              <span
                className="d"
                style={{ color: d.diff === null ? 'var(--faint)' : d.diff > 0 ? 'var(--plus)' : d.diff < 0 ? 'var(--minus)' : 'var(--muted)' }}
              >
                {d.holiday ? t.holiday : d.diff === null ? (d.future ? '' : t.open) : fmtHM(d.diff, true)}
              </span>
            </Link>
          ))}
        </div>
        <div className="row between small">
          <span className="muted">{t.week(fmtHM(weekActual), fmtHM(weekTarget))}</span>
          <span style={{ fontWeight: 800, color: weekActual - weekTarget >= 0 ? 'var(--plus)' : 'var(--minus)' }}>
            {weekActual >= weekTarget ? fmtHM(weekActual - weekTarget, true) : ''}
          </span>
        </div>
      </section>
    </main>
  );
}
