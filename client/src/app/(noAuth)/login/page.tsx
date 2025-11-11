'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { Input } from '@/components/Input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

import { loginSchema, TLoginForm } from '@/models/auth/loginSchema';

import { useAuthClient } from '@/store/useAuthClient';

export default function LoginPage() {
  const router = useRouter();
  const { currentUser, loading, error, signInWithGoogle, signInWithEmail } = useAuthClient();

  const [form, setForm] = useState<TLoginForm>({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string; general?: string }>({});

  const isDisabled = useMemo(() => loading, [loading]);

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

  async function handleEmailLogin() {
    setFieldErrors({});
    try {
      await loginSchema.validate(form, { abortEarly: false });
    } catch (e: any) {
      const nextErrors: { email?: string; password?: string } = {};
      if (e?.inner?.length) {
        for (const err of e.inner) {
          if (err.path && !nextErrors[err.path as 'email' | 'password']) {
            nextErrors[err.path as 'email' | 'password'] = err.message;
          }
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    // Mocked credentials bypass (dev/testing)
    if (form.email === 'test@email.com' && form.password === '123456') {
      // Simula usuário autenticado no store
      useAuthClient.setState({
        currentUser: {
          uid: 'mock-uid',
          name: 'Usuário Teste',
          email: form.email,
          photoURL: '',
        },
        loading: false,
        error: null,
      });
      return; // useEffect cuidará do cookie e redirecionamento
    }

    await signInWithEmail(form.email, form.password);
    // Any error will be reflected via store `error`. We show it below.
  }

  async function handleGoogleLogin() {
    setFieldErrors({});
    await signInWithGoogle();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-md">
        <Card className="shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Image src="/img/logo.png" alt="Saúde Animal" width={40} height={40} className="rounded" />
              <CardTitle className="text-xl">Entrar</CardTitle>
            </div>
            <p className="text-sm text-muted-foreground">Acesse sua conta para continuar</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="seu@email.com"
              value={form.email}
              onChange={(v) => setForm((f) => ({ ...f, email: v }))}
              disabled={isDisabled}
              onError={fieldErrors.email}
            />
            <Input
              label="Senha"
              type="text"
              password
              placeholder="••••••"
              value={form.password}
              onChange={(v) => setForm((f) => ({ ...f, password: v }))}
              disabled={isDisabled}
              onError={fieldErrors.password}
            />
            {error && <div className="text-sm text-red-600">{error}</div>}
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button className="w-full" onClick={handleEmailLogin} disabled={isDisabled}>
              {isDisabled ? 'Entrando...' : 'Entrar'}
            </Button>
            <Button variant="outline" className="w-full" onClick={handleGoogleLogin} disabled={isDisabled}>
              <Image src="/img/google.svg" alt="Google" width={16} height={16} className="mr-2" />
              Entrar com Google
            </Button>
          </CardFooter>
        </Card>

        <div className="mt-6 flex flex-col items-center gap-3">
          <Image src="/img/auth-hero.jpg" alt="Pets" width={320} height={160} className="rounded-md object-cover" />
          <p className="text-center text-xs text-muted-foreground">Seu cuidado, nosso compromisso.</p>
        </div>
      </div>
    </div>
  );
}
