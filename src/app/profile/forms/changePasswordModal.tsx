'use client'
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/button/Button";
import Modal from "@/components/modal";
import { ChangePasswordForm } from "./changePasswordForm";

export function ChangePasswordModal({ id }: { id: number }) {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <>
      <Button type="button" className="changePasswordButton" onClick={() => setIsOpen(true)}>
        <KeyRound size={18} aria-hidden />
        {t("profile.changePassword")}
      </Button>
      {isOpen && (
        <Modal title={t("profile.changePassword")} className="passwordModal" footer={false} closeModal={setIsOpen}>
          <ChangePasswordForm id={id} />
        </Modal>
      )}
    </>
  );
}
