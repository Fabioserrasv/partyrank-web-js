import { SongRequest } from "@/app/api/song/request";
import { SongService } from "@/services/song.service";
import { convertToEmbedLink } from "@/lib/utils";
import { getSessionUser, requireSongCreator, requireSongEditor, requireSongManager, requireSongViewer } from "@/lib/permissions";

function withEmbedLink(song: SongPostData): SongPostData {
  return { ...song, link: convertToEmbedLink(song.link) };
}

/*
  O dono escolhe quem indicou a música; um participante sempre indica em nome próprio
*/
function getPickedById(song: SongPostData, { user, manager }: { user: { id: number }, manager: boolean }) {
  return manager ? song.pickedById ?? song.pickedBy?.id : user.id;
}

export async function createSong(song: SongPostData) {
  try {
    const creator = await requireSongCreator(song.songSetId);
    const validateSong = new SongRequest;
    const songService = new SongService;
    // Validating the song (must improve, searching for libraries)
    if (!validateSong.rules(song)) {
      throw new Error("Invalid data")
    }

    return await songService.create({ ...withEmbedLink(song), pickedById: getPickedById(song, creator) });
  } catch (error) {
    throw error
  }
}

export async function createMultipleSongs(songs: SongPostData[]) {
  const songService = new SongService;
  try {
    const songSetId = songs[0]?.songSetId;

    // A permissão é conferida em um set só, então todas precisam ser dele
    if (!songSetId || songs.some(song => song.songSetId !== songSetId)) {
      throw new Error("Invalid data")
    }

    const creator = await requireSongCreator(songSetId);
    const newSongs = await songService.createMultiple(songs.map(song => ({
      ...withEmbedLink(song),
      pickedById: getPickedById(song, creator)
    })));
    return newSongs;
  } catch (error) {
    throw error;
  }
}

export async function getSong(id: number) {
  const songService = new SongService;
  try {
    await requireSongViewer(id);
    const song = await songService.get(id);

    return song
  } catch (error) {
    throw error
  }
}

export async function getAllSongs(filters: FiltersQuerySong): Promise<ResultSongs> {
  const songService = new SongService;
  try {
    const user = await getSessionUser();
    const viewerId = user.admin ? undefined : user.id;
    const songs = await songService.getAll(filters, false, viewerId);
    const count = await songService.getAll(filters, true, viewerId);
    
    return {songs: songs as Song[], count: count as number}
  } catch (error) {
    throw error
  }
}

export async function updateSong(song: SongPostData, id: number) {
  try {
    const editor = await requireSongEditor(id);
    const validateSong = new SongRequest;
    const songService = new SongService;
    // Validating the song (must improve, searching for libraries)
    if (!validateSong.rules(song)) {
      throw new Error("Invalid data")
    }
    return await songService.update({
      ...withEmbedLink(song),
      songSetId: editor.songSetId,
      pickedById: getPickedById(song, editor)
    }, id);
  } catch (error) {
    throw error
  }
}

export async function deleteSong(id: number) {
  try {
    const songService = new SongService;
    await requireSongManager(id);
    await songService.delete(id);
    return true;
  } catch (error) {
    throw error
  }
}