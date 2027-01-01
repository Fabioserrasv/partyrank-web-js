"use server"
import { cookies } from "next/headers";
import { isLocale, localeCookie, type Locale } from "@/i18n/config";

const ONE_YEAR = 60 * 60 * 24 * 365;

// Gravar o cookie já faz o Next renderizar a página de novo no idioma escolhido
export async function handleChangeLocale(locale: Locale) {
  if (!isLocale(locale)) throw new Error("Invalid locale");

  (await cookies()).set(localeCookie, locale, {
    path: "/",
    maxAge: ONE_YEAR,
    sameSite: "lax"
  });
}
