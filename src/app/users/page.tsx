import { getTranslations } from "next-intl/server";
import { getUsersRanking } from "@/actions/user.actions";
import './user.scss';
import { UsersTable } from './components/UsersTable';

export const dynamic = 'force-dynamic';

export default async function Users() {
  const t = await getTranslations();
  const users = await getUsersRanking();

  return (
    <div className="users-page">
      <h3>{t("users.title")}</h3>
      <UsersTable users={users} />
    </div>
  )
}
