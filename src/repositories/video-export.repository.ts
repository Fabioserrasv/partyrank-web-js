import type { SongSetPickSystem } from "@prisma/client"
import { getUserImageUrlPath } from "@/lib/utils"

// Mude a versão sempre que o formato mudar: o Party Rank Video Generator recusa versões que não conhece
const VIDEO_EXPORT_VERSION = 2
const MAX_PARTICIPANTS = 32

type ExportUser = {
  id: number;
  username: string;
  imageUrl: string | null;
}

type ExportScore = {
  value: number;
  videoTimeStamp: number;
  user: ExportUser;
}

type ExportSong = {
  id: number;
  anime: string;
  artist: string;
  name: string;
  link: string;
  imageUrl: string | null;
  type: SongType;
  copyright: boolean;
  pickedById: number | null;
  pickedBy: ExportUser | null;
  scores: ExportScore[];
}

// Formato lido do banco em SongSetService.getVideoExport
export type ExportSongSet = {
  id: number;
  name: string;
  pickSystem: SongSetPickSystem;
  timeMethod: SongSetTimeMethod;
  timeUserId: number | null;
  users: { user: ExportUser }[];
  songs: ExportSong[];
}

/*
  Outputs everything the Party Rank Video Generator needs on a single object
*/
export function convertDbSetToVideoExport(set: ExportSongSet, clipDuration: number): VideoExportResult {
  const warnings: string[] = []
  const participants = new Map<number, ExportUser>()

  const songs = set.songs.flatMap((song) => {
    const picker = getPicker(set, song)
    const scores = getCountedScores(set, song)

    // Sem nenhuma nota não existe média, então a música não tem posição no ranking
    if (scores.length == 0) {
      warnings.push(`"${song.name}" has no votes and was left out.`)
      return []
    }

    const missing = set.users
      .filter(({ user }) => user.id != picker?.id && !scores.some(score => score.user.id == user.id))
      .map(({ user }) => user.username)

    if (missing.length > 0) {
      warnings.push(`"${song.name}" is missing votes from: ${missing.join(", ")}.`)
    }

    scores.forEach(({ user }) => participants.set(user.id, user))
    if (picker) participants.set(picker.id, picker)

    const start = getStartTime(set, song)

    return [{
      id: song.id,
      position: 0,
      type: song.type,
      anime: song.anime.trim(),
      name: song.name.trim(),
      artist: song.artist.trim(),
      average: getAverage(scores.map(score => score.value)),
      coverUrl: song.imageUrl?.trim() || null,
      // O gerador encurta ou silencia as músicas marcadas
      copyright: song.copyright,
      video: {
        url: song.link.trim(),
        start: start,
        end: start + clipDuration
      },
      pickedBy: picker?.id ?? null,
      scores: scores.map(score => ({ participantId: score.user.id, value: score.value }))
    }]
  })

  // O vídeo começa na pior média e termina no primeiro lugar
  songs.sort((a, b) => a.average - b.average || a.id - b.id)
  songs.forEach((song, index) => { song.position = songs.length - index })

  if (participants.size > MAX_PARTICIPANTS) {
    warnings.push(`The video supports up to ${MAX_PARTICIPANTS} participants, but this set has ${participants.size}.`)
  }

  return {
    data: {
      version: VIDEO_EXPORT_VERSION,
      songSetId: set.id,
      title: set.name.trim(),
      participants: Array.from(participants.values())
        .sort((a, b) => a.id - b.id)
        .map(user => ({
          id: user.id,
          name: user.username,
          imageUrl: getUserImageUrlPath(user.imageUrl)
        })),
      songs: songs
    },
    description: generateDescription(set),
    warnings: warnings
  }
}

function getPicker(set: ExportSongSet, song: ExportSong) {
  return set.pickSystem == "PICKED_BY_PARTICIPANTS" ? song.pickedBy : null
}

/*
  The participant who picked the song does not count on its average
*/
function getCountedScores(set: ExportSongSet, song: ExportSong) {
  const picker = getPicker(set, song)
  return song.scores.filter(score => score.user.id != picker?.id)
}

function getAverage(values: number[]) {
  return values.reduce((total, value) => total + value, 0) / values.length
}

/*
  Second where the clip starts, following the time method of the song set
*/
function getStartTime(set: ExportSongSet, song: ExportSong) {
  const getTimeFrom = (userId: number | null) =>
    song.scores.find(score => score.user.id == userId)?.videoTimeStamp

  if (set.timeMethod == "NO_ONE") return 0
  // Só conta o tempo de quem pode sugerir; os zeros dos demais distorceriam a média
  if (set.timeMethod == "ONE_PARTICIPANT") return getTimeFrom(set.timeUserId) ?? 0

  return getTimeFrom(song.pickedById)
    ?? Math.floor(getAverage(song.scores.map(score => score.videoTimeStamp)))
}

function generateDescription(set: ExportSongSet) {
  const stats = new Map<number, { username: string, values: number[], green: number, red: number }>()

  set.songs.forEach((song) => {
    const scores = getCountedScores(set, song)
    const values = scores.map(score => score.value)
    const best = Math.max(...values)
    const worst = Math.min(...values)

    scores.forEach(({ user, value }) => {
      const stat = stats.get(user.id) ?? { username: user.username, values: [], green: 0, red: 0 }

      stat.values.push(value)
      // Mesma regra das cores na imagem do gerador (image_generator.py): se todos empatarem, só conta green
      if (value === best) stat.green++
      else if (value === worst) stat.red++
      stats.set(user.id, stat)
    })
  })

  const users = Array.from(stats.values())
    .map(stat => ({ ...stat, average: getAverage(stat.values) }))
    .sort((a, b) => b.average - a.average)
    .map(stat => `${stat.username} (${stat.average.toFixed(2)}) - Green: ${stat.green}, Red: ${stat.red}`)

  // Ordem alfabética, para a descrição não dar spoiler das posições
  const songs = set.songs
    .map(song => `${song.anime.trim()} - ${song.name.trim()} by ${song.artist.trim()}`)
    .sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base", numeric: true }))

  return ["Stats:", ...users, "", "Songs Used:", "", ...songs].join("\n")
}
