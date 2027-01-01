'use client'
import { useTranslations } from "next-intl";
import { Select } from "@/components/select";
import { Table, TableRow } from "@/components/table";
import { reverseArray } from "@/lib/utils";
import { Copyright, Globe, Image, Mic2, Monitor, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import ConfirmDeleteModal from '@/components/confirm-delete-modal';

type SongsTabProps = {
  isSetCreator: boolean;
  songs: Song[];
  onSongClick: (song: Song) => void
  onDeleteSong: (id: number) => Promise<void>
}

const sortOptions = ["inserted_desc", "inserted_asc", "ranking"] as const;

export function SongsTab({ onDeleteSong, onSongClick, songs, isSetCreator }: SongsTabProps) {
  const t = useTranslations();
  const [songsTab, setSongsTab] = useState<Song[]>(songs);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [songIdToRemove, setSongIdToRemove] = useState<number | null>(null);

  function onChangeSort(e: React.ChangeEvent<HTMLSelectElement>) {
    let cloneSongs = [...songs]
    let songsSorted: Song[] = cloneSongs
    
    if (e.target.value == "inserted_asc") {
      songsSorted = cloneSongs
    } else if (e.target.value == "inserted_desc") {
      songsSorted = reverseArray(cloneSongs)
    } else if (e.target.value == "ranking") {
      songsSorted = cloneSongs.sort((songA, songB) => {
        let sumA = 0
        let sumB = 0
        songA.scores.map((sc) => {
          sumA += sc.value
        })
        songB.scores.map((sc) => {
          sumB += sc.value
        })
        if (sumA > sumB) return -1
        if (sumA < sumB) return 1
        return 0
      })
    }
    setSongsTab(songsSorted)
  }

  useEffect(() => {
    const s = [...songs]
    setSongsTab(reverseArray(s))
  }, [songs])

  function openDeleteModal(songId: number) {
    setSongIdToRemove(songId);
    setIsDeleteModalOpen(true);
  }

  function closeDeleteModal() {
    setIsDeleteModalOpen(false);
    setSongIdToRemove(null);
  }

  async function handleConfirmDelete() {
    if (songIdToRemove !== null) {
      await onDeleteSong(songIdToRemove);
      closeDeleteModal();
    }
  }

  const songToRemove = songsTab.find(song => song.id === songIdToRemove);

  return (
    <div className="songsDiv">
      <Select
        displayName={t("songsTab.sortBy")}
        name="sort"
        options={sortOptions.map(value => ({ value, display: t(`options.sort.${value}`) }))}
        onChange={onChangeSort}
      />
      <Table>
        {
          songsTab.map(song => {
            return (
              <TableRow key={song.id}>
                <div className='info edit' onClick={() => { onSongClick(song) }}>
                  <span className="song-title">{`${song.artist} - ${song.name}`}</span>
                  <small className="song-anime-mobile">{song.anime}</small>
                  <div className="extraInfo">
                    <span>
                      <Monitor />
                      {song.anime}
                    </span>
                    <span>
                      <Mic2 />
                      {t(`options.songType.${song.type}`)}
                    </span>
                    {
                      song.copyright && (
                        <span>
                          <Copyright />
                          {t("songsTab.copyright")}
                        </span>
                      )
                    }
                    {
                      song.pickedBy && (
                        <span key={song.pickedBy.id}  >
                          <User />
                          {song.pickedBy?.username}
                        </span>
                      )
                    }
                    <span>
                      <Globe />
                      {song.link}
                    </span>
                    {
                      song.imageUrl && (
                        <span>
                          <Image />
                          {song.imageUrl}
                        </span>
                      )
                    }            
                  </div>
                </div>
                {
                  isSetCreator &&
                  <div className='actions'>
                    <X className="icon" onClick={() => { openDeleteModal(song.id) }} />
                  </div>
                }
              </TableRow>
            )
          })
        }
      </Table>

      {isDeleteModalOpen && songToRemove && (
        <ConfirmDeleteModal
          title={t("songsTab.deleteTitle")}
          message={t("songsTab.deleteConfirm", { artist: songToRemove.artist, name: songToRemove.name })}
          onConfirm={handleConfirmDelete}
          onCancel={closeDeleteModal}
        />
      )}
    </div>
  )
}