import { convertDbUserToModel } from "./user.repository"

/*
  Convert a song from database to Song Model defined on src/models
*/
export function convertDbSongToModel(data: any): Song {
  return {
    id: data.id,
    songSet: data.songSet,
    anime: data.anime,
    artist: data.artist,
    name: data.name,
    link: data.link,
    imageUrl: data.imageUrl,
    type: data.type,
    copyright: data.copyright,
    scores: data.scores,
    pickedBy: data.pickedBy ? convertDbUserToModel(data.pickedBy) : undefined,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt
  }
}

/*
  Convert type of song from string to enum 
*/
export function convertType(type: string): SongType {
  enum SongType {
    SONG = "SONG",
    OPENING = "OPENING",
    ENDING = "ENDING",
    INSERT_SONG = "INSERT_SONG"
  }

  return type as SongType
}