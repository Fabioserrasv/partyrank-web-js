'use client'
import { useTranslations } from "next-intl";
import { Suspense } from 'react';
import './auth.scss';
import { usePathname } from "next/navigation";
import { LoadingComponent } from '@/components/loading-component';
import { LanguageSelect } from '@/components/language-select';

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const t = useTranslations();
  const pathname = usePathname();
  const subtitle = pathname.includes('register') ? t("auth.signUp") : pathname.includes('login') ? t("auth.signIn") : '';

  return (
    <div className="authPage">
      <div className='title'>
        <h1 >Party Rank Web シ</h1>
        <span>パーティーランク</span>
      </div>
      <div className='cards'>
        <span className='subtitle'>{subtitle}</span>
        <Suspense fallback={<LoadingComponent />}>
          {children}
        </Suspense>
        <div className="authLanguage">
          <LanguageSelect />
        </div>
      </div>
    </div>
  )
}