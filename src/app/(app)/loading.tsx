'use client';

import { useT } from '@/components/LangProvider';

export default function Loading() {
  const t = useT();
  return (
    <main className="page" aria-busy="true">
      <div className="card muted">{t.loading}</div>
    </main>
  );
}
