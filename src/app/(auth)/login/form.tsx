"use client";

import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { Form } from "@/components/form";
import { Csrf } from "@/components/csrf";
import { Input } from "@/components/input";
import { Button } from "@/components/button/Button";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

type FormLoginDataProps = {
  username: string;
  password: string;
  csrfToken: string;
};

export function FormLogin() {
  const t = useTranslations();
  const { register, handleSubmit } = useForm<FormLoginDataProps>();
  const { push, refresh } = useRouter();

  async function onSubmitLogin(data: FormLoginDataProps) {
    await signIn("credentials", {
      ...data,
      redirect: true,
      callbackUrl: "/home",
    });
  }

  return (
    <Form onSubmit={handleSubmit(onSubmitLogin)}>
      <Csrf {...register("csrfToken")} />

      <Input displayName={t("auth.username")} {...register("username")} type="text" />

      <Input displayName={t("auth.password")} {...register("password")} type="password" />

      <Button name={t("auth.signIn")} className="buttonSignin" />
    </Form>
  );
}
