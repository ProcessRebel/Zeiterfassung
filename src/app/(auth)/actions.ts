'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient, isConfigured } from '@/lib/supabase/server';
import { getT } from '@/lib/lang-server';
import type { Dict } from '@/lib/i18n';

export type AuthState = { error?: string; info?: string } | undefined;

function translate(T: Dict, msg: string) {
  const t = T.auth;
  if (/invalid login credentials/i.test(msg)) return t.eWrong;
  if (/email not confirmed/i.test(msg)) return t.eConfirm;
  if (/already registered|already exists/i.test(msg)) return t.eExists;
  if (/password should be at least/i.test(msg)) return t.eShort;
  if (/rate limit/i.test(msg)) return t.eRate;
  return msg;
}

export async function login(_: AuthState, form: FormData): Promise<AuthState> {
  const T = await getT();
  if (!isConfigured) return { error: T.auth.eNoSupabase };
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  if (!email || !password) return { error: T.auth.eMissing };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: translate(T, error.message) };
  redirect('/');
}

export async function register(_: AuthState, form: FormData): Promise<AuthState> {
  const T = await getT();
  if (!isConfigured) return { error: T.auth.eNoSupabase };
  const name = String(form.get('name') ?? '').trim();
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  if (!name) return { error: T.auth.eName };
  if (!email) return { error: T.auth.eEmail };
  if (password.length < 8) return { error: T.auth.eShort };

  const origin = (await headers()).get('origin') ?? '';
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name }, emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { error: translate(T, error.message) };

  // Ist die E-Mail-Bestätigung in Supabase aktiv, gibt es noch keine Sitzung.
  if (!data.session) {
    return { info: T.auth.sentConfirm(name, email) };
  }
  redirect('/einstellungen?start=1');
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}

export async function requestReset(_: AuthState, form: FormData): Promise<AuthState> {
  const T = await getT();
  if (!isConfigured) return { error: T.auth.eNoSupabase };
  const email = String(form.get('email') ?? '').trim();
  if (!email) return { error: T.auth.eEmail };
  const origin = (await headers()).get('origin') ?? '';
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/passwort-neu`,
  });
  if (error) return { error: translate(T, error.message) };
  return { info: T.auth.sentReset(email) };
}

export async function setNewPassword(_: AuthState, form: FormData): Promise<AuthState> {
  const T = await getT();
  const password = String(form.get('password') ?? '');
  if (password.length < 8) return { error: T.auth.eShort };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: translate(T, error.message) };
  redirect('/');
}
