'use client';

import { Button } from '@/components/Button';

import { useNavigation } from '@/hook/useNavigation';
import { ROUTES } from '@/paths';
import { Undo2 } from 'lucide-react';

export default function NotFound() {
  const { navigateTo } = useNavigation();

  return (
    <div className="flex h-dvh w-dvw flex-col items-center justify-center gap-4">
      <h1 className="font-sans text-9xl font-black text-slate-800">404</h1>
      <img className="max-w-80 lg:max-w-96" src="/img/404.svg" alt="" />
      <h3 className="text-sm">Página não encontrada</h3>
      <Button
        onClick={() => navigateTo(ROUTES.NO_AUTH.SIGN_IN)}
        label="Redirecionar"
        className="mt-4"
        lefIcon={<Undo2 className="mr-2 size-5" />}
      />
    </div>
  );
}
