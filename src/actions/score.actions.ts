import { ScoreRequest } from "@/app/api/score/request";
import { ScoreService } from "@/services/score.service";
import { getSessionUser, requireSongVoter, requireSongViewer } from "@/lib/permissions";

export async function createScore(score: ScorePost) {
  const validateScore = new ScoreRequest;
  const scoreService = new ScoreService;

  // Só o dono e quem aceitou o convite votam
  score.userId = (await requireSongVoter(score.songId)).id

  // Validating the score (must improve, searching for libraries)
  if (!validateScore.rules(score)) {
    throw new Error("Invalid data")
  }

  // Quem não pode sugerir o tempo sempre vota com 0
  if (!(await scoreService.canSuggestTime(score.songId, score.userId))) {
    score.videoTimeStamp = 0;
  }

  return await scoreService.create(score);
}


// Só olha as notas de quem está logado
export async function getScoreSuggestions(set: SongSet): Promise<Record<number, ScoreSuggestion>> {
  const user = await getSessionUser();

  return await new ScoreService().getSuggestions(set, user.id);
}

export async function getAllScoreFromSong(filters: FiltersQueryScore & { songId: number }): Promise<ResultScores> {
  const scoreService = new ScoreService;
  try {
    await requireSongViewer(filters.songId);
    const scores = await scoreService.getAllScoreFromSong(filters);
    const count = await scoreService.getAllScoreFromSong(filters, true);
    
    return {scores: scores as Score[], count: count as number}
  } catch (error) {
    throw error;
  }
}