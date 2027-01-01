import { prisma } from '../lib/prisma';
import { SongSetService } from './songset.service';
import { convertDbSongToModel, convertType } from '../repositories/song.repository';
import { Prisma } from '@prisma/client';

export class SongService {
  constructor() { }

  async create(data: SongPostData): Promise<Song> {
    try {

      const newSong = await prisma.song.create({
        data: {
          songSetId: data.songSetId,
          anime: data.anime,
          artist: data.artist,
          name: data.name,
          link: data.link,
          imageUrl: data.imageUrl,
          type: convertType(data.type),
          copyright: data.copyright,
          pickedById: data.pickedById ? Number(data.pickedById) : undefined,
          createdAt: new Date()
        }
      })

      return convertDbSongToModel(newSong);
    } catch (error) {

      throw error;
    }
  }

  async createMultiple(data: SongPostData[]): Promise<Song[]> {
    try {
      const newSongs = await prisma.song.createMany({
        data: data.map(d => ({
          songSetId: d.songSetId,
          anime: d.anime,
          artist: d.artist,
          name: d.name,
          link: d.link,
          imageUrl: d.imageUrl,
          type: convertType(d.type || "SONG"),
          copyright: d.copyright,
          pickedById: d.pickedById ? Number(d.pickedById) : undefined,
          createdAt: new Date()
        }))
      })

      const songs = await prisma.song.findMany({
        include: {
          pickedBy: true
        },
        distinct: [
          'anime',
          'artist',
          'name',
          'link',
          'type'
        ],
        where: {
          songSetId: data[0].songSetId,
          anime: {in: data.map(d => d.anime)},
          artist: {in: data.map(d => d.artist)},
          name: {in: data.map(d => d.name)},
          link: {in: data.map(d => d.link)},
          type: {in: data.map(d => convertType(d.type || "SONG"))}
        },
        orderBy: {
          id: 'desc'
        }
      });

      return songs.map(convertDbSongToModel);

    } catch (error) {
      throw error;
    }
  }

  async update(data: SongPostData, id: number): Promise<Song> {
    try {
      const set = await prisma.song.update({
        where: {
          id: id
        },
        data: {
          songSetId: data.songSetId,
          anime: data.anime,
          artist: data.artist,
          name: data.name,
          link: data.link,
          imageUrl: data.imageUrl,
          pickedById: data.pickedById ? Number(data.pickedById) : undefined,
          type: convertType(data.type),
          copyright: data.copyright,
          updatedAt: new Date()
        }
      })

      return convertDbSongToModel(set);
    } catch (error) {
      throw error;
    }
  }

  // Com viewerId, traz só as músicas dos sets que esse usuário pode ver
  async getAll(filters: FiltersQuerySong, count: boolean = false, viewerId?: number): Promise<Song[] | number> {
    try {
      const where: Prisma.SongWhereInput = {
        ...(filters.name && {
          name: {
            contains: filters.name
          }
        }),
        ...(filters.anime && {
          anime: {
            contains: filters.anime
          }
        }),
        ...(filters.artist && {
          artist: {
            contains: filters.artist
          }
        }),
        ...(filters.type && {
          type: filters.type
        }),
        ...(filters.songSetId && {
          songSetId: filters.songSetId
        }),
        ...(filters.pickedById && {
          pickedById: filters.pickedById
        }),
        ...(viewerId !== undefined && {
          songSet: {
            deletedAt: null,
            OR: [
              { type: 'PUBLIC' },
              { userId: viewerId },
              { users: { some: { userId: viewerId } } }
            ]
          }
        }),
        deletedAt: null
      };

      let songs: Song[] | number;

      if(count){
        songs = await prisma.song.count({
          where: where
        });
      }else{
        const dbSongs = await prisma.song.findMany({
          where: where,
          skip: filters.offset,
          take: filters.limit,
          orderBy: {
            [filters.orderBy || 'createdAt']: filters.orderDirection || 'desc'
          }
        });

        songs = dbSongs.map(convertDbSongToModel);
      }

      if(!count){
        return songs as Song[];
      }

      return Number(songs);
    } catch (error) {
      throw error;
    }
  }

  async getAccess(id: number) {
    const songId = Number(id);
    if (!Number.isInteger(songId)) return null;

    return await prisma.song.findUnique({
      where: {
        id: songId,
        deletedAt: null
      },
      select: {
        songSetId: true,
        pickedById: true
      }
    });
  }

  async get(id: number): Promise<Song> {
    try {
      const set = await prisma.song.findUnique({
        where: {
          id: id,
          deletedAt: null
        }
      })

      return convertDbSongToModel(set)
    } catch (error) {
      throw error;
    }
  }

  async delete(id: number) {
    try {
      await prisma.song.update({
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