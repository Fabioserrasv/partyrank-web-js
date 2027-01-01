type SongSetPostData = {
  name: string;
  anilistLink?: string;
  status?: SongSetStatus;
  type?: SongSetType;
  scoreSystem?: SongSetScoreSystemType;
  pickSystem?: SongSetPickSystem;
  timeMethod?: SongSetTimeMethod;
  timeUserId?: number | null;
}

type SongSetStatus = "RECRUITING" | "ON_GOING" | "PROCESSING" | "FINISHED" | "PAUSED"
type SongSetType = "PRIVATE" | "PUBLIC"
type SongSetScoreSystemType = "RANKING" | "SCORING" | "SCORING_AVERAGE"
type SongSetPickSystem = "HOST" | "PICKED_BY_PARTICIPANTS"
type SongSetTimeMethod = "ALL_PARTICIPANTS" | "ONE_PARTICIPANT" | "NO_ONE"

type SongSet = {
  id: number;
  // Identifica o set nas URLs e nas chamadas do navegador; vazio enquanto o set não foi criado
  publicId: string;
  name: string;
  anilistLink: string;
  coverImage?: string;
  songs: Song[];
  type: SongSetType;
  status: SongSetStatus;
  scoreSystem: SongSetScoreSystemType;
  pickSystem: SongSetPickSystem;
  timeMethod: SongSetTimeMethod;
  timeUserId?: number | null;
  user?: User;
  usersOn?: UserOn[];
  createdAt?: Date;
  updatedAt?: Date;
}

// O mínimo de um set para decidir quem tem permissão
type SongSetAccess = {
  userId: number;
  type: SongSetType;
  pickSystem: SongSetPickSystem;
  users: Array<{
    userId: number;
    accepted: boolean;
  }>;
}

type UserOn ={
  songSet: SongSet;
  user: User;
  accepted: boolean;
  imageUrl?: string;
}

// JSON único lido pelo Party Rank Video Generator (entities/party_rank.py); mude os dois juntos
type VideoExport = {
  version: number;
  songSetId: number;
  title: string;
  participants: VideoExportParticipant[];
  songs: VideoExportSong[];
}

type VideoExportParticipant = {
  id: number;
  name: string;
  imageUrl: string;
}

type VideoExportSong = {
  id: number;
  position: number;
  type: SongType;
  anime: string;
  name: string;
  artist: string;
  average: number;
  coverUrl: string | null;
  copyright: boolean;
  video: {
    url: string;
    start: number;
    end: number;
  };
  pickedBy: number | null;
  scores: Array<{
    participantId: number;
    value: number;
  }>;
}

// O texto de cada aviso fica nas traduções
type VideoExportWarning =
  | { type: "noVotes"; song: string }
  | { type: "missingVotes"; song: string; users: string[] }
  | { type: "tooManyParticipants"; max: number; count: number }

type VideoExportResult = {
  data: VideoExport;
  description: string;
  warnings: VideoExportWarning[];
}

type FiltersQuerySongSet = BaseFilters & {
  name?: string;
  creatorName?: string;
  status?: SongSetStatus;
  systemType?: SongSetScoreSystemType;
} 

type ResultSongSets = {
  sets?: SongSet[];
  count?: number;
}

type PendingInvite = {
  songSetPublicId: string;
  songSetName: string;
  hostName: string;
}
