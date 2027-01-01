import { options } from "@/app/api/auth/[...nextauth]/options";
import { SongSetRequest } from "@/app/api/song-sets/requests";
import { filterOnlyUserOn } from "@/repositories/songset.repository";
import { canViewSet, requirePublicSet, requireSetManager } from "@/lib/permissions";
import { SongSetService } from "@/services/songset.service";
import { getServerSession } from "next-auth";

export async function createSongSet(set: SongSetPostData) {
  const validateSongSet = new SongSetRequest;
  const setService = new SongSetService;

  if (!validateSongSet.rules(set)) {
    throw new Error("Invalid data")
  }

  try {
    const newSet = await setService.create(set);

    return newSet
  } catch (error) {
    throw error
  }
}

export async function updateSongSet(set: SongSetPostData, id: number) {
  const validateSongSet = new SongSetRequest;
  const setService = new SongSetService;

  if (!validateSongSet.rules(set)) {
    throw new Error("Invalid data")
  }

  try {
    // Só o dono do set ou um admin pode alterar as configurações
    await requireSetManager(id);

    const current = await setService.get(Number(id));
    if (!current) throw new Error("Song set not found");

    const newSet = await setService.update({ ...set, timeUserId: getTimeUserId(set, current) }, id);

    return newSet
  } catch (error) {
    throw error
  }
}

/*
  Define quem sugere o tempo: só existe no método "One Participant" e precisa participar do set.
  Retorna undefined (não altera) quando o método não foi enviado.
*/
function getTimeUserId(set: SongSetPostData, current: SongSet) {
  if (!set.timeMethod) return undefined;
  if (set.timeMethod !== "ONE_PARTICIPANT") return null;

  const isParticipant = current.user?.id === set.timeUserId
    || current.usersOn?.some(({ user, accepted }) => accepted && user.id === set.timeUserId);

  if (!set.timeUserId || !isParticipant) throw new Error("Invalid data");

  return set.timeUserId;
}

// Retorna null também quando o usuário não pode ver o set
export async function getSongSet(id: number) {
  const setService = new SongSetService;

  try {
    if (!(await canViewSet(id))) return null;

    const set = await setService.get(Number(id));

    return set;
  } catch (error) {
    throw error
  }
}

export async function getVideoExport(id: number, clipDuration: number) {
  const session = await getServerSession(options);
  const setService = new SongSetService;
  const set = await setService.get(Number(id));

  // Só o dono do set ou um admin pode gerar o resultado
  if (!session || !set || (set.user?.id != session.user.id && !session.user.admin)) {
    throw new Error("Access denied");
  }

  if (!Number.isInteger(clipDuration) || clipDuration < 3 || clipDuration > 300) {
    throw new Error("Invalid data");
  }

  return await setService.getVideoExport(Number(id), clipDuration);
}

export async function getAllSongSets(filters: FiltersQuerySongSet, loggedUserId: number): Promise<{sets: SongSet[], count: number}> {
  const setService = new SongSetService;
  try {
    const sets = await setService.getAll(filters, loggedUserId);
    const count = await setService.getAll(filters, loggedUserId, true);
    return {sets: sets as SongSet[], count: count as number}
  } catch (error) {
    throw error
  }
}

export async function getAllSongSetsHomePage(filters: FiltersQuerySongSet, loggedUserId: number): Promise<ResultSongSets> {
  const setService = new SongSetService;
  try {
    const sets = await setService.getAllPublic(filters, loggedUserId);
    const count = await setService.getAllPublic(filters, loggedUserId, true);
    
    return {sets: sets as SongSet[], count: count as number}
  } catch (error) {
    throw error
  }
}

export async function getAllMySongSetsPage(filters: FiltersQuerySongSet, loggedUserId: number): Promise<ResultSongSets> {
  const setService = new SongSetService;
  try {
    const sets = await setService.getAll(filters, loggedUserId);
    const count = await setService.getAll(filters, loggedUserId, true);

    return {sets: sets as SongSet[], count: count as number}
  } catch (error) {
    throw error
  }
}

export async function deleteSongSet(id: number) {
  try {
    const setService = new SongSetService;
    await requireSetManager(id);
    await setService.delete(id);
    return true;
  } catch (error) {
    throw error
  }
}

export async function inviteUserToPartyRank(songSetId: number, userId: number) {
  try {
    const setService = new SongSetService;
    await requireSetManager(songSetId);
    const response = await setService.inviteUser(songSetId, userId);

    return response
  } catch (error) {
    throw error;
  }
}

export async function getPendingInvites(userId: number): Promise<PendingInvite[]> {
  const setService = new SongSetService;
  return await setService.getPendingInvites(userId);
}

export async function answerUserToPartyRank(songSetId: number, userId: number, accept: boolean) {
  try {
    const setService = new SongSetService;
    const response = await setService.answerInvite(songSetId, userId, accept);

    return response
  } catch (error) {
    throw error;
  }
}

export async function joinPublicPartyRank(songSetId: number, userId: number) {
  try {
    const setService = new SongSetService;
    await requirePublicSet(songSetId);
    await setService.inviteUser(songSetId, userId);
    const response = await setService.answerInvite(songSetId, userId, true);

    return response
  } catch (error) {
    throw error;
  }
}

export async function leaveSongSet(songSetId: number, userId: number){
  try {
    const setService = new SongSetService;

    return await setService.leaveSongSet(songSetId, userId); 
  } catch (error) {
    throw error;
  }
}
