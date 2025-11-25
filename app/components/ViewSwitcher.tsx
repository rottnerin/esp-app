// ABOUTME: Navigation component for switching between different schedule views
// ABOUTME: Provides buttons to switch between Grid, Daily, Weekly, Card Editor, and TA views

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface ViewOption {
  name: string;
  href: string;
  icon: string;
}

const views: ViewOption[] = [
  { name: 'Grid', href: '/grid', icon: '📊' },
  { name: 'Daily', href: '/daily', icon: '📅' },
  { name: 'Weekly', href: '/weekly', icon: '🗓️' },
  { name: 'Card Editor', href: '/card-editor', icon: '✏️' },
  { name: 'TA View', href: '/ta-view', icon: '👥' },
  { name: 'Manage', href: '/manage', icon: '⚙️' },
];

export default function ViewSwitcher() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1 bg-slate-800 rounded-lg p-1">
      {views.map((view) => {
        const isActive = pathname === view.href || (pathname === '/' && view.href === '/grid');
        return (
          <Link
            key={view.href}
            href={view.href}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              isActive
                ? 'bg-teal-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            <span>{view.icon}</span>
            <span>{view.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}

