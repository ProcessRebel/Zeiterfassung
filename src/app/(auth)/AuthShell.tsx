import { Logo } from '@/components/Logo';
import { LangSwitch } from '@/components/LangSwitch';
import { isConfigured } from '@/lib/supabase/server';
import { getT } from '@/lib/lang-server';

export async function AuthShell({ children, tagline }: { children: React.ReactNode; tagline: 'taglineLogin' | 'taglineRegister' }) {
  const t = await getT();
  return (
    <main className="auth">
      <LangSwitch />
      <div className="auth-hero">
        <Logo size={84} />
        <div className="logo">Zeitkonto</div>
        <div className="muted" style={{ fontSize: 17, fontWeight: 700 }}>{t.auth[tagline]}</div>
      </div>
      {!isConfigured && (
        <div className="note">
          <span>
            <strong>{t.auth.notConfigured}</strong> <code>NEXT_PUBLIC_SUPABASE_URL</code> / <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> (README).
          </span>
        </div>
      )}
      <div className="card">{children}</div>
    </main>
  );
}
