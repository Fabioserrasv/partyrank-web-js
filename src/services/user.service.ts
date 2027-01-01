import { NextResponse } from 'next/server';
import { prisma } from '../lib/prisma';
import { compareSync, hashSync } from "bcrypt-ts";
import { getServerSession } from 'next-auth';
import { options } from '@/app/api/auth/[...nextauth]/options';
import { convertDbUserToModel, convertDbUserToRanking } from '@/repositories/user.repository';
import { Prisma } from '@prisma/client';


export class UserException extends Error { };

export class UserService {
  SALT = 12
  constructor() { }

  async create(data: UserPostData): Promise<User> {
    try {
      const newUser = await prisma.user.create({
        data: {
          username: data.username,
          password: hashSync(data.password, this.SALT),
          animeList: data.animeList,
          admin: false,
          createdAt: new Date()
        }
      })

      return convertDbUserToModel(newUser);
    } catch (error) {
      throw error;
    }
  }

  async updateProfilePicture(imageUrl: string, userId: number) {
    try {
      await prisma.user.update({
        where: {
          id: userId
        },
        data: {
          imageUrl: imageUrl,
          updatedAt: new Date()
        }
      })

      return NextResponse.json({})
    } catch (error) {
      return NextResponse.json({
        "message": "Error updating profile picture"
      }, { status: 400 })
    }
  }

  async update(data: UserUpdateData, id: number): Promise<User> {
    try {
      const user = await prisma.user.update({
        where: {
          id: id
        },
        data: {
          username: data.username,
          animeList: data.animeList,
          updatedAt: new Date()
        }
      })

      return convertDbUserToModel(user);
    } catch (e) {
      throw e
    }
  }

  async removeUser(userId: number) {
    await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async getAllUsers(filters: FiltersQueryUser, count: boolean = false): Promise<User[] | number> {
    try {
      const where: Prisma.UserWhereInput = {
        ...(filters.username && {
          username: {
            contains: filters.username
          }
        }),
        deletedAt: null
      };

      let users: User[] | number;

      if(count){
        users = await prisma.user.count({
          where: where
        });
      }else{
        const dbUsers = await prisma.user.findMany({
          include: {
            scores: true
          },
          where: where,
          skip: filters.offset,
          take: filters.limit,
          orderBy: {
            [filters.orderBy || 'createdAt']: filters.orderDirection || 'desc'
          }
        });

        users = dbUsers.map(convertDbUserToModel);
      }

      if(!count){
        return users as User[];
      }

      return Number(users);
    } catch (error) {
      throw error;
    }
  }

  // Quem participou de mais party ranks vem primeiro; no empate, ordem alfabética
  async getRanking(): Promise<UserRanking[]> {
    const users = await prisma.user.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        username: true,
        imageUrl: true,
        scores: {
          select: {
            value: true,
            deletedAt: true,
            song: {
              select: {
                songSetId: true,
                deletedAt: true,
                songSet: { select: { deletedAt: true } }
              }
            }
          }
        },
        SongSetsOn: {
          where: { accepted: true, songSet: { deletedAt: null } },
          select: { songSetId: true }
        }
      }
    });

    return users
      .map(convertDbUserToRanking)
      .sort((a, b) => b.participations - a.participations || a.username.localeCompare(b.username));
  }

  async getUser(id: number): Promise<User> {
    try {
      const user = await prisma.user.findUnique({
        where: {
          id: id,
          deletedAt: null
        },
        include:{
          SongSetsOn: {
            where: { songSet: { deletedAt: null } },
            select: {
              accepted: true,
              songSet: {
                select: {
                  id: true,
                  publicId: true,
                  name: true,
                  user: {
                    select: {
                      username: true
                    }
                  }
                }
              }
            }
          }
        }
      })

      return convertDbUserToModel(user)
    } catch (error) {
      throw error;
    }
  }

  async getUserByUsername(username: string): Promise<User> {
    try {
      const user = await prisma.user.findUnique({
        where: {
          username: username,
          deletedAt: null
        }
      })

      return convertDbUserToModel(user)
    } catch (error) {
      throw error;
    }
  }

  async login(userLogin: UserLoginPost) {
    try {
      const user = await prisma.user.findMany({
        include: {
          scores: true
        },
        where: {
          username: userLogin.username,
          deletedAt: null
        }
      })

      if (user.length > 0) {
        if (compareSync(userLogin.password, user[0].password as string)) {
          return convertDbUserToModel(user[0])
        } else {
          return null
        }
      }

      return null
    } catch (error) {
      throw error;
    }
  }

  async getSessionUserAverage(): Promise<number> {
    try {
      const session = await getServerSession(options);
      if (!session?.user) return 0;

      const user = await prisma.user.findUnique({
        include: {
          scores: true
        },
        where: {
          id: session.user.id,
          deletedAt: null
        }
      })

      let average = 0

      if (user?.scores) {
        let sum = user.scores.map(score => score.value)
        average = (sum.reduce((a, b) => a + b, 0) / sum.length)
      }

      return average
    } catch (error) {
      throw error;
    }
  }

  async updatePassword({ oldPass, newPass }: ChangePasswordType, id: number): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: {
          id: id,
          deletedAt: null
        }
      })

      if (compareSync(oldPass, user?.password!)) {
        await prisma.user.update({
          where: {
            id: id
          },
          data: {
            password: hashSync(newPass, this.SALT),
            updatedAt: new Date()
          }
        })
        return true
      }

      return false
    } catch (e) {
      throw e
    }
  }

  async checkAcceptingInvite(userId: number) : Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: {
          id: userId,
          deletedAt: null
        }
      })

      return user?.acceptingInvite || false
    } catch (error) {
      throw error;
    }
  }
}
