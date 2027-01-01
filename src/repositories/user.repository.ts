export const PROFILE_PICTURE_PERMITED_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png"
]

/*
  Convert relation of User x SongSet to Model defined on src/models
*/
function convertDbUsersOn(data: any): UserOn{
  return {
    songSet: data.songSet,
    accepted: data.accepted,
    user: data.username
  }
}

/*
  Convert a user from database to User Model defined on src/models
*/
export function convertDbUserToModel(dbUser: any): User {
  if (dbUser == null || dbUser == undefined) return {
    id: -1,
    username: "",
    animeList: "",
    average: 0,
    admin: false,
    scores: [],
    invites: [],
    imageUrl: ""
  };
  return {
    id: dbUser.id || 0,
    username: dbUser.username,
    animeList: dbUser.animeList,
    average: calculateAverage(dbUser.scores),
    admin: dbUser.admin,
    scores: dbUser.scores,
    invites: dbUser.SongSetsOn && dbUser.SongSetsOn.length > 0 ? dbUser.SongSetsOn.map(convertDbUsersOn) : [],
    imageUrl: dbUser.imageUrl
  }
}

type DbUserRanking = {
  id: number;
  username: string;
  imageUrl: string | null;
  scores: { value: number, deletedAt: Date | null, song: { songSetId: number, deletedAt: Date | null, songSet: { deletedAt: Date | null } } }[];
  SongSetsOn: { songSetId: number }[];
}

/*
  Conta cada party rank uma vez só, tenha a pessoa votado, aceitado o convite ou os dois.
  O dono do set entra na conta quando vota.
*/
export function convertDbUserToRanking(dbUser: DbUserRanking): UserRanking {
  const voted = dbUser.scores
    .filter(({ deletedAt, song }) => !deletedAt && !song.deletedAt && !song.songSet.deletedAt)
    .map(({ song }) => song.songSetId);
  const joined = dbUser.SongSetsOn.map(({ songSetId }) => songSetId);

  return {
    id: dbUser.id,
    username: dbUser.username,
    imageUrl: dbUser.imageUrl,
    average: calculateAverage(dbUser.scores),
    participations: new Set([...voted, ...joined]).size
  }
}

function calculateAverage(scores: { value: number }[]): number {
  if(scores == null || scores == undefined || scores.length === 0) return 0;
  const avg = scores.map(score => score.value).reduce((acc: number, score: number) => acc + score, 0) / scores.length;
  if(isNaN(avg)) return 0;
  return Number(avg.toFixed(2));
}