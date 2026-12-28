'use client';

import { useActionState } from 'react';
import { setNewPassword, type AuthState } from '../../(auth)/actions';
import { useT } from '@/components/LangProvider';

export default function NewPasswordPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(setNewPassword, undefined);
  const T = useT();
  return (
    <main className="page">
      <div className="head"><h1>{T.auth.newPwTitle}</h1></div>
      <form action={action} className="card form">
        <div className="field">
          <label htmlFor="password">{T.auth.newPw}</label>
          <input id="password" name="password" type="password" className="input" autoComplete="new-password" minLength={8} placeholder={T.auth.passwordPh} required />
        </div>
        {state?.error && <div className="error" role="alert">{state.error}</div>}
        <button className="btn btn-block" disabled={pending}>{pending ? T.wait : T.save}</button>
      </form>
    </main>
  );
}
