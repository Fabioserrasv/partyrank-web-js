import { useTranslations } from "next-intl";
import { Card } from "@/components/card";
import { FormRegister } from "./form";
import './register.scss';
import { handleCreateUserForm } from "@/handlers/user.handlers";
import Link from "next/link";

export default function Register() {
  const t = useTranslations();
  return (
    <Card size="sm">
      <FormRegister />
      <div className='authLinks'>
        <Link href={'/login'} className='linkCreate'>
          {t("auth.haveAccount")}
        </Link>
        {/* <Link href={'/register'} className='linkCreate'>
          Forgot password?
        </Link> */}
      </div>
    </Card>
  )
}