'use client'
import { useTranslations } from "next-intl";
import { Button } from "@/components/button/Button";
import Modal from "@/components/modal";
import { Dispatch, SetStateAction, useState } from "react";
import toast from "react-hot-toast";
import { AddSongFormSchema } from "../clientPage";
import { convertType } from "@/repositories/songfinder.repository";
import { LoadingComponent } from "@/components/loading-component";
import SongFinderComponent from "@/components/songfinder";
import { handleAddMultipleSongsFormSubmit, handleAddSongFormSubmit } from "@/handlers/song.handlers";
import { Input } from "@/components/input";
import { Textarea } from "@/components/textarea";

type AddMultipleSongsModalProps = {
  songSet: SongSet;
  addMultipleSongsToSongSetState: (songs: Song[]) => void;
  changeAddMultipleSongsModalOpen: Dispatch<SetStateAction<boolean>>
  user: User;
  isSetCreator: boolean;
}

export function AddMultipleSongsModal({ changeAddMultipleSongsModalOpen, addMultipleSongsToSongSetState, songSet, user, isSetCreator }: AddMultipleSongsModalProps) {
  const t = useTranslations();
  const [isLoading, setIsLoadind] = useState<boolean>(false);
  const [songs, setSongs] = useState<string>('');

  const exampleJson = `[{
    "anime": "Anime 1",
    "artist": "Artist 2",
    "name": "Song 1",
    "link": "https://drive.google.com/file/d/1234567890/view?usp=sharing",
    "type": "ENDING"
  },{
    "anime": "Anime 2",
    "artist": "Artist 2",
    "name": "Song 2",
    "link": "https://drive.google.com/file/d/1234567890/view?usp=sharing",
    "type": "ENDING",
    "copyright": true
  }]`

  async function submitFormAddMultipleSongs() {
    try {
      setIsLoadind(true);
      const songsData = JSON.parse(songs) as AddSongFormSchema[];

      if(!isSetCreator) {
        songsData.forEach(song => {
          song.pickedById = user.id;
        })
      }

      for(const song of songsData) {
        if(song.pickedById && Number(song.pickedById) !== songSet.user?.id && !songSet.usersOn?.some(userOn => userOn.user.id === Number(song.pickedById))) {
          toast.error(t("toast.pickerNotFound"));
          return;
        }
      }

      const newSongs = await handleAddMultipleSongsFormSubmit(songsData, songSet.publicId)

      if(newSongs){
        toast.success(t("toast.songsAdded"))

        const newSongsNotInSongSet = newSongs.filter(song => !songSet.songs!.some(s => s.id === song.id))

        addMultipleSongsToSongSetState(newSongsNotInSongSet)

        changeAddMultipleSongsModalOpen(false)
      }else{
        toast.error(t("common.somethingWentWrong"));
      }
    }catch (error) {
      console.log(error);
      toast.error(t("common.somethingWentWrong"))
    } finally {
      setIsLoadind(false)
    }
  }

  return (
    <Modal
      title={t("songForm.addMultiple")}
      className="lg songFinderModal"
      closeModal={changeAddMultipleSongsModalOpen}
    >
      <div className="examples">
        <h4>{t("songForm.example")}</h4>
        <span>{exampleJson}</span>
      </div>

      <div>
        <Textarea
          displayName={t("songForm.songs")}
          name="songs"
          content={songs}
          onChange={(e) => { setSongs(e.target.value) }}
          className="textSongs"
        />
      </div>
        
      <Button
        name={t("songForm.addSongs")}
        onClick={() => { submitFormAddMultipleSongs() }}
      />


      {isLoading && <LoadingComponent />}
    </Modal >
  );
}