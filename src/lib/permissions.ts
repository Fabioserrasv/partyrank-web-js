import { options } from "@/app/api/auth/[...nextauth]/options";
import { SongService } from "@/services/song.service";
import { SongSetService } from "@/services/songset.service";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

/*
  Regras de quem pode fazer o quê. Ficam nas actions porque elas atendem tanto
  os handlers quanto as rotas de API, e as duas podem ser chamadas por qualquer um.
*/
export class AccessDeniedError extends Error {
  constructor() {
    super("Access denied");
    this.name = "AccessDeniedError";
  }
}

export async function getSessionUser() {
  const session = await getServerSession(options);
  if (!session) throw new AccessDeniedError();

  return session.user;
}

type Viewer = { id: number; admin?: boolean };

function isManager(set: SongSetAccess, user: Viewer) {
  return set.userId === user.id || Boolean(user.admin);
}

// O dono participa do próprio set sem precisar de convite
function isParticipant(set: SongSetAccess, user: Viewer) {
  return set.userId === user.id
    || set.users.some(({ userId, accepted }) => accepted && userId === user.id);
}

// Um convite pendente já permite ver o set
function canView(set: SongSetAccess, user: Viewer) {
  return set.type === "PUBLIC"
    || isManager(set, user)
    || set.users.some(({ userId }) => userId === user.id);
}

async function getSetAccess(songSetId: number) {
  const set = await new SongSetService().getAccess(songSetId);
  if (!set) throw new AccessDeniedError();

  return set;
}

async function getSongAccess(songId: number) {
  const song = await new SongService().getAccess(songId);
  if (!song) throw new AccessDeniedError();

  return song;
}

// Converte o id público, o único que o navegador usa, no id interno
export async function getSetId(publicId: string) {
  const id = await new SongSetService().getIdByPublicId(publicId);
  if (id === null) throw new AccessDeniedError();

  return id;
}

export async function requireSelfOrAdmin(userId: number) {
  const user = await getSessionUser();
  if (user.id !== userId && !user.admin) throw new AccessDeniedError();
}

export async function canViewSet(songSetId: number) {
  const user = await getSessionUser();
  const set = await new SongSetService().getAccess(songSetId);

  return set !== null && canView(set, user);
}

export async function requireSetManager(songSetId: number) {
  const user = await getSessionUser();
  if (!isManager(await getSetAccess(songSetId), user)) throw new AccessDeniedError();
}

export async function requirePublicSet(songSetId: number) {
  const set = await getSetAccess(songSetId);
  if (set.type !== "PUBLIC") throw new AccessDeniedError();
}

// Participantes só adicionam músicas quando o set é "Picked by Participants"
export async function requireSongCreator(songSetId: number) {
  const user = await getSessionUser();
  const set = await getSetAccess(songSetId);
  const manager = isManager(set, user);

  if (!manager && !(set.pickSystem === "PICKED_BY_PARTICIPANTS" && isParticipant(set, user))) {
    throw new AccessDeniedError();
  }

  return { user, manager };
}

// O set vem da música gravada, e não do songSetId enviado, que poderia ser de outro set
export async function requireSongEditor(songId: number) {
  const song = await getSongAccess(songId);
  const { user, manager } = await requireSongCreator(song.songSetId);

  if (!manager && song.pickedById !== user.id) throw new AccessDeniedError();

  return { user, manager, songSetId: song.songSetId };
}

export async function requireSongManager(songId: number) {
  const song = await getSongAccess(songId);
  await requireSetManager(song.songSetId);
}

export async function requireSongViewer(songId: number) {
  const song = await getSongAccess(songId);
  if (!(await canViewSet(song.songSetId))) throw new AccessDeniedError();
}

export async function requireSongVoter(songId: number) {
  const user = await getSessionUser();
  const song = await getSongAccess(songId);
  if (!isParticipant(await getSetAccess(song.songSetId), user)) throw new AccessDeniedError();

  return user;
}

// Resposta das rotas de API quando a action falha
export function errorResponse(error: unknown) {
  if (error instanceof AccessDeniedError) {
    return NextResponse.json({ message: error.message }, { status: 403 });
  }

  return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
}
