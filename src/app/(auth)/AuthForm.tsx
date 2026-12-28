'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { login, register, type AuthState } from './actions';
import { useT } from '@/components/LangProvider';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === 'login' ? login : register, undefined);
  const isRegister = mode === 'register';
  const t = useT().auth;
  const tw = useT().wait;

  if (state?.info) {
    return (
      <div>
        <div className="h2">{t.checkMail}</div>
        <p style={{ margin: 0 }}>{state.info}</p>
      </div>
    );
  }

  return (
    <form action={action}>
      <div className="seg" style={{ ['--n' as string]: 2 }}>
        <Link href="/login" className={isRegister ? '' : 'on'}>{t.login}</Link>
        <Link href="/registrieren" className={isRegister ? 'on' : ''}>{t.register}</Link>
      </div>

      {isRegister && (
        <div className="field">
          <label htmlFor="name">{t.name}</label>
          <input id="name" name="name" className="input" autoComplete="given-name" placeholder={t.namePh} required />
        </div>
      )}
      <div className="field">
        <label htmlFor="email">{t.email}</label>
        <input id="email" name="email" type="email" className="input" autoComplete="email" inputMode="email" placeholder={t.emailPh} required />
      </div>
      <div className="field">
        <label htmlFor="password">{t.password}</label>
        <input
          id="password"
          name="password"
          type="password"
          className="input"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          minLength={isRegister ? 8 : undefined}
          placeholder={isRegister ? t.passwordPh : ''}
          required
        />
      </div>

      {state?.error && <div className="error" role="alert">{state.error}</div>}
      {!isRegister && (
        <Link href="/passwort-vergessen" className="small" style={{ fontWeight: 700, color: 'var(--muted)', alignSelf: 'flex-end' }}>
          {t.forgot}
        </Link>
      )}

      <button className="btn btn-block" disabled={pending}>
        {pending ? tw : isRegister ? t.create : t.login}
      </button>
      <p className="small muted" style={{ margin: 0, textAlign: 'center' }}>
        {isRegister ? (
          <>{t.already} <Link href="/login" style={{ fontWeight: 700, color: 'var(--teal)' }}>{t.loginHere}</Link></>
        ) : (
          <>{t.noAccount} <Link href="/registrieren" style={{ fontWeight: 700, color: 'var(--teal)' }}>{t.registerNow}</Link></>
        )}
      </p>
    </form>
  );
}
