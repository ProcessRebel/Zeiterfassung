// Wachhalter: Vercel ruft diese Adresse einmal am Tag auf (siehe vercel.json → crons).
// Eine kleine Datenbankabfrage zählt bei Supabase als Aktivität. So pausiert das
// kostenlose Projekt nicht nach einer Woche ohne Nutzung (z. B. über Weihnachten).
// Die Abfrage liefert wegen Row Level Security keine Daten zurück, nur ein leeres Ergebnis.

export const dynamic = 'force-dynamic';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return Response.json({ ok: false, grund: 'Supabase nicht konfiguriert' }, { status: 500 });
  try {
    const res = await fetch(`${url}/rest/v1/profiles?select=id&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    });
    return Response.json({ ok: res.ok, status: res.status, zeit: new Date().toISOString() }, { status: res.ok ? 200 : 502 });
  } catch (e) {
    return Response.json({ ok: false, grund: String(e) }, { status: 502 });
  }
}
