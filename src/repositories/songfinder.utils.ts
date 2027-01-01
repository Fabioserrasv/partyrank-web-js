// O AnisongDB devolve "Ending 1" e o AnimeThemes devolve só "ED"
export function convertType(type: string): SongType {
  if (type.includes("Opening") || type === "OP") return "OPENING" as SongType;
  if (type.includes("Ending") || type === "ED") return "ENDING" as SongType;
  if (type.includes("Insert") || type === "IN") return "INSERT_SONG" as SongType;
  return "OPENING" as SongType;
}
