'use client'
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { Check, X } from "lucide-react"
import { useState } from "react";
import { LoadingComponent } from "@/components/loading-component";
import { handleAnswerInvite } from "@/handlers/songset.handlers";
import { emitInviteAnswered } from "@/components/nav/notifications/signal";

type ActionsInviteProps = {
  invite: UserOn;
}

export function ActionsInvite({ invite }: ActionsInviteProps) {
  const t = useTranslations();
  const [isLoading, setIsLoadind] = useState<boolean>(false);

  async function onAnswerInvite(publicId: string, accept: boolean) {
    try {
      setIsLoadind(true);
      const response = await handleAnswerInvite(
        publicId,
        accept
      );

      emitInviteAnswered(publicId)

      toast.success(t(accept ? "notifications.accepted" : "notifications.declined"))
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
    } finally {
      setIsLoadind(false);
    }
  }

  return (
    <div className='actions'>
      {isLoading && <LoadingComponent />}
      <Check onClick={() => { onAnswerInvite(invite.songSet.publicId, true) }} />
      <X onClick={() => { onAnswerInvite(invite.songSet.publicId, false) }} className="icon" />
    </div>
  )
}