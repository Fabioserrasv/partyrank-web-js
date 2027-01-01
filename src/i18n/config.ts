/*
  Para adicionar um idioma: crie messages/<código>.json, inclua o código e o nome
  aqui e a importação em request.ts
*/
export const localeNames = {
  "en": "English",
  "pt-BR": "Português (Brasil)"
} as const;

export type Locale = keyof typeof localeNames;

export const locales = Object.keys(localeNames) as Locale[];

// Usado quando o idioma do navegador não existe no site e para completar traduções que faltam
export const defaultLocale: Locale = "en";

export const localeCookie = "locale";

export function isLocale(value: unknown): value is Locale {
  return locales.some(locale => locale === value);
}

/*
  Escolhe o idioma pelo cabeçalho Accept-Language, como "pt-PT,pt;q=0.9,en;q=0.8".
  Vale a língua mesmo que a região seja outra: pt-PT usa pt-BR.
*/
export function getBrowserLocale(acceptLanguage: string | null): Locale {
  const wanted = (acceptLanguage ?? "")
    .split(",")
    .map(item => {
      const [tag, ...params] = item.trim().toLowerCase().split(";");
      const quality = params.map(param => param.trim()).find(param => param.startsWith("q="));

      return { tag: tag.trim(), quality: quality ? Number(quality.slice(2)) || 0 : 1 };
    })
    .filter(({ tag, quality }) => tag && quality > 0)
    .sort((a, b) => b.quality - a.quality);

  for (const { tag } of wanted) {
    const match = locales.find(locale => locale.toLowerCase() === tag)
      ?? locales.find(locale => locale.toLowerCase().split("-")[0] === tag.split("-")[0]);

    if (match) return match;
  }

  return defaultLocale;
}
