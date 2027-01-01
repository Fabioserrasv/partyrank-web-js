import "./profile.scss";
import { getServerSession } from "next-auth";
import { ChangeUserInfoForm } from "./forms/changeUserInfoForm";
import { options } from "../api/auth/[...nextauth]/options";
import { ChangePasswordModal } from "./forms/changePasswordModal";
import {
  handleGetUser,
  handleUpdatePasswordForm,
  handleUpdateUserInfoForm,
} from "@/handlers/user.handlers";
import { InvitesSection } from "./invitesSection";
import { getUserImageUrlPath } from "@/lib/utils";
import ChangeProfilePictureForm from "./forms/changeProfilePictureForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Profile() {
  const session = await getServerSession(options);
  const user = session?.user!;

  const dbUser = await handleGetUser(user.id);

  return (
    <div className="profilePage">
      <div className="userCard">
        <ChangeProfilePictureForm user={dbUser} />

        <ChangeUserInfoForm user={dbUser} />

        <div className="passwordSection">
          <ChangePasswordModal id={dbUser.id} />
        </div>
      </div>
      <InvitesSection dbUser={dbUser} />
    </div>
  );
}
