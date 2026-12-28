'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useT } from './LangProvider';

const TABS = [
  {
    href: '/',
    key: 'today' as const,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
  {
    href: '/monat',
    key: 'month' as const,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3.5" y="5" width="17" height="15" rx="3" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </svg>
    ),
  },
  {
    href: '/einstellungen',
    key: 'more' as const,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="10" cy="17" r="2" />
      </svg>
    ),
  },
];

export function Nav() {
  const path = usePathname();
  const t = useT().nav;
  return (
    <nav className="nav" aria-label={t.aria}>
      <div className="nav-inner">
        {TABS.map((tab) => {
          const on = tab.href === '/' ? path === '/' : path.startsWith(tab.href);
          return (
            <Link key={tab.href} href={tab.href} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>
              {tab.icon}
              {t_label(t, tab.key)}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function t_label(t: { today: string; month: string; more: string }, k: 'today' | 'month' | 'more') {
  return t[k];
}
