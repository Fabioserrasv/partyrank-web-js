type ScorePost = {
  songId: number;
  userId: number;
  value: number;
  videoTimeStamp: number;
}

type Score = {
  id: number;
  songId: number;
  user: User;
  userId: number;
  value: number;
  videoTimeStamp: number;
  valid: number;
}

// Última nota que o usuário deu para a mesma música em outro party rank
type ScoreSuggestion = {
  value: number;
  songSetName: string;
}

type FiltersQueryScore = BaseFilters & {
  songId?: number;
  userId?: number;
}

type ResultScores = {
  scores: Score[];
  count: number;
}