'use client'
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input";
import { LoadingComponent } from "@/components/loading-component";
import { inviteUserSchema } from "@/app/songsets/validations/songSetValidations";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { UserPlus } from "lucide-react";
import { handleInviteUser } from "@/handlers/songset.handlers";

type InviteUserSchema = {
  username: string;
}

type InviteUserFormProps = {
  songSet: SongSet;
  addInvite: (invite: UserOn) => void
}

export function InviteUserForm({ songSet, addInvite }: InviteUserFormProps) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<InviteUserSchema>({
    resolver: zodResolver(inviteUserSchema)
  });
  const [isLoading, setIsLoadind] = useState<boolean>(false);

  function isInSet(username: string) {
    const users = [songSet.user, ...(songSet.usersOn ?? []).map(({ user }) => user)];

    return users.some(user => user?.username.toLowerCase() === username.toLowerCase());
  }

  async function onSubmitInvite(data: InviteUserSchema) {
    const username = data.username.trim();

    if (isInSet(username)) {
      toast.error("This user is already in the song set");
      return;
    }

    try {
      setIsLoadind(true);
      const user = await handleInviteUser(songSet.publicId, username)

      if (user) {
        toast.success("User invited successfully!")
        addInvite({ accepted: false, songSet, user })
        reset();
        return;
      }

      toast.error("User is not accepting invitation or does not exist.")
    } catch (error) {
      toast.error("User is not accepting invitation or does not exist.")
    } finally {
      setIsLoadind(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmitInvite)} className="invite-form">
      {isLoading && <LoadingComponent />}
      <Input
        id="username"
        displayName="Username"
        placeholder="Who do you want to invite?"
        autoComplete="off"
        {...register('username')}
        errorMessage={errors.username?.message}
      />
      <Button type="submit" disabled={isLoading}>
        <UserPlus size={18} aria-hidden />
        Invite
      </Button>
    </form>
  )
}
