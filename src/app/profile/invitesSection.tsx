'use client'
import { useTranslations } from "next-intl";
import { User } from "lucide-react"
import { Table, TableRow } from "@/components/table"
import { ActionsInvite } from "./forms/actionsInviteForm"
import { onInviteAnswered } from "@/components/nav/notifications/signal"
import { useEffect, useState } from "react"

type InvitesSectionProps = {
  dbUser: User;
}

export function InvitesSection({ dbUser }: InvitesSectionProps) {
  const t = useTranslations();
  const [invites, setInvites] = useState<UserOn[]>(dbUser.invites?.filter(invite => !invite.accepted) ?? []);

  useEffect(() => onInviteAnswered((publicId) => {
    setInvites(current => current.filter(invite => invite.songSet.publicId !== publicId));
  }), []);
  
  return (
    <div className="songSetsInviteDiv">
      <h2>{t("profile.invites")}</h2>
      <Table>
        {
          (invites.length > 0) &&
          invites.map((invite) => {
            return (
              <TableRow key={invite.songSet.id}>
                <div className='info'>
                  <span>{invite.songSet.name}</span>
                  <div className="extraInfo">
                    <span>
                      <User />
                      {invite.songSet.user?.username}
                    </span>
                  </div>
                </div>
                <ActionsInvite
                  invite={invite}
                />
              </TableRow>
            )
          })
        }
      </Table>
    </div>
  )
}
