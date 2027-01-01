'use client'
import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/button/Button";
import Modal from "@/components/modal";
import { ChangePasswordForm } from "./changePasswordForm";

export function ChangePasswordModal({ id }: { id: number }) {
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
        Change password
      </Button>
      {isOpen && (
        <Modal title="Change password" className="passwordModal" footer={false} closeModal={setIsOpen}>
          <ChangePasswordForm id={id} />
        </Modal>
      )}
    </>
  );
}
