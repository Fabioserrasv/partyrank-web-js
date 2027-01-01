'use client'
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

const roleLabels: Record<Member["role"], string> = {
  host: "Host",
  participant: "Participant",
  pending: "Invite pending"
}

export function UsersTab({ songSet, setSongSet }: UsersTabProps) {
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
        toast.success("User removed successfully")
      }
    } catch (error) {
      toast.error("Something went wrong!")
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
          <h3>Invite people</h3>
          <p>They accept or decline from the bell at the top of the site</p>
        </div>
        <InviteUserForm
          songSet={songSet}
          addInvite={addInvite}
        />
      </section>

      <section className="set-panel">
        <div className="panel-heading">
          <h3>People in this set</h3>
          <p>
            {members.length - pending.length} joined
            {pending.length > 0 && ` · ${pending.length} pending`}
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
                <span className={`role ${role}`}>{roleLabels[role]}</span>
                <div className="votes">
                  {role !== "pending" && (
                    <>
                      <span>{votedSongs} of {totalSongs} voted</span>
                      <progress value={votedSongs} max={totalSongs || 1} aria-label={`Songs voted by ${user.username}`} />
                    </>
                  )}
                </div>
                {role !== "host" && (
                  <button
                    type="button"
                    className="remove-member"
                    title={role === "pending" ? "Cancel invite" : "Remove user"}
                    aria-label={`${role === "pending" ? "Cancel invite of" : "Remove"} ${user.username}`}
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
          title="Remove user"
          message={`Are you sure you want to remove the user ${userToRemove.username}?`}
          onConfirm={onConfirmRemove}
          onCancel={() => setUserToRemove(null)}
        />
      )}
    </div>
  )
}
