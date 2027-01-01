import { convertDbSongToModel } from "./song.repository"

/*
  Convert relation of User x SongSet to Model defined on src/models
*/
function convertDbUsersOn(data: any): UserOn {
  return {
    songSet: data,
    accepted: data.accepted,
    user: data.user,
    imageUrl: data.imageUrl
  }
}

/*
  Convert a songset type to string
*/
export function convertSongSetTypeToString(type: SongSetType): string {
  const convertedText = {
    "PRIVATE": "Private",
    "PUBLIC": "Public"
  }

  return convertedText[type]
}

export function filterOnlyUserOn(songSets: SongSet[], user: User) {

  let creator = songSets.filter(song => song.user?.id == user.id)
  let filtered = songSets.filter((songSet) => {
    let isOn = false
    songSet.usersOn?.map((relation) => {
      if (relation.user.id == user.id) {
        isOn = true;
      }
    })
    if (isOn) {
      return songSet
    }
  })

  return [...creator, ...filtered]
}

/*
  Convert a songset score system to string
*/
export function convertSongSetScoreSystemToString(type: SongSetScoreSystemType): string {
  const convertedText = {
    "RANKING": "Ranking",
    "SCORING": "Scoring",
    "SCORING_AVERAGE": "Scoring"
  }

  return convertedText[type]
}

/*
  Convert a songset from database to SongSet Model defined on src/models
*/
export async function convertDbSetToModel(data: any): Promise<SongSet> {
  return {
    id: data.id,
    publicId: data.publicId,
    name: data.name,
    anilistLink: data.anilistLink,
    user: data.user,
    type: data.type,
    status: data.status,
    songs: data.songs !== undefined && data.songs.length > 0 ? data.songs.map(convertDbSongToModel) : [],
    usersOn: data.users !== undefined && data.users.length > 0 ? data.users.map(convertDbUsersOn) : [],
    scoreSystem: data.scoreSystem,
    pickSystem: data.pickSystem,
    timeMethod: data.timeMethod,
    timeUserId: data.timeUserId,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt
  }
}
