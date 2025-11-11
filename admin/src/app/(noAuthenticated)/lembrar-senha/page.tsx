'use client';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';

import { useNavigation } from '@/hook/useNavigation';
import { ROUTES } from '@/paths';
import { useFormik } from 'formik';
import { ArrowLeft } from 'lucide-react';

export default function ForgotPassword() {
  const { navigateTo } = useNavigation();

  const formik = useFormik({
    initialValues: {
      email: '',
    },
    onSubmit: (data) => console.log(data),
  });

  return (
    <main className="flex h-dvh from-slate-100 to-slate-50 px-8 max-md:bg-gradient-to-tl lg:p-8">
      <div className="hidden h-full w-2/5 flex-col items-center justify-center rounded-2xl bg-slate-800 lg:flex">
        <img src="/img/logo.png" alt="Logo Click Menu" />
        <div className="flex flex-col gap-2 text-center">
          <span className="text-md font-sans font-bold text-slate-400">
            Agilize a solução de pedidos do seu negocio!
          </span>
          <span className="font-sans text-sm text-slate-500">Receba pedidos diretamente no seu whatsapp</span>
          <span className="font-sans text-sm text-slate-500">Controle e veja na tela a sua fila de pedidos</span>
          <span className="font-sans text-sm text-slate-500">Realize impressao de pedidos em qualquer ponto</span>
          <span className="mt-4 font-sans text-xl font-bold text-slate-300">Tudo isso a um click do seu cliente!</span>
        </div>
      </div>
      <div className="flex w-full flex-col lg:w-3/5 lg:justify-center">
        <div className="mx-auto max-h-80 max-w-80 items-center justify-center md:max-h-96 md:max-w-96 lg:hidden">
          <img src="/img/logo.png" alt="Logo Click Menu" />
        </div>

        <div className="flex w-full flex-col gap-2 self-center px-2 lg:max-w-2xl">
          <div>
            <Button
              type="button"
              label="Voltar"
              variant={'ghost'}
              className="mb-4"
              lefIcon={<ArrowLeft className="text-slate-700" />}
              onClick={() => navigateTo(ROUTES.NO_AUTH.SIGN_IN)}
            />
          </div>
          <h1 className="font-sans text-2xl font-bold text-slate-900 lg:text-4xl">Esqueceu sua senha?</h1>
          <h3 className="lg:text-md font-sans text-xs text-slate-500">
            Nos informe o seu email que enviaremos uma instrução de como redefinir sua senha
          </h3>
        </div>
        <form action={() => formik.handleSubmit()} className="mt-8 flex w-full flex-col self-center px-2 lg:max-w-2xl">
          <div className="flex w-full flex-col gap-6">
            <Input label="Email:" value={formik.values.email} onChange={formik.handleChange('email')} />

            <Button type="submit" label="Entrar" className="mt-4" />
          </div>
        </form>
      </div>
    </main>
  );
}
