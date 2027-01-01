"use server"
import { answerUserToPartyRank, createSongSet, deleteSongSet, getAllSongSets, getAllSongSetsHomePage, getSongSet, getVideoExport, inviteUserToPartyRank, joinPublicPartyRank, leaveSongSet, updateSongSet } from "@/actions/songset.actions";
import { getUserByUsername } from "@/actions/user.actions";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { AccessDeniedError, getSessionUser, getSetId, requireSetManager } from "@/lib/permissions";
import { getServerSession } from "next-auth";

// Estas funções podem ser chamadas por qualquer um com qualquer parâmetro,
// por isso o usuário vem sempre da sessão e nunca do navegador
async function getSessionUserId(): Promise<number> {
  return (await getSessionUser()).id;
}

// Sem publicId, cria um set novo
export async function handleCreateSongSetFormSubmit(data: SongSetPostData, publicId?: string) {
  try {
    const set = publicId
      ? await updateSongSet(data, await getSetId(publicId))
      : await createSongSet({
        name: data.name,
        anilistLink: data.anilistLink
      });

    return { id: set.id, publicId: set.publicId };
  } catch (error) {
    throw error
  }
}

export async function handleUpdateSongSet(set: SongSetPostData, publicId: string) {
  try {
    const newSet = await updateSongSet(set, await getSetId(publicId));

    return newSet;
  } catch (error) {
    throw error
  }
}

// Retorna null quando o set não existe ou o usuário não pode ver
export async function handleGetSongSet(publicId: string) {
  try {
    return await getSongSet(await getSetId(publicId));
  } catch (error) {
    if (error instanceof AccessDeniedError) return null;
    throw error
  }
}

export async function handleGetVideoExport(publicId: string, clipDuration: number) {
  return await getVideoExport(await getSetId(publicId), clipDuration);
}

export async function handleGetAllSongSets(filters: FiltersQuerySongSet): Promise<ResultSongSets> {
  try {
    const sets = await getAllSongSets(filters, await getSessionUserId());

    return sets
  } catch (error) {
    throw error
  }
}

export async function handleGetHomeSongSets(filters: FiltersQuerySongSet): Promise<ResultSongSets> {
  try {
    const sets = await getAllSongSetsHomePage(filters, await getSessionUserId());

    return sets
  } catch (error) {
    throw error
  }
}

// Retorna quem foi convidado, ou null quando a pessoa não existe ou não aceita convites
export async function handleInviteUser(publicId: string, username: string): Promise<User | null> {
  try {
    const { id, username: savedUsername, animeList, imageUrl } = await getUserByUsername(username)
    const invited = await inviteUserToPartyRank(await getSetId(publicId), id)

    return invited ? { id, username: savedUsername, animeList, imageUrl } : null;
  } catch (error) {
    throw error;
  }
}

export async function handleDeleteSongSet(publicId: string) {
  try {
    return await deleteSongSet(await getSetId(publicId))
  } catch (error) {
    throw error;
  }
}


export async function handleAnswerInvite(publicId: string, accept: boolean) {
  try {
    return await answerUserToPartyRank(await getSetId(publicId), await getSessionUserId(), accept)

  } catch (error) {
    throw error;
  }
}

export async function handleRemoveUserFromSongSet(publicId: string, userId: number) {
  const songSetId = await getSetId(publicId);

  // Só o dono do set ou um admin pode remover participantes
  await requireSetManager(songSetId);

  return await answerUserToPartyRank(songSetId, userId, false);
}

export async function handleJoinPublicSongSet(publicId: string) {
  try {
    return await joinPublicPartyRank(await getSetId(publicId), await getSessionUserId());
  } catch (error) {
    throw error;
  }
}

export async function handleLeaveSongSet(publicId: string){
  try {
    return await leaveSongSet(await getSetId(publicId), await getSessionUserId());
  } catch (error) {
    throw error;
  }
}

export async function checkIsAllowed(publicId: string){
  try {
    const set = await handleGetSongSet(publicId);
    const session = await getServerSession(options);
    let allowed = false

    if (!set || !session) {
      return allowed
    };
  
    if (set.user?.id == session.user.id) {
      allowed = true;
    }
  
    if (!allowed) {
      set.usersOn?.map((relationUser) => {
        if (relationUser.user.id == session.user.id && relationUser.accepted) {
          allowed = true;
        }
      })
    }
    
    return allowed
  } catch (error) {
    throw error;
  }
}
