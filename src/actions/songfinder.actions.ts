import { canViewSet, getSetId } from "@/lib/permissions";
import { getService } from "@/repositories/songfinder.repository";

export async function searchSongFinder(data: SongFinderAction) {
  try {
    if (data.serviceName == '') throw new Error("Service not found")

    const service = getService(data.serviceName)

    if (!service) throw new Error("Service not found")

    if (data.query != '' || data.artistName != '' || data.songName != '') {
      const songs = await service.search(data.query, data.songName, data.artistName);
      return songs
    }

    if (data.songSetPublicId) {
      const songSetId = await getSetId(data.songSetPublicId);
      if (!(await canViewSet(songSetId))) throw new Error("Access denied");

      const songs = await service.searchBySongSetId(songSetId);
      return songs
    }

    return []
  } catch (error) {
    throw error;
  }
}
