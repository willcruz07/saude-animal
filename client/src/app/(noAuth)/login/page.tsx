'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { Input } from '@/components/Input';

import { useAuthClient } from '@/store/useAuthClient';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useMessages } from '@/hook/useMessages';
import { Checkbox } from '@/components/Checkbox';
import { Button } from '@/components/Button';


 const validationSignInForm = Yup.object({
  email: Yup.string().email('Email inválido').required('Informe o email'),
  password: Yup.string().required('Informe a senha'),
});


export default function LoginPage() {
  const router = useRouter();

  const { currentUser } = useAuthClient();
  const { onShowMessage } = useMessages();

  const [rememberLogin, setRememberLogin] = useState(false);


    const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: validationSignInForm,
    onSubmit: (data) => handleSignIn(data),
  });

  const handleSignIn = useCallback( async (data: any) => {
      try {
        if (data.email === 'test@email.com' && data.password === '123456') {
        useAuthClient.setState({
        currentUser: {
          uid: 'mock-uid',
          name: 'Usuário Teste',
          email: data.email,
          photoURL: '',
        },
        loading: false,
        error: null,
      });
      return; 
    }
      
    } catch (err) {
      console.log(err)
    } 
  }, [])


  useEffect(() => {
    if (!currentUser) return;
    const setSessionAndRedirect = async () => {
      try {
        await fetch('/api/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ uid: currentUser.uid }),
        });
      } catch (err) {
        console.log(err);
      }
      router.replace('/home');
    };
    setSessionAndRedirect();
  }, [currentUser, router]);



  // async function handleGoogleLogin() {
  //   setFieldErrors({});
  //   await signInWithGoogle();
  // }

  return (
    <main className="flex min-h-dvh bg-gradient-to-br from-slate-100 to-slate-50 px-6 py-8 lg:px-8 lg:py-10">
      <div className="flex w-full flex-col lg:w-3/5 lg:justify-center">
        <div className="mx-auto max-h-80 max-w-80 items-center justify-center md:max-h-96 md:max-w-96 lg:hidden">
          <img src="/img/logo.png" alt="Logo Click Menu" />
        </div>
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
                label="Email:"
                value={formik.values.email}
                onChange={formik.handleChange('email')}
                onError={formik.errors?.email}
              />
              <Input
                label="Password:"
                password
                value={formik.values.password}
                onChange={formik.handleChange('password')}
                onError={formik.errors?.password}
              />
              <Button  type="submit" label="Entrar" className="mt-4" />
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
              value={rememberLogin}
              onChange={setRememberLogin}
              label="Me manter conectado"
            />
           
          </div>
          <div className="mx-auto">
            <Button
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
    // <div className="flex min-h-screen items-center justify-center bg-background p-6">
    //   <div className="w-full max-w-md">
    //     <Card className="shadow-sm">
    //       <CardHeader>
    //         <div className="flex items-center gap-3">
    //           <Image src="/img/logo.png" alt="Saúde Animal" width={40} height={40} className="rounded" />
    //           <CardTitle className="text-xl">Entrar</CardTitle>
    //         </div>
    //         <p className="text-sm text-muted-foreground">Acesse sua conta para continuar</p>
    //       </CardHeader>
    //       <CardContent className="space-y-4">
    //         <Input
    //           label="Email"
    //           type="email"
    //           placeholder="seu@email.com"
    //           value={form.email}
    //           onChange={(v) => setForm((f) => ({ ...f, email: v }))}
    //           disabled={isDisabled}
    //           onError={fieldErrors.email}
    //         />
    //         <Input
    //           label="Senha"
    //           type="text"
    //           password
    //           placeholder="••••••"
    //           value={form.password}
    //           onChange={(v) => setForm((f) => ({ ...f, password: v }))}
    //           disabled={isDisabled}
    //           onError={fieldErrors.password}
    //         />
    //         {error && <div className="text-sm text-red-600">{error}</div>}
    //       </CardContent>
    //       <CardFooter className="flex flex-col gap-3">
    //         <Button className="w-full" onClick={handleEmailLogin} disabled={isDisabled}>
    //           {isDisabled ? 'Entrando...' : 'Entrar'}
    //         </Button>
    //         <Button variant="outline" className="w-full" onClick={handleGoogleLogin} disabled={isDisabled}>
    //           <Image src="/img/google.svg" alt="Google" width={16} height={16} className="mr-2" />
    //           Entrar com Google
    //         </Button>
    //       </CardFooter>
    //     </Card>

    //     <div className="mt-6 flex flex-col items-center gap-3">
    //       <Image src="/img/auth-hero.jpg" alt="Pets" width={320} height={160} className="rounded-md object-cover" />
    //       <p className="text-center text-xs text-muted-foreground">Seu cuidado, nosso compromisso.</p>
    //     </div>
    //   </div>
    // </div>
  );
}
