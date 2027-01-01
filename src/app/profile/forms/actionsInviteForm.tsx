'use client'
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
  const [isLoading, setIsLoadind] = useState<boolean>(false);

  async function onAnswerInvite(publicId: string, accept: boolean) {
    try {
      setIsLoadind(true);
      const response = await handleAnswerInvite(
        publicId,
        accept
      );

      const verb = accept ? "Accepted" : "Declined";
      emitInviteAnswered(publicId)

      toast.success(`Invite ${verb} successfully!`)
    } catch (error) {
      toast.error("Something went wrong!")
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