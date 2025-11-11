import type { ReactNode } from 'react';

export default function NoAuthLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-background">{children}</div>;
}
