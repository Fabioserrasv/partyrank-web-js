import { z } from 'zod';
import { validationKey } from "@/i18n/validation";

export const changeUserInfoSchema = z.object({
  animelist: z.string(),
  username: z.string()
})

const MAX_FILE_SIZE = 5000000;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png"];
export const changeProfilePictureSchema = z.object({
  profileImage: z.any()
    .refine((files) => files?.length === 1, validationKey("imageRequired")) // if no file files?.length === 0, if file files?.length === 1
    .refine((files) => files?.[0]?.size <= MAX_FILE_SIZE, validationKey("imageTooBig")) // this should be greater than or equals (>=) not less that or equals (<=)
    .refine(
      (files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
      validationKey("imageType")
    ),
});

export const changePasswordSchema = z.object({
  oldPassword: z.string(),
  newPassword: z.string().min(6, validationKey("passwordMin6")),
  renewPassword: z.string().min(6, validationKey("passwordMin6")),
}).refine((data) => data.newPassword === data.renewPassword, {
  message: validationKey("passwordsDontMatch"),
  path: ["renewPassword"]
});