/*
  Mask the value to a ##.## mask
*/
export let maskValueToDecimal = (a: string | number): number => {
  if (a == "") a = 0;
  let n: number = parseFloat(a as string);
  if (isNaN(n)) return NaN;
  if (n < 0) return 0;
  if (typeof a == "string" && a.length == 2 && n % 10 == 0) return n;
  if (n > 10) return maskValueToDecimal(n / 10);
  return n;
};

/*
  Output the reverse version of the array
*/
export function reverseArray<T>(array: T[]): T[] {
  const a = array;
  return [...a].reverse();
}

/*
  Check if the user can fill the suggested time on the song set
*/
export function canSuggestTime(
  set: Pick<SongSet, "timeMethod" | "timeUserId">,
  userId: number,
): boolean {
  if (set.timeMethod === "ONE_PARTICIPANT") return set.timeUserId === Number(userId);
  return set.timeMethod === "ALL_PARTICIPANTS";
}

/*
  Convert YouTube links (watch, youtu.be, shorts, live) to the embed format.
  Any other link, or one already on embed format, is returned unchanged
*/
export function convertToEmbedLink(link: string): string {
  const trimmed = link.trim();

  try {
    const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    const host = url.hostname.replace(/^(www|m|music)\./, "");
    const [firstPath, secondPath] = url.pathname.split("/").filter(Boolean);
    let videoId: string | null | undefined;

    if (host === "youtu.be") {
      videoId = firstPath;
    } else if (host === "youtube.com") {
      if (firstPath === "watch") videoId = url.searchParams.get("v");
      if (firstPath === "shorts" || firstPath === "live") videoId = secondPath;
    }

    if (videoId && /^[\w-]{11}$/.test(videoId)) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
  } catch {
    // Não é uma URL válida: mantém o que foi digitado
  }

  return link;
}

export function getUserImageUrlPath(url: string | null | undefined): string {
  if (url != "" && url != null && url != undefined) {
    // Se a URL já contém o caminho completo, usar diretamente
    if (url.startsWith("/user_images/")) {
      url = url.replace("/user_images/", "/api/user-images/");
      url = url.replace(" ", "");
      return url;
    }
    // Se for apenas o nome do arquivo, construir o caminho
    return `/api/user-images/${url}`;
  }
  return `/api/user-images/default_user_profilepic.png`;
}

// Pelo construtor, porque o target do tsconfig (es5) não aceita a flag "u" em /.../
const notLetterOrNumber = new RegExp("[^\\p{L}\\p{N}\\p{M}]", "gu");

// Ignora maiúsculas, acentos, espaços e pontuação, mantendo as letras de qualquer alfabeto (japonês incluso)
function normalizeSongText(text: string) {
  const plain = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  // Um nome só com símbolos, como "!!!", ficaria vazio e seria igual a qualquer outro assim
  return plain.replace(notLetterOrNumber, "") || plain.trim();
}

// Chave igual para a mesma música cadastrada em party ranks diferentes
export function getSongKey({ artist, name }: { artist: string, name: string }) {
  return `${normalizeSongText(artist)}|${normalizeSongText(name)}`;
}

export function normalizeUsername(username: string) {
  return username
    .normalize("NFD") // Normaliza a string para decompor caracteres acentuados
    .replace(/[\u0300-\u036f]/g, "") // Remove os diacríticos
    .toLowerCase() // Converte para minúsculas
    .replace(/[^a-z0-9]/g, ""); // Remove caracteres não alfanuméricos
}

export function getUserImageUrlPathFromUsername(username: string): string {
  if (username != "" && username != null && username != undefined) {
    return `/api/user-images/user_images/${normalizeUsername(username)}.png`;
  }
  return `/api/user-images/user_images/default_user_profilepic.png`;
}
