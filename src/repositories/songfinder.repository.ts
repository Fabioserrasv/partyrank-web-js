import { similarity } from "@/lib/similiarity";
import { AnimeThemesService } from "../app/api/song-finder/services/AnimeThemes.service";
import { AnisongDBService } from "@/app/api/song-finder/services/AnisongDB.service";
export { convertType } from "./songfinder.utils";

/*
  Check if API responses types of songs are supported
*/
function checkTypeEqual(a: string, b: string) {
  // O tipo padrão não diz se é abertura ou encerramento, então vale qualquer um
  if (a === "SONG") return true;
  if (a === "OPENING" && (b === "OP" || b.includes("Opening"))) return true;
  if (a === "ENDING" && b === "ED" || b.includes("Ending")) return true;
  return false;
}

/*
  Convert type of song from string to enum 
*/
// convertType is defined in ./songfinder.utils and re-exported above

export function getMostPossibleSong(songWebs: SongWeb[], songDb: Song) {
  let result: SongWeb | null = null
  songWebs.forEach((songW) => {
    if (result != null) return;
    let animeNamePercentage = similarity(songW.anime, songDb.anime)
    if (animeNamePercentage > 0.2) {
      if (checkTypeEqual(songDb.type, songW.type)) {
        let titlePercentage = similarity(songDb.name, songW.title)
        if (titlePercentage > 0.40) {
          result = songW
        }
      }
    }
  })
  return result;
}

export function generateSongFinderFolder(): string {
  let today = new Date();
  let dd = String(today.getDate()).padStart(2, '0');
  let mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
  let yyyy = today.getFullYear();

  let x = dd + '' + mm + '' + yyyy;

  return String(Math.floor(Math.random() * 900) + 'song_finder_' + x)
}

export function getService(name: string) {
  let service: SongFinderContract | null

  switch (name) {
    case "animethemes":
      service = new AnimeThemesService(generateSongFinderFolder());
      break;
    case "anisongdb":
      service = new AnisongDBService(generateSongFinderFolder());
      break;
    default:
      service = null;
      break;
  }

  return service;
}