'use client'
import { useTranslations } from "next-intl";
import { Select } from "@/components/select";
import { Copyright, Globe, Image, Mic2, Monitor, Pencil, Trash2, User } from "lucide-react";
import { useMemo, useState } from "react";
import ConfirmDeleteModal from '@/components/confirm-delete-modal';

type SongsTabProps = {
  isSetCreator: boolean;
  songs: Song[];
  // Música aberta no formulário, para destacar a linha dela
  editingSongId: number;
  canEditSong: (song: Song) => boolean;
  onEditSong: (song: Song) => void;
  onDeleteSong: (id: number) => Promise<void>;
}

const sortOptions = ["inserted_desc", "inserted_asc", "ranking"] as const;

type SortOption = typeof sortOptions[number];

function getTotalScore(song: Song) {
  return song.scores.reduce((total, score) => total + score.value, 0);
}

function sortSongs(songs: Song[], sort: SortOption) {
  const sorted = [...songs];

  if (sort === "inserted_desc") return sorted.reverse();
  if (sort === "ranking") return sorted.sort((a, b) => getTotalScore(b) - getTotalScore(a));
  return sorted;
}

export function SongsTab({ songs, isSetCreator, editingSongId, canEditSong, onEditSong, onDeleteSong }: SongsTabProps) {
  const t = useTranslations();
  const [sort, setSort] = useState<SortOption>("inserted_desc");
  const [songToRemove, setSongToRemove] = useState<Song | null>(null);
  const sortedSongs = useMemo(() => sortSongs(songs, sort), [songs, sort]);

  async function onConfirmDelete() {
    if (songToRemove) await onDeleteSong(songToRemove.id);
  }

  return (
    <div className="songsDiv">
      <div className="songs-header">
        <Select
          id="sort"
          displayName={t("songsTab.sortBy")}
          name="sort"
          options={sortOptions.map(value => ({ value, display: t(`options.sort.${value}`) }))}
          value={sort}
          onChange={(e) => setSort(e.target.value as SortOption)}
        />
        <span>{t("songSets.songCount", { count: songs.length })}</span>
      </div>

      {sortedSongs.length === 0 ? (
        <p className="songs-empty">{t("songsTab.empty")}</p>
      ) : (
        <ul className="songs-list">
          {sortedSongs.map(song => (
            <li className={`song-row ${song.id === editingSongId ? 'editing' : ''}`} key={song.id}>
              <div className="song-info">
                <span className="song-title">{`${song.artist} - ${song.name}`}</span>
                <div className="song-details">
                  <span className="song-detail">
                    <Monitor size={16} aria-hidden />
                    <span>{song.anime}</span>
                  </span>
                  <span className="song-detail">
                    <Mic2 size={16} aria-hidden />
                    <span>{t(`options.songType.${song.type}`)}</span>
                  </span>
                  {song.copyright && (
                    <span className="song-detail">
                      <Copyright size={16} aria-hidden />
                      <span>{t("songsTab.copyright")}</span>
                    </span>
                  )}
                  {song.pickedBy && (
                    <span className="song-detail">
                      <User size={16} aria-hidden />
                      <span>{song.pickedBy.username}</span>
                    </span>
                  )}
                  <span className="song-detail link">
                    <Globe size={16} aria-hidden />
                    <span title={song.link}>{song.link}</span>
                  </span>
                  {song.imageUrl && (
                    <span className="song-detail link">
                      <Image size={16} aria-hidden />
                      <span title={song.imageUrl}>{song.imageUrl}</span>
                    </span>
                  )}
                </div>
              </div>
              <div className="song-actions">
                {canEditSong(song) && (
                  <button
                    type="button"
                    className="song-action"
                    title={t("songsTab.edit")}
                    aria-label={t("songsTab.editOf", { name: song.name })}
                    onClick={() => onEditSong(song)}
                  >
                    <Pencil size={20} aria-hidden />
                  </button>
                )}
                {isSetCreator && (
                  <button
                    type="button"
                    className="song-action remove"
                    title={t("songsTab.deleteTitle")}
                    aria-label={t("songsTab.deleteOf", { name: song.name })}
                    onClick={() => setSongToRemove(song)}
                  >
                    <Trash2 size={20} aria-hidden />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {songToRemove && (
        <ConfirmDeleteModal
          title={t("songsTab.deleteTitle")}
          message={t("songsTab.deleteConfirm", { artist: songToRemove.artist, name: songToRemove.name })}
          onConfirm={onConfirmDelete}
          onCancel={() => setSongToRemove(null)}
        />
      )}
    </div>
  )
}
