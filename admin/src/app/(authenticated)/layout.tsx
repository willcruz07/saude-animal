'use client';

import { usePathname } from 'next/navigation';

import { Sidebar } from '@/components/Sidebar';

export default function AuthenticatedLayout({ children }: React.PropsWithChildren) {
  const pathname = usePathname();

  const fullScreenRoutes = ['/pedidos/pdv', '/pedidos/kds'];
  const isFullScreenRoute = fullScreenRoutes.includes(pathname);

  if (isFullScreenRoute) {
    return <div className="h-screen w-full overflow-hidden">{children}</div>;
  }

  return (
    <div className="flex min-h-dvh w-full bg-gradient-to-br from-slate-50 to-slate-50 dark:bg-gradient-to-br dark:from-slate-950 dark:to-slate-900">
      <div className="hidden h-full w-80 p-4 xl:block">
        <Sidebar />
      </div>
      <div className="flex h-dvh w-full flex-col overflow-x-auto p-6 px-6">
        {children}
      </div>
    </div>
  );
}
