'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { LANG_COOKIE, LANGS } from '@/lib/i18n';
import { useLang } from './LangProvider';

/** Sprache umschalten: speichert die Wahl für ein Jahr auf diesem Gerät */
export function LangSwitch() {
  const lang = useLang();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="seg" style={{ ['--n' as string]: LANGS.length }} role="radiogroup" aria-label="Sprache / Ngôn ngữ">
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          role="radio"
          aria-checked={lang === l.code}
          className={lang === l.code ? 'on' : ''}
          disabled={pending}
          onClick={() => {
            document.cookie = `${LANG_COOKIE}=${l.code}; path=/; max-age=31536000; samesite=lax`;
            start(() => router.refresh());
          }}
        >
          {l.flag} {l.label}
        </button>
      ))}
    </div>
  );
}
