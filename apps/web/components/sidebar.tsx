'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Inicio' },
  { href: '/onboarding', label: 'Onboarding' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/contacts', label: 'Contactos' },
  { href: '/pipeline', label: 'Pipeline' },
  { href: '/agenda', label: 'Agenda' },
  { href: '/tasks', label: 'Tareas' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 flex-col border-r border-slate-800 bg-slate-950/90 p-4 lg:flex">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-emerald-400">WA CRM MVP</p>
        <h1 className="mt-2 text-2xl font-semibold text-white">Web Starter</h1>
        <p className="mt-2 text-sm text-slate-400">
          CRM y agenda sobre WhatsApp Web.
        </p>
      </div>

      <nav className="space-y-2">
        {items.map((item) => {
          const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-xl px-3 py-2 text-sm transition ${
                active
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'text-slate-300 hover:bg-slate-900 hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-400">
        <p className="font-medium text-white">Verticales MVP</p>
        <p className="mt-2">Ventas, barberia y clinica basica.</p>
      </div>
    </aside>
  );
}
