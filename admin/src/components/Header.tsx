'use client';

import { useMenuState } from '@/store/useMenuState';
import { Bell, Menu } from 'lucide-react';
import { useWindowSize } from 'usehooks-ts';

import { Button } from './Button';
import { ButtonUserMenu } from './ButtonUserMenu';
import { ToggleThemes } from './ToggleThemes';

export function Header() {
  const { setMenuState } = useMenuState();
  const { width } = useWindowSize();

  // const path = usePathname();
  // // const splitPath = path.split('/').filter((el) => el !== '');

  // // const activeRoute: Record<string, string> = {
  // //   dashboard: 'Dashboard',
  // //   products: 'Produtos',
  // //   orders: 'Pedidos',
  // //   customers: 'Clientes',
  // //   company: 'Empresas',
  // // };

  return (
    <div className="flex w-full items-center justify-between">
      <h1 className="font-semibold text-slate-600">{/* {activeRoute[splitPath[0]]} */}</h1>

      <div>
        <Button label="" variant={'ghost'} className="text-slate-600" lefIcon={<Bell className="" />} />
        <ButtonUserMenu />

        <ToggleThemes />

        {width <= 1280 && (
          <Button
            label=""
            variant={'ghost'}
            className="text-slate-600"
            lefIcon={<Menu className="" />}
            onClick={() => setMenuState(true)}
          />
        )}
      </div>
    </div>
  );
}
