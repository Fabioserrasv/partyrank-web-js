import { z } from "zod";
import { validationKey } from "@/i18n/validation";

export const registerSchema = z.object({
  username: z.string(),
  password: z.string().min(8, validationKey("passwordMin8")),
  repassword: z.string(),
  // email: z.string().email(),
  // confirmEmail: z.string().email()
}).refine((data) => data.password === data.repassword, {
  message: validationKey("passwordsDontMatch"),
  path: ["repassword"]
});
// .refine((data) => data.email === data.confirmEmail, {
//   message: "Emails don't match",
//   path: ["confirmEmail"]
// });