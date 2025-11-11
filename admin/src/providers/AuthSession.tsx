'use client';

import { useEffect } from 'react';

import { useAuth } from '@/store/useAuth';
import { useCompany } from '@/store/useCompany';

export function AuthSession({ children }: React.PropsWithChildren) {
  const { checkAuth, currentUser } = useAuth();
  const { startListenerCompanyData } = useCompany();

  useEffect(() => {
    if (!currentUser) checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;

    const unsubscribe = startListenerCompanyData();

    return () => (unsubscribe ? unsubscribe() : undefined);
  }, [currentUser]);

  return <>{children}</>;
}
