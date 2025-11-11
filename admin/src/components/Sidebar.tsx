'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { useMessages } from '@/hook/useMessages';
import { useNavigation } from '@/hook/useNavigation';
import { BaseRoutes, ROUTES } from '@/paths';
import { useAuth } from '@/store/useAuth';
import { useCompany } from '@/store/useCompany';
import { useMenuState } from '@/store/useMenuState';
import {
  LayoutDashboard,
  Package,
  UserRoundPen,
  BriefcaseBusiness,
  Newspaper,
  LogOut,
  MessageCircleMore,
  DollarSign,
  Shield,
  Bike,
  Stethoscope,
  User,
  PawPrint,
} from 'lucide-react';
import { useWindowSize } from 'usehooks-ts';

import { Sheet, SheetContent } from './ui/sheet';

export function Sidebar() {
  const { navigateTo } = useNavigation();
  const { onShowMessage } = useMessages();
  const { signOut, currentUser } = useAuth();
  const { companyData } = useCompany();
  const { menuIsOpen, setMenuState } = useMenuState();
  const { width } = useWindowSize();
  const router = useRouter();

  const [menuIsFixed, setMenuIsFixed] = useState(true);

  useEffect(() => {
    setMenuIsFixed(width >= 1280);
  }, [width]);

  const activeRoute = usePathname();

  const classButtonActive = 'bg-primary hover:bg-primary/90 dark:from-slate-800 dark:to-slate-600 shadow-lg';

  const icons = (type?: keyof typeof BaseRoutes, isActive?: boolean) => {
    const classIcons = `size-5 ${isActive ? 'text-slate-50' : 'text-slate-600'}`;

    const icon: Record<keyof typeof BaseRoutes, React.ReactNode> = {
      Dashboard: <LayoutDashboard className={`${classIcons}`} />,
      Atendimentos: <Stethoscope className={`${classIcons}`} />,
      tutor: <User className={`${classIcons}`} />,
      pet: <PawPrint className={`${classIcons}`} />,
      'empresa': <BriefcaseBusiness className={`${classIcons}`} />,
      'financeiro': <DollarSign className={`${classIcons}`} />,
      'agendamento': <Shield className={`${classIcons}`} />,
      procedimento: <Newspaper className={`${classIcons}`} />,
    };

    return type ? icon[type] : <LogOut className={`${classIcons}`} />;
  };

  const isActiveRoute = (route: string) => {
    return !!activeRoute.split('/').includes(route.replace('/', ''));
  };

  const handleSignOut = useCallback(() => {
    return onShowMessage({
      type: 'QUESTION',
      isVisible: true,
      title: 'Atenção!',
      description: 'Deseja realmente sair da aplicação ?',
      onConfirm: async () => {
        await signOut().then(() => {
          setTimeout(() => {
            router.replace(ROUTES.NO_AUTH.SIGN_IN);
          }, 200);
        });
      },
    });
  }, [onShowMessage, router, signOut]);

  return (
    <Sheet
      modal={!menuIsFixed}
      onOpenChange={() => !menuIsFixed && setMenuState(false)}
      open={menuIsFixed ? true : menuIsOpen}
    >
      <SheetContent
        side="left"
        className={`w-72 border-none p-0 outline-none ${menuIsFixed ? 'bg-transparent px-4 py-6 shadow-none' : ''} `}
      >
        <div
          className={`h-full w-full ${menuIsFixed ? 'rounded-lg border border-slate-200 bg-white p-2 px-3' : 'px-3'} shadow-sm dark:border-slate-800 dark:bg-slate-900`}
        >
          <img src="/img/logo.png" alt="Logo" className="mx-auto mb-4 h-auto w-40" />
          <div className="flex flex-col gap-1">
            {Object.entries(BaseRoutes)
              .filter(([key]) => {
                if (currentUser?.role !== 'MASTER' && key === 'Nova Empresa') {
                  return false;
                }

                if (key === 'Super Admin' && companyData?.role !== 'SUPER_ADMIN') {
                  return false;
                }

                return true;
              })
              .map(([key, value]) => (
                <div
                  onClick={() => {
                    return navigateTo(value);
                  }}
                  key={key}
                  className={`${isActiveRoute(value) ? classButtonActive : ''} flex cursor-pointer items-center gap-3 rounded-lg p-4 transition-all ease-in-out hover:border dark:border-slate-800 dark:hover:bg-slate-800`}
                >
                  {icons(key as keyof typeof BaseRoutes, isActiveRoute(value))}
                  <h1 className={`text-sm font-semibold ${isActiveRoute(value) ? 'text-slate-50' : 'text-slate-600'} `}>
                    {key}
                  </h1>
                </div>
              ))}

            <div
              onClick={handleSignOut}
              className={`flex cursor-pointer items-center gap-3 rounded-lg p-4 transition-all ease-in-out hover:border hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800`}
            >
              {icons()}
              <h1 className={`text-sm font-semibold text-slate-600`}>Sair</h1>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
