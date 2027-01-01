import { z } from 'zod';
import { validationKey } from "@/i18n/validation";
import { convertToEmbedLink } from '@/lib/utils';

export const scoreVoteSchema = z.object({
  score: z.string().pipe(z.coerce.number(validationKey("invalidNumber"))),
  timeStamp: z.string().pipe(z.coerce.number(validationKey("invalidNumber")))
})

export const createSongSetSchema = z.object({
  name: z.string(),
  anilistLink: z.string().optional()
})

export const addSongSchema = z.object({
  anime: z.string().min(1, "*"),
  artist: z.string().min(1, "*"),
  name: z.string().min(1, "*"),
  link: z.string().min(1, "*").transform(convertToEmbedLink),
  imageUrl: z.nullable(z.string()).optional(),
  type: z.string().min(1, "*"),
  copyright: z.boolean().optional(),
  pickedById: z.coerce.string().optional()
})

export const songFinderSchema = z.object({
  query: z.string(),
  songName: z.string().optional(),
  artistName: z.string().optional(),
  serviceName: z.string().optional(),
})

export const inviteUserSchema = z.object({
  username: z.string().min(1, validationKey("required"))
})
