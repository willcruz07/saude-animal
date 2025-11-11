/* eslint-disable @next/next/no-img-element */
'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { Button } from '@/components/Button';
import { Checkbox } from '@/components/Checkbox';
import { Input } from '@/components/Input';

import { useMessages } from '@/hook/useMessages';
import { useNavigation } from '@/hook/useNavigation';
import { ROUTES } from '@/paths';
import { useAuth } from '@/store/useAuth';
import { ISignInPayload } from '@/store/useAuth/types';
import { useFormik } from 'formik';

import { validationSignInForm } from './types';

export default function SignIn() {
  const { navigateTo } = useNavigation();
  const { signIn, loading, errors, cancelLoading } = useAuth();
  const { onShowMessage } = useMessages();
  const router = useRouter();

  const [rememberLogin, setRememberLogin] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: validationSignInForm,
    onSubmit: (data) => handleSignIn(data),
  });

  const handleSignIn = useCallback(
    async (data: ISignInPayload) => {
      // Login mockado para ambiente administrativo
      if (data.email === 'test@email.com' && data.password === '123456') {
        try {
          // Define cookie de sessão simples (não httpOnly) para liberar rotas autenticadas via middleware
          const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toUTCString();
          document.cookie = `saude_animal_session=mock_token_admin; expires=${expires}; path=/`;

          // onShowMessage({
          //   isVisible: true,
          //   title: 'Login realizado',
          //   description: 'Bem-vindo ao painel administrativo!',
          //   buttonText: 'Entrar',
          //   type: 'MESSAGE',
          //   messageType: 'success',
          // });

          setTimeout(() => {
            router.replace(ROUTES.AUTHENTICATED.DASHBOARD);
          }, 300);
          return;
        } catch (err) {
          onShowMessage({
            isVisible: true,
            title: 'Falha no login',
            description: 'Não foi possível definir a sessão mockada.',
            buttonText: 'Ok',
            type: 'MESSAGE',
            messageType: 'error',
          });
          return;
        }
      }

      // Fluxo padrão usando Firebase para outros usuários
      await signIn({
        email: data.email,
        password: data.password,
      }).then(() => {
        setTimeout(() => {
          router.replace(ROUTES.AUTHENTICATED.DASHBOARD);
        }, 200);
      });
    },
    [router, signIn],
  );

  useEffect(() => {
    if (errors?.signIn) {
      onShowMessage({
        isVisible: true,
        title: 'Atenção!',
        buttonText: 'Ok',
        description: errors?.signIn ?? '',
        type: 'MESSAGE',
        messageType: 'error',
      });
    }

    return () => {
      cancelLoading();
    };
  }, [errors?.signIn]);

  return (
    <main className="flex min-h-dvh bg-gradient-to-br from-slate-100 to-slate-50 px-6 py-8 lg:px-8 lg:py-10">
      <div className="flex w-full flex-col lg:w-3/5 lg:justify-center">
        <div className="mx-auto max-h-80 max-w-80 items-center justify-center md:max-h-96 md:max-w-96 lg:hidden">
          <img src="/img/logo.png" alt="Logo Click Menu" />
        </div>
        {/* Cabeçalho */}
        <div className="flex w-full flex-col gap-2 self-center px-2 lg:max-w-2xl">
          <h1 className="font-sans text-3xl font-bold text-slate-900 dark:text-slate-400 lg:text-4xl">Bem vindo!</h1>
          <h3 className="lg:text-md font-sans text-sm text-slate-500">
            Realize o login com o seu email e senha para acessar sua conta
          </h3>
        </div>

        {/* Card Neomórfico */}
        <form
          onSubmit={formik.handleSubmit as any}
          className="mt-8 flex w-full flex-col self-center px-2 lg:max-w-2xl"
        >
          <div className="rounded-2xl bg-slate-50 p-6 border border-slate-200/60 shadow-[10px_10px_20px_#d1d5db,-10px_-10px_20px_#ffffff]">
            <div className="flex w-full flex-col gap-6">
              <Input
                disabled={loading.signIn}
                label="Email:"
                value={formik.values.email}
                onChange={formik.handleChange('email')}
                onError={formik.errors?.email}
              />
              <Input
                disabled={loading.signIn}
                label="Password:"
                password
                value={formik.values.password}
                onChange={formik.handleChange('password')}
                onError={formik.errors?.password}
              />
              <Button isLoading={loading.signIn} type="submit" label="Entrar" className="mt-4" />
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500 shadow-[inset_4px_4px_8px_#d1d5db,inset_-4px_-4px_8px_#ffffff]">
              <span>
                Acesso de testes: <code className="font-mono">test@email.com</code> /{' '}
                <code className="font-mono">123456</code>
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <Checkbox
              disabled={loading.signIn}
              value={rememberLogin}
              onChange={setRememberLogin}
              label="Me manter conectado"
            />
            <Button
              disabled={loading.signIn}
              className="text-slate-500"
              variant={'ghost'}
              label="Esqueceu a senha ?"
              onClick={() => navigateTo(ROUTES.NO_AUTH.FORGOT_PASSWORD)}
            />
          </div>
          <div className="mx-auto">
            <Button
              disabled={loading.signIn}
              className="mt-28 font-bold text-slate-600 hover:text-amber-800"
              variant={'link'}
              label="Não tem conta?  Registre-se"
              onClick={() =>
                onShowMessage({
                  type: 'MESSAGE',
                  buttonText: 'Certo!',
                  description: 'Teste de descrição',
                  isVisible: true,
                  title: 'Atenção!',
                  messageType: 'warning',
                })
              }
            />
          </div>
        </form>
      </div>
      <div className="hidden h-full w-2/5 flex-col items-center justify-center rounded-2xl bg-slate-50 lg:flex border border-slate-200/60 shadow-[10px_10px_20px_#d1d5db,-10px_-10px_20px_#ffffff]">
        <img src="/img/logo.png" alt="Logo Click Menu" />
        <div className="mt-4 flex flex-col gap-2 text-center text-slate-600">
          <span className="text-md font-sans font-semibold">Agilize a solução de pedidos do seu negócio</span>
          <span className="font-sans text-sm">Receba pedidos diretamente no seu WhatsApp</span>
          <span className="font-sans text-sm">Controle e visualize sua fila de pedidos</span>
          <span className="font-sans text-sm">Imprima pedidos em qualquer ponto</span>
          <span className="mt-4 font-sans text-xl font-bold text-slate-700">Tudo a um click do seu cliente</span>
        </div>
      </div>
    </main>
  );
}
