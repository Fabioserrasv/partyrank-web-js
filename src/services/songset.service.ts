import { getServerSession } from 'next-auth';
import { prisma } from '../lib/prisma';
import { convertDbSetToModel } from '../repositories/songset.repository';
import { convertDbSetToVideoExport } from '../repositories/video-export.repository';
import { options } from '../app/api/auth/[...nextauth]/options';
import { UserService } from './user.service';
import { Prisma } from '@prisma/client';
export class SongSetService {
  constructor() { }

  async create(data: SongSetPostData): Promise<SongSet> {
    const session = await getServerSession(options);

    if (!session) throw new Error("No session");

    try {
      const newSet = await prisma.songSet.create({
        data: {
          name: data.name,
          anilistLink: data.anilistLink,
          userId: session?.user.id,
          createdAt: new Date()
        }
      })

      return await convertDbSetToModel(newSet);
    } catch (error) {
      throw error;
    }
  }

  async getAll(filters: FiltersQuerySongSet, loggedUserId?: number, count: boolean = false): Promise<SongSet[] | number> {
    try {
      const where: Prisma.SongSetWhereInput = {
        name: {
          contains: filters.name
        },
        user: {
          username: {
            contains: filters.creatorName
          }
        },
        status: filters.status,
        scoreSystem: filters.systemType,
        OR: [
          {
            users: {
              some: {
                user: {
                  id: loggedUserId
                },
                accepted: true
              }
            }
          },
          {
            user: {
              id: loggedUserId
            }
          }
        ],
        deletedAt: null
      };

      let sets: any;

      if(count){
        sets = await prisma.songSet.count({
          where: where
        });
      }else{
        sets = await prisma.songSet.findMany({
          include: {
            songs: {
              where: {
                deletedAt: null
              }
            },
            user: {
              select: {
                username: true,
                id: true,
                imageUrl: true
              }
            },
            users: {
              select: {
                accepted: true,
                user: {
                  select: {
                    id: true,
                    username: true,
                    animeList: true,
                    imageUrl: true
                  }
                }
              }
            }
          },
          where: where,
          skip: filters.offset,
          take: filters.limit,
          orderBy: {
            [filters.orderBy || 'createdAt']: filters.orderDirection || 'desc'
          }
        });
      }

      if(!count){
        sets = sets as SongSet[];
        const result = await Promise.all(sets.map(async (s:SongSet) => await convertDbSetToModel(s)));

        return result;
      }

      return Number(sets);
    } catch (error) {
      throw error;
    }
  }

  async getAllPublic(filters: FiltersQuerySongSet, loggedUserId: number, count: boolean = false): Promise<SongSet[] | number> {
    try {
      const where: Prisma.SongSetWhereInput = {
        name: {
          contains: filters.name
        },
        user: {
          username: {
            contains: filters.creatorName
          }
        },
        status: filters.status,
        scoreSystem: filters.systemType,
        type: 'PUBLIC',
        NOT: [
          {
            user: {
              id: loggedUserId
            }
          },
          {
            users: {
              some: {
                user: {
                  id: loggedUserId
                }
              }
            }
          }
        ],
        deletedAt: null
      };

      let sets: any;

      if(count){
        sets = await prisma.songSet.count({
          where: where
        });
      }else{
        sets = await prisma.songSet.findMany({
          include: {
            songs: {
              where: {
                deletedAt: null
              }
            },
            user: {
              select: {
                username: true,
                id: true
              }
            },
            users: {
              select: {
                accepted: true,
                user: {
                  select: {
                    id: true,
                    username: true,
                    animeList: true
                  }
                }
              }
            }
          },
          where: where,
          skip: filters.offset,
          take: filters.limit,
          orderBy: {
            [filters.orderBy || 'createdAt']: filters.orderDirection || 'desc'
          }
        });
      }

      if(!count){
        sets = sets as SongSet[];
        const result = await Promise.all(sets.map(async (s:SongSet) => await convertDbSetToModel(s)));

        return result;
      }

      return Number(sets);
    } catch (error) {
      throw error;
    }
  }

  async getIdByPublicId(publicId: string): Promise<number | null> {
    // O valor vem do navegador e pode ser qualquer coisa
    if (typeof publicId !== 'string') return null;

    const set = await prisma.songSet.findUnique({
      where: {
        publicId: publicId,
        deletedAt: null
      },
      select: { id: true }
    });

    return set?.id ?? null;
  }

  async getAccess(id: number): Promise<SongSetAccess | null> {
    const songSetId = Number(id);
    if (!Number.isInteger(songSetId)) return null;

    return await prisma.songSet.findUnique({
      where: {
        id: songSetId,
        deletedAt: null
      },
      select: {
        userId: true,
        type: true,
        pickSystem: true,
        users: {
          select: {
            userId: true,
            accepted: true
          }
        }
      }
    });
  }

  async get(id: number): Promise<SongSet | null> {
    try {
      if(Number.isNaN(id)) {
        return null;
      }
      
      const set = await prisma.songSet.findUnique({
        include: {
          songs: {
            where: {
              deletedAt: null
            },
            orderBy: {
              createdAt: 'asc',
            },
            include: {
              scores: {
                orderBy: {
                  userId: 'asc'
                },
                select: {
                  user: {
                    select: {
                      id: true,
                      username: true,
                      animeList: true
                    },
                  },
                  value: true,
                  videoTimeStamp: true
                }
              },
              pickedBy: {
                select: {
                  id: true,
                  username: true,
                  animeList: true
                }
              }
            }
          },
          user: {
            select: {
              id: true,
              username: true,
              animeList: true,
              imageUrl: true
            }
          },
          users: {
            select: {
              accepted: true,
              user: {
                select: {
                  id: true,
                  username: true,
                  animeList: true,
                  imageUrl: true
                }
              }
            }
          }
        },
        where: {
          id: id,
          deletedAt: null
        }
      })
      if (set !== null) {
        return await convertDbSetToModel(set)
      }
      return null
    } catch (error) {
      throw error;
    }
  }

  async getVideoExport(id: number, clipDuration: number): Promise<VideoExportResult | null> {
    const user = { select: { id: true, username: true, imageUrl: true } };

    const set = await prisma.songSet.findUnique({
      where: { id: id, deletedAt: null },
      include: {
        users: { where: { accepted: true }, select: { user: user } },
        songs: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'asc' },
          include: {
            pickedBy: user,
            scores: {
              where: { deletedAt: null },
              orderBy: { userId: 'asc' },
              select: { value: true, videoTimeStamp: true, user: user }
            }
          }
        }
      }
    });

    return set && convertDbSetToVideoExport(set, clipDuration);
  }

  async update(data: SongSetPostData, id: number): Promise<SongSet> {
    try {
      await prisma.songSet.update({
        where: {
          id: id
        },
        data: {
          name: data.name,
          anilistLink: data.anilistLink,
          status: data.status,
          type: data.type,
          scoreSystem: data.scoreSystem,
          pickSystem: data.pickSystem,
          timeMethod: data.timeMethod,
          timeUserId: data.timeUserId,
          updatedAt: new Date()
        }
      })

      // Relê o set completo: a tela usa os votos das músicas para contar os scores
      const set = await this.get(id);
      if (!set) throw new Error("Song set not found");

      return set;
    } catch (error) {
      throw error;
    }
  }

  async delete(id: number) {
    try {
      await prisma.songSet.update({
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

  async inviteUser(songSetId: number, userId: number): Promise<Boolean> {
    try {
      const userService = new UserService;
      const isAccepting = await userService.checkAcceptingInvite(userId);

      if (isAccepting) {
        await prisma.usersOnSongSet.create({
          data: {
            userId: userId,
            songSetId: songSetId
          }
        })
        return true
      }
      return false
    } catch (error) {
      throw error;
    }
  }

  async getPendingInvites(userId: number): Promise<PendingInvite[]> {
    const invites = await prisma.usersOnSongSet.findMany({
      where: {
        userId: userId,
        accepted: false,
        songSet: { deletedAt: null }
      },
      select: {
        songSet: {
          select: { publicId: true, name: true, user: { select: { username: true } } }
        }
      },
      orderBy: { songSetId: "desc" }
    });

    return invites.map(({ songSet }) => ({
      songSetPublicId: songSet.publicId,
      songSetName: songSet.name,
      hostName: songSet.user.username
    }));
  }

  async answerInvite(songSetId: number, userId: number, accept: boolean): Promise<Boolean> {
    try {
      if (accept) {
        await prisma.usersOnSongSet.update({
          where: {
            songSetId_userId: {
              songSetId: songSetId,
              userId: userId
            }
          },
          data: {
            accepted: true
          }
        })
      } else {
        await prisma.usersOnSongSet.delete({
          where: {
            songSetId_userId: {
              songSetId: songSetId,
              userId: userId
            }
          }
        })
      }
      return true
    } catch (error) {
      throw error;
    }
  }

  async leaveSongSet(songSetId: number, userId: number): Promise<Boolean> {
    try {
      await prisma.usersOnSongSet.delete({
        where: {
          songSetId_userId: {
            songSetId: songSetId,
            userId: userId
          }
        }
      })
      return true
    } catch (error) {
      throw error;
    }
  }
}
