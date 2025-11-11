import type { Metadata, Viewport } from 'next';
import { Poppins } from 'next/font/google';

import './globals.css';

import { MessagesProvider } from '@/hook/useMessages';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'Saude Animal',
  description: 'Saude animal, uma plataforma para gerenciar o seu pet shop.',
  other: {
    'facebook-domain-verification': 'qin3eb9w9gfu32scexjckwdm6mkx9c',
  },
};

export const viewport: Viewport = {
  themeColor: 'black',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-br" suppressHydrationWarning>
      <body className={cn('min-h-screen bg-background font-sans antialiased', poppins.variable)}>
        <ThemeProvider enableSystem attribute="class" defaultTheme="light" disableTransitionOnChange>
          <TooltipProvider>
            <MessagesProvider>{children}</MessagesProvider>
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
