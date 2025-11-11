import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

import { TooltipProvider } from '@/components/ui/tooltip';

import { cn } from '@/lib/utils';

import './globals.css';

import { MessagesProvider } from '@/hook/useMessages';
import { AuthSession } from '@/providers/AuthSession';
import { ThemeProvider } from '@/providers/ThemeProvider';

import { Toaster } from '@/components/ui/toaster';

const fontSans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'Click Menu',
  description: 'Gerenciador do click menu',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-br" suppressHydrationWarning>
      <body className={cn('min-h-screen bg-background font-sans antialiased overflow-hidden', fontSans.variable)}>
        <ThemeProvider enableSystem attribute="class" defaultTheme="light" disableTransitionOnChange>
          <AuthSession>
            <TooltipProvider>
              <MessagesProvider>{children}</MessagesProvider>
              <Toaster />
            </TooltipProvider>
          </AuthSession>
        </ThemeProvider>
      </body>
    </html>
  );
}
