'use client'
import { useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";
import { InviteUserForm } from "../forms/inviteUserForm";
import { Dispatch, SetStateAction, useState } from "react";
import toast from "react-hot-toast";
import { handleRemoveUserFromSongSet } from "@/handlers/songset.handlers";
import ConfirmDeleteModal from '@/components/confirm-delete-modal';
import { ProfilePicture } from "@/components/profile-picture";

type UsersTabProps = {
  songSet: SongSet;
  setSongSet: Dispatch<SetStateAction<SongSet>>
}

type Member = {
  user: User;
  role: "host" | "participant" | "pending";
}

export function UsersTab({ songSet, setSongSet }: UsersTabProps) {
  const t = useTranslations();
  const [userToRemove, setUserToRemove] = useState<User | null>(null);

  const invites = (songSet.usersOn ?? []).filter(({ user }) => user.id !== songSet.user?.id);
  const participants = invites.filter(({ accepted }) => accepted);
  const pending = invites.filter(({ accepted }) => !accepted);

  const members: Member[] = [
    ...(songSet.user ? [{ user: songSet.user, role: "host" as const }] : []),
    ...participants.map(({ user }) => ({ user, role: "participant" as const })),
    ...pending.map(({ user }) => ({ user, role: "pending" as const }))
  ];

  const totalSongs = songSet.songs.length;

  // Fica no próprio set, para continuar certo ao trocar de aba
  function addInvite(invite: UserOn) {
    setSongSet(current => ({ ...current, usersOn: [...(current.usersOn ?? []), invite] }));
  }

  async function onConfirmRemove() {
    if (!userToRemove) return;

    try {
      const response = await handleRemoveUserFromSongSet(songSet.publicId, userToRemove.id);
      if (response) {
        setSongSet(current => ({
          ...current,
          usersOn: current.usersOn?.filter(({ user }) => user.id !== userToRemove.id)
        }));
        toast.success(t("toast.userRemoved"))
      }
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
    } finally {
      setUserToRemove(null);
    }
  }

  function countVotedSongs(userId: number) {
    return songSet.songs.filter(song => song.scores?.some(score => score.user?.id === userId)).length;
  }

  return (
    <div className="usersDiv">
      <section className="set-panel">
        <div className="panel-heading">
          <h3>{t("usersTab.inviteTitle")}</h3>
          <p>{t("usersTab.inviteHelp")}</p>
        </div>
        <InviteUserForm
          songSet={songSet}
          addInvite={addInvite}
        />
      </section>

      <section className="set-panel">
        <div className="panel-heading">
          <h3>{t("usersTab.membersTitle")}</h3>
          <p>
            {t("usersTab.joined", { count: members.length - pending.length })}
            {pending.length > 0 && ` · ${t("usersTab.pendingCount", { count: pending.length })}`}
          </p>
        </div>

        <ul className="members-list">
          {members.map(({ user, role }) => {
            const votedSongs = countVotedSongs(user.id);

            return (
              <li className="member-row" key={user.id}>
                <ProfilePicture className="photo" userId={user.id} imageUrl={user.imageUrl} width={44} height={44} alt="" />
                <div className="member-info">
                  <span className="username">{user.username}</span>
                  <span className="member-id">ID {user.id}</span>
                </div>
                <span className={`role ${role}`}>{t(`usersTab.roles.${role}`)}</span>
                <div className="votes">
                  {role !== "pending" && (
                    <>
                      <span>{t("usersTab.voted", { voted: votedSongs, total: totalSongs })}</span>
                      <progress value={votedSongs} max={totalSongs || 1} aria-label={t("usersTab.votedLabel", { username: user.username })} />
                    </>
                  )}
                </div>
                {role !== "host" && (
                  <button
                    type="button"
                    className="remove-member"
                    title={t(role === "pending" ? "usersTab.cancelInvite" : "usersTab.removeUser")}
                    aria-label={t(role === "pending" ? "usersTab.cancelInviteOf" : "usersTab.removeUserOf", { username: user.username })}
                    onClick={() => setUserToRemove(user)}
                  >
                    <Trash2 size={20} aria-hidden />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      {userToRemove && (
        <ConfirmDeleteModal
          title={t("usersTab.removeUser")}
          message={t("usersTab.removeConfirm", { username: userToRemove.username })}
          onConfirm={onConfirmRemove}
          onCancel={() => setUserToRemove(null)}
        />
      )}
    </div>
  )
}
