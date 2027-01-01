// SONG é o tipo padrão
type SongType =
  | 'SONG'
  | 'OPENING'
  | 'ENDING'
  | 'INSERT_SONG';

type UserLoginPost = {
  username: string,
  password: string
}

type SongPostData = {
  songSetId: number;
  anime: string;
  artist: string;
  name: string;
  link: string;
  imageUrl?: string;
  type: string;
  copyright?: boolean;
  pickedById?: number;
  pickedBy?: User;
}

type Song = {
  id: number;
  songSet: SongSet;
  anime: string;
  artist: string;
  name: string;
  link: string;
  imageUrl?: string;
  type: SongType;
  copyright?: boolean;
  scores: Score[];
  pickedBy?: User;
  pickedById?: number;
  meanScore?: number;
  worstScores?: Score[];
  bestScores?: Score[];
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

type FiltersQuerySong = BaseFilters & {
  name?: string;
  anime?: string;
  artist?: string;
  type?: SongType;
  songSetId?: number;
  pickedById?: number;
}

type ResultSongs = {
  songs: Song[];
  count: number;
}
