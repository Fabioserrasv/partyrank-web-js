import { getTranslations } from "next-intl/server";
import { FormLogin } from './form';
import { redirect } from 'next/navigation';
import { getServerSession } from "next-auth/next"
import Link from 'next/link';
import { Card } from '@/components/card';

export default async function Login() {
  const t = await getTranslations();
  const session = await getServerSession();

  if (session?.user) {
    redirect('/songsets', "push")
  }

  return (
    <Card size="sm">
      <FormLogin />
      <div className='authLinks'>
        <Link href={'/register'} className='linkCreate'>
          {t("auth.createAccount")}
        </Link>
        {/* <Link href={'/register'} className='linkCreate'>
          Forgot password?
        </Link> */}
      </div>
    </Card>
  );
}
