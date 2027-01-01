'use client'
import { useValidationMessage } from "@/i18n/validation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input";
import { useForm } from "react-hook-form";
import { changePasswordSchema } from "./validations/profileValidations";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import toast from "react-hot-toast";
import { signOut } from "next-auth/react";
import { LoadingComponent } from "@/components/loading-component";
import { handleUpdatePasswordForm } from "@/handlers/user.handlers";

type ChangePasswordFormProps = {
  id: number;
}

export type ChangePasswordSchema = {
  oldPassword: string;
  newPassword: string;
  renewPassword: string;
}

type fields = "oldPassword" | "newPassword" | "renewPassword"

export function ChangePasswordForm({ id }: ChangePasswordFormProps) {
  const t = useTranslations();
  const getError = useValidationMessage();
  const { register, handleSubmit, formState: { errors }, setValue } = useForm<ChangePasswordSchema>({
    resolver: zodResolver(changePasswordSchema)
  });
  const [isLoading, setIsLoadind] = useState<boolean>(false);

  const [passInputs, setPassInputs] = useState<ChangePasswordSchema>({
    oldPassword: "",
    newPassword: "",
    renewPassword: "",
  });

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const key: fields = e.target.name as fields
    setValue(key, e.target.value)
    setPassInputs({
      ...passInputs,
      [key]: e.target.value
    })
  }

  async function onSubmitChangePasswordForm(data: ChangePasswordSchema) {
    try {
      setIsLoadind(true);
      const response = await handleUpdatePasswordForm(
        {
          newPass: data.newPassword,
          oldPass: data.oldPassword
        },
        id
      );

      if (response) {
        toast.success(t("toast.passwordUpdated"))
        signOut();
      } else {
        toast.error(t("toast.wrongPassword"))
      }
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
    } finally {
      setIsLoadind(false);
    }
  }
  return (
    <form onSubmit={handleSubmit(onSubmitChangePasswordForm)} className="formPassword">
      {isLoading && <LoadingComponent />}
      <Input
        id="oldPassword"
        displayName={t("profile.currentPassword")}
        placeholder="******"
        type="password"
        {...register('oldPassword')}
        value={passInputs.oldPassword}
        onChange={onInputChange}
        errorMessage={getError(errors.oldPassword?.message)}
      />
      <Input
        id="newPassword"
        displayName={t("profile.newPassword")}
        placeholder="******"
        {...register('newPassword')}
        type="password"
        value={passInputs.newPassword}
        onChange={onInputChange}
        errorMessage={getError(errors.newPassword?.message)}
      />
      <Input
        id="renewPassword"
        displayName={t("profile.repeatNewPassword")}
        placeholder="******"
        type="password"
        {...register('renewPassword')}
        value={passInputs.renewPassword}
        onChange={onInputChange}
        errorMessage={getError(errors.renewPassword?.message)}
      />
      <Button
        name={t("profile.update")}
        className="updatePasswordButton"
      />
    </form>
  )
}