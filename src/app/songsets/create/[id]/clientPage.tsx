'use client'
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { CreateUpdateSongSetForm } from "./forms/createUpdateSongSetForm";
import { AddSongForm } from "./forms/addSongForm";
import toast from "react-hot-toast";
import { SongFinderModal } from "./modals/songFinderModal";
import { UsersTab } from "./tabs/usersTab";
import { SettingsTab } from "./tabs/settingsTab";
import { SongsTab } from "./tabs/songsTab";
import { handleDeleteSong } from "@/handlers/song.handlers";
import { SongSetTabs, tabs } from "@/components/songset-tabs";
import ResultTab from "./tabs/resultTab";
import { Button } from "@/components/button/Button";
import { handleJoinPublicSongSet, handleLeaveSongSet } from "@/handlers/songset.handlers";
import { useRouter } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { AddMultipleSongsModal } from "./modals/addMultipleSongsModal";
import ConfirmDeleteModal from '@/components/confirm-delete-modal';

type ClientCreateSongPageProps = {
  dbSet: SongSet | null;
  user: User;
  services: SongService[];
}

export type AddSongFormSchema = {
  id: number;
  anime: string;
  artist: string;
  name: string;
  link: string;
  imageUrl?: string;
  type: SongType;
  copyright?: boolean;
  pickedById?: number;
  pickedBy?: User;
}

const initialValue: SongSet = {
  id: 0,
  publicId: '',
  name: '',
  type: 'PRIVATE' as SongSetType,
  status: 'ON_GOING' as SongSetStatus,
  scoreSystem: 'SCORING_AVERAGE' as SongSetScoreSystemType,
  songs: [],
  anilistLink: '',
  pickSystem: 'HOST',
  timeMethod: 'ALL_PARTICIPANTS',
}

export const initialSongValue: AddSongFormSchema = {
  id: 0,
  anime: '',
  artist: '',
  name: '',
  link: '',
  imageUrl: '',
  type: 'OPENING' as SongType,
  copyright: false,
  pickedById: undefined,
  pickedBy: undefined
}

export function ClientCreateSongPage({ dbSet, user, services }: ClientCreateSongPageProps) {
  const t = useTranslations();
  const [songSet, setSongSet] = useState<SongSet>(initialValue)
  const [song, setSong] = useState<AddSongFormSchema>(initialSongValue)
  const [songFinderModalOpen, setSongFinderModalOpen] = useState<boolean>(false);
  const [addMultipleSongsModalOpen, setAddMultipleSongsModalOpen] = useState<boolean>(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState<boolean>(false);
  const [tab, setTab] = useState<tabs>("");
  const [isSetCreator, setIsSetCreator] = useState<boolean>(false);
  const { push } = useRouter();

  const canAddSongs = isSetCreator || (songSet.pickSystem == 'PICKED_BY_PARTICIPANTS'
    && Boolean(songSet.usersOn?.some(userOn => userOn.accepted && userOn.user.id == user.id)));

  const cardTitle = dbSet == null ? t("songSet.createTitle") : t("songSet.editTitle")
  const buttonTitle = dbSet == null ? t("songSet.create") : t("songSet.update");

  function addSongToSongSetState(song: Song) {
    let newSong = true

    const updatedSongs = songSet.songs!.map((songOld) => {
      if (songOld.id == song.id) {
        songOld = song
        newSong = false
      }
      return songOld
    })

    if (newSong) {
      updatedSongs.push(song)
    }

    setSongSet({
      ...songSet,
      songs: updatedSongs
    })
  }

  function addMultipleSongsToSongSetState(songs: Song[]) {
    const updatedSongs = [...songSet.songs!, ...songs]

    setSongSet({
      ...songSet,
      songs: updatedSongs
    })
  }

  function deleteSongToSongSetState(songId: number) {
    const updatedSongs = songSet.songs!.filter(song => song.id !== songId)

    setSongSet({
      ...songSet,
      songs: updatedSongs
    })
  }

  async function onDeleteSong(id: number) {
    const result = await handleDeleteSong(id)

    if (result) {
      deleteSongToSongSetState(id)
      // A música excluída não pode continuar aberta no formulário
      if (song.id === id) setSong(initialSongValue)
      toast.success(t("toast.songDeleted"))
    }
  }

  // O participante só edita as músicas que ele mesmo indicou
  function canEditSong(song: Song) {
    return canAddSongs && (isSetCreator || song.pickedBy?.id == user.id);
  }

  function onEditSong(song: Song) {
    setSong({
      id: song.id,
      name: song.name,
      anime: song.anime,
      artist: song.artist,
      link: song.link,
      imageUrl: song.imageUrl,
      type: song.type,
      copyright: song.copyright,
      pickedById: song.pickedBy?.id
    })

    // Em telas menores o formulário fica acima da lista
    document.querySelector(".songFormSection")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function openLeaveModal() {
    setIsLeaveModalOpen(true);
  }

  function closeLeaveModal() {
    setIsLeaveModalOpen(false);
  }

  async function onLeaveSongSet() {
    try {
      const result = await handleLeaveSongSet(songSet.publicId);

      if (result) {
        toast.success(t("toast.leftSongSet"));
        push("/songsets");
      }
    } catch (error) {

    }
  }

  async function handleConfirmLeave() {
    await onLeaveSongSet();
    closeLeaveModal();
  }

  async function onJoinPublicSongSet(songSet: SongSet) {
    try {
      const response = await handleJoinPublicSongSet(songSet.publicId)
      if (response) {
        toast.success(t("toast.joinedSongSet"))
        push("/songsets/vote/" + songSet.publicId);
      }
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
      console.log(error)
    }
  }

  useEffect(() => {
    if (dbSet != null) {
      const dbSetAsSongSet = dbSet as SongSet
      setSongSet(dbSetAsSongSet)
    }
    setTab("songs")
  }, [dbSet])

  useEffect(() => {
    let creator = Boolean(songSet.id && songSet.id != 0 && songSet.user?.id == user.id);
    let admin = Boolean(user.admin && songSet.id && songSet.id != 0);
    setIsSetCreator(creator || admin);
  }, [songSet, user.id])

  return (
    <>
      {
        songFinderModalOpen &&
        <SongFinderModal
          songSet={songSet}
          addSongToSongSetState={addSongToSongSetState}
          changeSongFinderModalOpen={setSongFinderModalOpen}
          setSongSet={setSongSet}
          services={services}
          pickedBy={isSetCreator ? undefined : user}
        />
      }
      {
        addMultipleSongsModalOpen &&
        <AddMultipleSongsModal
          songSet={songSet}
          addMultipleSongsToSongSetState={addMultipleSongsToSongSetState}
          changeAddMultipleSongsModalOpen={setAddMultipleSongsModalOpen}
          user={user}
          isSetCreator={isSetCreator}
        />
      }
      <div className="infoSection">
        <div className="titleSection">
          <h3>{cardTitle}</h3>
          {
            isSetCreator &&
            <SongSetTabs tab={tab} setTab={setTab} />
          }
        </div>
        {
          (songSet.id == 0 || isSetCreator) &&
          <CreateUpdateSongSetForm
            songSet={songSet}
            setSongSet={setSongSet}
            user={user}
            buttonName={buttonTitle}
            setTab={setTab}
          />
        }
        {
          !isSetCreator &&
          (
            songSet.id != 0 &&
            <div className="not-creator-div">
              <span className="titleSongSet">{songSet.name}</span>
              <div className="buttons">
                {songSet.usersOn?.some(userOn => userOn.user.id == user.id) ? (
                  <Button
                    name={t("songSet.leave")}
                    className="leave-button"
                    type="button"
                    onClick={openLeaveModal}
                  />
                ) : (
                  <Button
                    name={t("songSet.join")}
                    className="join-button"
                    type="button"
                    onClick={() => onJoinPublicSongSet(songSet)}
                  />
                )}
              </div>
            </div>
          )
        }
        {
          canAddSongs ?
            <>
              <div className="songFormSection">
                <div className="sectionTitle">
                  <h3>{t("songForm.title")}</h3>
                  <Button type="button" title={t("songForm.searchOnSongFinder")} className="search-button" onClick={() => { setSongFinderModalOpen(true) }}>
                    <Search className="icon" />
                  </Button>
                  <Button type="button" title={t("songForm.addMultiple")} className="search-button" onClick={() => { setAddMultipleSongsModalOpen(true) }}>
                    <Plus className="icon" />
                  </Button>
                  {/* <Search className="icon" onClick={() => { setSongFinderModalOpen(true) }} /> */}
                  {/* <span onClick={() => { setSongFinderModalOpen(true) }}>
                    Search on Song Finder
                  </span> */}
                </div>
                <AddSongForm
                  songSet={songSet}
                  addSongToSongSetState={addSongToSongSetState}
                  song={song}
                  isSetCreator={isSetCreator}
                  user={user}
                  updateSongState={setSong}
                />
              </div>
            </> :
            (<></>)
        }
      </div>
      {(() => {
        switch (tab) {
          case 'songs':
            return <SongsTab
              songs={songSet.songs}
              isSetCreator={isSetCreator}
              editingSongId={song.id}
              canEditSong={canEditSong}
              onEditSong={onEditSong}
              onDeleteSong={onDeleteSong}
            />
          case 'users':
            return <UsersTab
              songSet={songSet}
              setSongSet={setSongSet}
            />
          case 'settings':
            return <SettingsTab
              songSet={songSet}
              setSongSet={setSongSet}
            />
          case 'result':
            return <ResultTab
              songSetId={songSet.id}
              publicId={songSet.publicId}
            />
          default:
            return <></>
        }
      })()}

      {isLeaveModalOpen && (
        <ConfirmDeleteModal
          title={t("songSet.leaveTitle")}
          message={t("songSet.leaveConfirm", { name: songSet.name })}
          onConfirm={handleConfirmLeave}
          onCancel={closeLeaveModal}
        />
      )}
    </>
  )
}