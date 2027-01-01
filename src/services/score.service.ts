import { prisma } from '../lib/prisma';
import { convertDbScoreToModel } from '../repositories/score.repository';
import { Prisma } from '@prisma/client';
import { canSuggestTime, getSongKey } from '../lib/utils';

export class ScoreService {
  constructor() { }

  private async checkIfScoreExists(songId: number, userId: number) : Promise<boolean>{
    const score = await prisma.score.findMany({
      where: {
        songId: songId,
        userId: userId,
        deletedAt: null
      }
    });
    
    if (score.length > 0) return true;

    return false;
  }

  async canSuggestTime(songId: number, userId: number): Promise<boolean> {
    const song = await prisma.song.findUnique({
      where: { id: songId },
      select: { songSet: { select: { timeMethod: true, timeUserId: true } } }
    });

    return song !== null && canSuggestTime(song.songSet, userId);
  }

  /*
    Procura, para cada música do set, a última nota que o usuário deu à mesma
    música em outro party rank. O retorno usa o id da música do set como chave.
  */
  async getSuggestions(set: SongSet, userId: number): Promise<Record<number, ScoreSuggestion>> {
    const scores = await prisma.score.findMany({
      where: {
        userId: userId,
        deletedAt: null,
        song: {
          deletedAt: null,
          songSetId: { not: set.id },
          songSet: { deletedAt: null }
        }
      },
      select: {
        value: true,
        createdAt: true,
        updatedAt: true,
        song: {
          select: { artist: true, name: true, songSet: { select: { name: true } } }
        }
      }
    });

    const latestScores = new Map<string, { date: number, suggestion: ScoreSuggestion }>();

    for (const { value, createdAt, updatedAt, song } of scores) {
      const key = getSongKey(song);
      const date = (updatedAt ?? createdAt)?.getTime() ?? 0;
      const latest = latestScores.get(key);

      if (!latest || date > latest.date) {
        latestScores.set(key, { date, suggestion: { value, songSetName: song.songSet.name } });
      }
    }

    const suggestions: Record<number, ScoreSuggestion> = {};

    for (const song of set.songs) {
      const latest = latestScores.get(getSongKey(song));
      if (latest) suggestions[song.id] = latest.suggestion;
    }

    return suggestions;
  }

  async create(data: ScorePost): Promise<Score> {
    try {
      if (await this.checkIfScoreExists(data.songId, data.userId)){
        const score = await this.getScoreBySongAndUser(data.songId, data.userId);
        return await this.update(data, score.id);
      }

      const newScore = await prisma.score.create({
        data: {
          songId: data.songId,
          userId: data.userId, // LOGGED USER
          value: data.value,
          videoTimeStamp: data.videoTimeStamp,
          valid: 1,
          createdAt: new Date()
        }
      })

      return convertDbScoreToModel(newScore);
    } catch (error) {
      throw error;
    }
  }

  async update(data: ScorePost, id: number): Promise<Score> {
    try {
      const set = await prisma.score.update({
        where: {
          id: id
        },
        data: {
          songId: data.songId,
          userId: data.userId, // LOGGED USER
          value: data.value,
          videoTimeStamp: data.videoTimeStamp,
          valid: 1,
          updatedAt: new Date()
        }
      })

      return convertDbScoreToModel(set);
    } catch (error) {
      throw error;
    }
  }

  async getScoreBySongAndUser(songId: number, userId: number) : Promise<Score> {
    try {
      const songs = await prisma.score.findMany({
        where: {
          songId: songId,
          userId: userId,
          deletedAt: null
        }
      });

      return songs.map(convertDbScoreToModel)[0];
    } catch (error) {
      throw error;
    }
  }

  async getAllScoreFromSong(filters: FiltersQueryScore, count: boolean = false): Promise<Score[] | number> {
    try {
      const where: Prisma.ScoreWhereInput = {
        ...(filters.songId && {
          songId: filters.songId
        }),
        ...(filters.userId && {
          userId: filters.userId
        }),
        deletedAt: null
      };

      let scores: Score[] | number;

      if(count){
        scores = await prisma.score.count({
          where: where
        });
      }else{
        const dbScores = await prisma.score.findMany({
          where: where,
          skip: filters.offset,
          take: filters.limit,
          orderBy: {
            [filters.orderBy || 'createdAt']: filters.orderDirection || 'desc'
          }
        });

        scores = dbScores.map(convertDbScoreToModel);
      }

      if(!count){
        return scores as Score[];
      }

      return Number(scores);
    } catch (error) {
      throw error;
    }
  }

  async delete(id: number) {
    try {
      await prisma.score.update({
        where: {
          id: id
        },
        data: {
          deletedAt: new Date()
        }
      })

    } catch (error) {
      throw error;
    }
  }
}