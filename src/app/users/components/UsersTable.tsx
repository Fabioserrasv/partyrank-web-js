'use client'
import { useTranslations } from "next-intl";
import { ProfilePicture } from "@/components/profile-picture";
import { ChartNoAxesColumn, ListMusic } from 'lucide-react';
import Pagination from 'react-bootstrap/Pagination';
import { useState } from 'react';
import './user-table.scss';

type UsersTableProps = {
  users: UserRanking[];
  itemsPerPage?: number;
}

export function UsersTable({ users, itemsPerPage = 10 }: UsersTableProps) {
  const t = useTranslations();
  const [page, setPage] = useState(0);
  const pageCount = Math.ceil(users.length / itemsPerPage);
  const offset = page * itemsPerPage;

  if (users.length === 0) {
    return <p className="users-empty">{t("users.empty")}</p>;
  }

  return (
    <>
      <ol className="users-list" start={offset + 1}>
        {users.slice(offset, offset + itemsPerPage).map((user, index) => {
          const position = offset + index + 1;

          return (
            <li className="user-row" key={user.id}>
              <span className={`position ${position <= 3 ? 'top' : ''}`}>{position}</span>
              <ProfilePicture className="photo" userId={user.id} imageUrl={user.imageUrl} width={52} height={52} alt="" />
              <span className="username">{user.username}</span>
              <div className="stat participations">
                <ListMusic size={20} aria-hidden />
                <span>{t.rich("users.participations", { count: user.participations, b: (chunks) => <b>{chunks}</b> })}</span>
              </div>
              <div className="stat average">
                <ChartNoAxesColumn size={20} aria-hidden />
                <span>{t.rich("users.average", { value: String(user.average), b: (chunks) => <b>{chunks}</b> })}</span>
              </div>
            </li>
          );
        })}
      </ol>
      {pageCount > 1 && (
        <div className='d-flex justify-content-center'>
          <Pagination>
            {Array.from({ length: pageCount }, (_, index) => (
              <Pagination.Item key={index} active={index === page} onClick={() => setPage(index)}>
                {index + 1}
              </Pagination.Item>
            ))}
          </Pagination>
        </div>
      )}
    </>
  )
}
