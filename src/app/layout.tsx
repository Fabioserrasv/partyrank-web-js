import type { Metadata } from 'next'
import { Noto_Sans } from 'next/font/google'
import { ThemeProvider } from '../context/ThemeContext'
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/layout.scss';
import AuthProvider from '../context/AuthProvider';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { getServerSession } from 'next-auth';
import { options } from './api/auth/[...nextauth]/options';
import { Page } from '@/components/page';

const notoSans = Noto_Sans({
  weight: '400',
  subsets: ['latin'],
})

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("site");

  return {
    title: "Party Rank Web",
    description: t("description"),
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(options);
  const theme = session?.user.theme || "dark"
  const locale = await getLocale();

  return (
    <html lang={locale} className={theme}>
      <body className={notoSans.className}>
        <NextIntlClientProvider>
          <AuthProvider>
            <ThemeProvider theme={theme}>
              <Page>
                {children}
              </Page>
            </ThemeProvider>
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
