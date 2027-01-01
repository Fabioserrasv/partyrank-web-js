'use client'

import { useValidationMessage } from "@/i18n/validation";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { Form } from "@/components/form";
import { Input } from "@/components/input";
import { Button } from "@/components/button/Button";
import toast from "react-hot-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "../validations/authValidations";
import { handleCreateUserForm } from "@/handlers/user.handlers";
import { useRouter } from "next/navigation";
import z from "zod";
type FormRegisterProps = {
}

type UserRegister = z.infer<typeof registerSchema>;

export function FormRegister({  }: FormRegisterProps) {
  const t = useTranslations();
  const getError = useValidationMessage();
  const { push } = useRouter();
  const { register, handleSubmit, formState: { errors }, setValue } = useForm<UserRegister>({
    resolver: zodResolver(registerSchema)
  });

  async function onSubmitRegister(data: UserRegister) {
    try {
      const newUser = await handleCreateUserForm(data)

      if (newUser) {
        toast.success(t("toast.userCreated"))
        push("/login");
        return;
      }

      toast.error(t("common.somethingWentWrong"))
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
    }
  }

  return (
    <Form className="formRegister" onSubmit={handleSubmit(onSubmitRegister)}>

      <Input
        displayName={t("auth.username")}
        type="text"
        className="nameInput"
        errorMessage={getError(errors.username?.message)}
        placeholder="xxNarutoxx..."
        {...register("username")}
      />

      {/* <Input
        displayName="Email"
        type="email"
        className="emailInput"
        errorMessage={getError(errors.email?.message)}
        placeholder="example@example.com"
        {...register("email")}
      />

      <Input
        displayName="Confirm Email"
        type="email"
        className="confirmEmailInput"
        errorMessage={getError(errors.confirmEmail?.message)}
        placeholder="example@example.com"
        {...register("confirmEmail")}
      /> */}

      <div className="inputPass">
        <Input
          displayName={t("auth.password")}
          type="password"
          placeholder="***********"
          errorMessage={getError(errors.password?.message)}
          {...register("password", { required: true })}
        />

        <Input
          displayName={t("auth.repeatPassword")}
          type="password"
          placeholder="***********"
          errorMessage={getError(errors.repassword?.message)}
          {...register("repassword", { required: true })}
        />

      </div>

      <Button name={t("auth.signUp")} className="buttonSignup" />
    </Form>
  )
}