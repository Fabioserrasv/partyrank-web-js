'use client'
import { useTranslations } from "next-intl";
import { Button } from "@/components/button/Button";
import Modal from "@/components/modal";
import { Dispatch, SetStateAction, useState } from "react";
import toast from "react-hot-toast";
import { AddSongFormSchema } from "../clientPage";
import { convertType } from "@/repositories/songfinder.utils";
import { LoadingComponent } from "@/components/loading-component";
import SongFinderComponent from "@/components/songfinder";
import { handleAddSongFormSubmit } from "@/handlers/song.handlers";

type SongFinderModalProps = {
  songSet: SongSet;
  addSongToSongSetState: (song: Song) => void;
  changeSongFinderModalOpen: Dispatch<SetStateAction<boolean>>
  setSongSet: Dispatch<SetStateAction<SongSet>>;
  services: SongService[];
  pickedBy?: User;
}

export function SongFinderModal({ changeSongFinderModalOpen, addSongToSongSetState, songSet, setSongSet, services, pickedBy }: SongFinderModalProps) {
  const t = useTranslations();
  const [isLoading, setIsLoadind] = useState<boolean>(false);
  const [songsFind, setSongsFind] = useState<SongWeb[]>([]);

  function addArrayToSongSet(songs: Song[]) {
    setSongSet({
      ...songSet,
      songs: [
        ...songSet.songs!,
        ...songs
      ]
    })
  }

  function populateTableSongsWeb(songs: SongWeb[]) {
    setSongsFind(songs);
  }

  async function onSubmitHandleAddSong(data: AddSongFormSchema) {
    try {
      setIsLoadind(true);
      const id = await handleAddSongFormSubmit(data, songSet.publicId)
      if (id) {
        addSongToSongSetState({
          id: Number(id),
          anime: data.anime,
          artist: data.artist,
          link: data.link,
          name: data.name,
          type: data.type,
          pickedBy: pickedBy,
          scores: [],
          songSet: songSet
        })
        toast.success(t("toast.songAdded"))
      }
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
    } finally {
      setIsLoadind(false)
    }
  }

  function addSongFromSongFinder(song: SongWeb) {
    onSubmitHandleAddSong({
      id: 0,
      anime: song.anime,
      artist: song.artist,
      link: song.video?.link || '',
      name: song.title,
      type: convertType(song.type)
    })
  }

  function removeSongFromSongFinder(song: SongWeb) {
    setSongsFind(songsFind.filter(s => s !== song));
    toast.success(t("toast.songRemoved"));
  }

  async function addAllSongsFindToSongSet() {
    let songsToAddToState: Song[] = [];
    try {
      setIsLoadind(true);

      for (let i = 0; i < songsFind.length; i++) {
        const id = await handleAddSongFormSubmit({
          id: 0,
          anime: songsFind[i].anime,
          artist: songsFind[i].artist,
          link: songsFind[i].video?.link || '',
          name: songsFind[i].title,
          type: convertType(songsFind[i].type)
        }, songSet.publicId)

        if (id) {
          songsToAddToState.push({
            id: Number(id),
            anime: songsFind[i].anime,
            artist: songsFind[i].artist,
            link: songsFind[i].video?.link || '',
            name: songsFind[i].title,
            type: convertType(songsFind[i].type),
            pickedBy: pickedBy,
            scores: [],
            songSet: songSet
          })
        }
      }

      addArrayToSongSet(songsToAddToState)
      toast.success(t("toast.songsAdded"))
      changeSongFinderModalOpen(false)
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
    } finally {
      setIsLoadind(false)
    }

  }

  return (
    <Modal
      title={t("songFinder.title")}
      className="lg songFinderModal"
      closeModal={changeSongFinderModalOpen}
    >
      <SongFinderComponent
        songsFind={songsFind}
        populateTableSongsWeb={populateTableSongsWeb}
        actions={true}
        addSongFromSongFinder={addSongFromSongFinder}
        removeSongFromSongFinder={removeSongFromSongFinder}
        services={services}
      />

      {
        songsFind.length > 0 &&
        <Button
          name={t("songForm.addAll")}
          onClick={addAllSongsFindToSongSet}
        />
      }
      {isLoading && <LoadingComponent />}
    </Modal >
  );
}