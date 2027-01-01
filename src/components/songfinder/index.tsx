'use client'
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Copy, Mic2, Monitor, Plus, SquareArrowOutUpRight, X } from "lucide-react";
import toast from "react-hot-toast";
import { SongFinderForm } from "@/components/songfinder/songFinderForm";
import { convertType } from "@/repositories/songfinder.utils";

type SongFinderClientPageProps = {
  actions: boolean;
  songsFind: SongWeb[]
  services: SongService[]
  addSongFromSongFinder?: (song: SongWeb) => void
  removeSongFromSongFinder?: (song: SongWeb) => void
  populateTableSongsWeb?: (songs: SongWeb[]) => void
}

export default function SongFinderComponent({ actions, addSongFromSongFinder, removeSongFromSongFinder, populateTableSongsWeb, songsFind, services }: SongFinderClientPageProps) {
  const t = useTranslations();
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  function onSearch(songs: SongWeb[]) {
    setHasSearched(true);
    populateTableSongsWeb?.(songs);
  }

  // O serviço pode devolver o número junto, como "Ending 1"
  function getTypeLabel(type: string) {
    return [t(`options.songType.${convertType(type)}`), type.match(/\d+/)?.[0]].filter(Boolean).join(" ");
  }

  async function copyLink(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      toast.success(t("toast.linkCopied"));
    } catch (error) {
      toast.error(t("toast.linkCopyFailed"));
    }
  }

  return (
    <>
      <SongFinderForm
        populateTableSongsWeb={onSearch}
        services={services}
      />
      <div className="result finder-result">
        {songsFind.length === 0 ? (
          <p className="finder-empty">
            {t(hasSearched ? "songFinder.empty" : "songFinder.hint")}
          </p>
        ) : (
          <>
            <p className="finder-count">{t("songFinder.found", { count: songsFind.length })}</p>
            <ul className="finder-list">
              {songsFind.map((song, index) => {
                const link = song.video?.link;

                return (
                  <li className="finder-row" key={`${song.title}${index}`}>
                    <div className="finder-info">
                      <span className="finder-title">{[song.artist, song.title].filter(Boolean).join(" - ")}</span>
                      <div className="finder-details">
                        <span className="finder-detail">
                          <Monitor size={16} aria-hidden />
                          <span>{song.anime}</span>
                        </span>
                        <span className="finder-detail">
                          <Mic2 size={16} aria-hidden />
                          <span>{getTypeLabel(song.type)}</span>
                        </span>
                      </div>
                    </div>
                    <div className="finder-actions">
                      {link ? (
                        <>
                          <a className="finder-action" href={link} target="_blank" rel="noreferrer" title={t("songFinder.openVideo")} aria-label={t("songFinder.openVideo")}>
                            <SquareArrowOutUpRight size={20} aria-hidden />
                          </a>
                          <button type="button" className="finder-action" title={t("songFinder.copyLink")} aria-label={t("songFinder.copyLink")} onClick={() => copyLink(link)}>
                            <Copy size={20} aria-hidden />
                          </button>
                        </>
                      ) : (
                        <span className="finder-no-video">{t("songFinder.noVideo")}</span>
                      )}
                      {(actions && addSongFromSongFinder && removeSongFromSongFinder) && (
                        <>
                          <button type="button" className="finder-action add" title={t("songFinder.addSong")} aria-label={t("songFinder.addSong")} onClick={() => addSongFromSongFinder(song)}>
                            <Plus aria-hidden />
                          </button>
                          <button type="button" className="finder-action remove" title={t("songFinder.removeFromResults")} aria-label={t("songFinder.removeFromResults")} onClick={() => removeSongFromSongFinder(song)}>
                            <X aria-hidden />
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
    </>
  )
}
