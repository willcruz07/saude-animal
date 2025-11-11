'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils';

import { Home, Compass, PawPrint, User, Stethoscope } from 'lucide-react';

const tabs = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/explore', label: 'Explorar', icon: Compass },
  { href: '/atendimento', label: 'Atendimento', icon: Stethoscope, emphasis: true },
  { href: '/pet-perfil', label: 'Pet', icon: PawPrint },
  { href: '/tutor-perfil', label: 'Tutor', icon: User },
];

export function BottomTabBar() {
  const pathname = usePathname();

  const isActive = (href: string) => pathname?.startsWith(href);

  return (
    <nav
      className={cn(
        'fixed inset-x-0 bottom-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/75',
        'modal-bottom-bar',
        'border-slate-200 dark:border-slate-800',
        'rounded-t-2xl shadow-[0_-12px_24px_rgba(0,0,0,0.08)] ring-1 ring-black/5',
      )}
    >
      <div className="mx-auto flex max-w-md items-center justify-around px-6 py-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.href);
          return (
            <Link key={tab.href} href={tab.href} className="flex flex-col items-center text-xs">
              <Icon className={cn('h-6 w-6', active ? 'text-primary' : 'text-muted-foreground')} />
              <span
                className={cn(
                  active ? 'text-primary' : 'text-muted-foreground',
                  tab.emphasis ? 'font-semibold' : 'font-medium',
                )}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
