import './createSongSet.scss';
import { ClientCreateSongPage } from "./clientPage";
import { handleGetSongSet } from "@/handlers/songset.handlers";
import { getServerSession } from 'next-auth';
import { options } from '@/app/api/auth/[...nextauth]/options';
import { redirect } from 'next/navigation';
import { getAllServices } from '@/actions/song-service.actions';

type CreateSongSetProps = {
  params: Promise<{
    // Id público do set, ou "0" para criar um novo
    id: string;
  }>
}

export default async function CreateSongSet({ params }: CreateSongSetProps) {
  const { id } = await params;
  const isNew = id === "0";
  const set = isNew ? null : await handleGetSongSet(id);
  const services = await getAllServices();
  const session = await getServerSession(options)
  const user = session?.user
  if (session == null || user == undefined) redirect("/songsets");

  // O set não existe ou o usuário não pode ver
  if (!isNew && !set) redirect("/songsets?error=not_allowed");

  return (
    <div className="createSongSetPage">
      <ClientCreateSongPage
        dbSet={set}
        user={user}
        services={services}
      />
    </div>
  )
}