import I18nProvider from '@/presentation/i18n/I18nProvider';
import { Toaster } from '@/shared/components/ui/sonner';
import { TooltipProvider } from '@/shared/components/ui/tooltip';
import type { Metadata } from 'next';
import { Geist, Geist_Mono, DM_Sans } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import ThemeProvider from '@/shared/providers/ThemeProvider';
import LanguageProvider from '@/shared/providers/LanguageProvider';
import { SLUG } from '@/core/infra/config/app.config';

const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
  weight: ['700'],
});

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  weight: ['400', '600'],
});

export const metadata: Metadata = {
  title: 'Visual Template',
  description: 'Gerenciamento de restaurantes',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${geistSans.className} ${dmSans.variable} antialiased`}
      >
        <Script src={`/${SLUG}/scripts/vmix-config-loader.js`} strategy="beforeInteractive" />
        <ThemeProvider>
          <LanguageProvider>
            <I18nProvider>
              <TooltipProvider>{children}</TooltipProvider>
            </I18nProvider>
          </LanguageProvider>
        </ThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}
