'use client'
import { useState } from "react";
import { Copy, Mic2, Monitor, Plus, SquareArrowOutUpRight, X } from "lucide-react";
import toast from "react-hot-toast";
import { SongFinderForm } from "@/components/songfinder/songFinderForm";

type SongFinderClientPageProps = {
  actions: boolean;
  songsFind: SongWeb[]
  services: SongService[]
  addSongFromSongFinder?: (song: SongWeb) => void
  removeSongFromSongFinder?: (song: SongWeb) => void
  populateTableSongsWeb?: (songs: SongWeb[]) => void
}

export default function SongFinderComponent({ actions, addSongFromSongFinder, removeSongFromSongFinder, populateTableSongsWeb, songsFind, services }: SongFinderClientPageProps) {
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  function onSearch(songs: SongWeb[]) {
    setHasSearched(true);
    populateTableSongsWeb?.(songs);
  }

  async function copyLink(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied");
    } catch (error) {
      toast.error("Could not copy the link");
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
            {hasSearched ? "No songs found" : "Search by anime, song or artist"}
          </p>
        ) : (
          <>
            <p className="finder-count">{songsFind.length} {songsFind.length === 1 ? "song" : "songs"} found</p>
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
                          <span>{song.type}</span>
                        </span>
                      </div>
                    </div>
                    <div className="finder-actions">
                      {link ? (
                        <>
                          <a className="finder-action" href={link} target="_blank" rel="noreferrer" title="Open video" aria-label="Open video">
                            <SquareArrowOutUpRight size={20} aria-hidden />
                          </a>
                          <button type="button" className="finder-action" title="Copy link" aria-label="Copy link" onClick={() => copyLink(link)}>
                            <Copy size={20} aria-hidden />
                          </button>
                        </>
                      ) : (
                        <span className="finder-no-video">No video</span>
                      )}
                      {(actions && addSongFromSongFinder && removeSongFromSongFinder) && (
                        <>
                          <button type="button" className="finder-action add" title="Add song" aria-label="Add song" onClick={() => addSongFromSongFinder(song)}>
                            <Plus aria-hidden />
                          </button>
                          <button type="button" className="finder-action remove" title="Remove from results" aria-label="Remove from results" onClick={() => removeSongFromSongFinder(song)}>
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
