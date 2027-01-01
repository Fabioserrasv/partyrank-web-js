import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import type { Messages } from "next-intl";
import { defaultLocale, getBrowserLocale, isLocale, localeCookie, type Locale } from "./config";

// O tipo faz o type-check acusar uma chave que exista no inglês e falte em outro idioma
const loadMessages: Record<Locale, () => Promise<{ default: Messages }>> = {
  "en": () => import("../../messages/en.json"),
  "pt-BR": () => import("../../messages/pt-BR.json")
};

type MessageTree = { [key: string]: string | MessageTree };

// Completa com o inglês o que faltar na tradução
function mergeMessages(base: MessageTree, translation: MessageTree): MessageTree {
  const merged = { ...base };

  for (const [key, value] of Object.entries(translation)) {
    const baseValue = base[key];

    merged[key] = typeof value === "object" && typeof baseValue === "object"
      ? mergeMessages(baseValue, value)
      : value;
  }

  return merged;
}

async function getMessages(locale: Locale): Promise<Messages> {
  const { default: messages } = await loadMessages[locale]();
  if (locale === defaultLocale) return messages;

  const { default: defaultMessages } = await loadMessages[defaultLocale]();

  return mergeMessages(defaultMessages, messages) as Messages;
}

// Vale o idioma escolhido no site e, antes da primeira escolha, o do navegador
export default getRequestConfig(async () => {
  const chosen = (await cookies()).get(localeCookie)?.value;
  const locale = isLocale(chosen) ? chosen : getBrowserLocale((await headers()).get("accept-language"));

  return { locale, messages: await getMessages(locale) };
});
