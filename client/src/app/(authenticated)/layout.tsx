import type { ReactNode } from 'react';

import { BottomTabBar } from '@/components/BottomTabBar';

export default function AuthenticatedLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background pb-24">
      {children}
      <BottomTabBar />
    </div>
  );
}
