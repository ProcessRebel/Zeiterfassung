import 'server-only';
import { cookies } from 'next/headers';
import { dict, isLang, LANG_COOKIE, type Lang } from './i18n';

/** Sprache aus dem Cookie, Standard Deutsch */
export async function getLang(): Promise<Lang> {
  const v = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(v) ? v : 'de';
}

export async function getT() {
  return dict(await getLang());
}
