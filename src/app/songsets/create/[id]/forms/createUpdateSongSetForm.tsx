'use client'
import { useValidationMessage } from "@/i18n/validation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Dispatch, SetStateAction, useState } from "react";
import { LoadingComponent } from "@/components/loading-component";
import { createSongSetSchema } from "@/app/songsets/validations/songSetValidations";
import { handleCreateSongSetFormSubmit, handleDeleteSongSet } from "@/handlers/songset.handlers";
import { tabs } from "@/components/songset-tabs";
import { useRouter } from "next/navigation";
import ActionModal from "@/components/action-modal";

type createUpdateSongSetFormProps = {
  songSet: SongSet;
  user: User;
  setSongSet: Dispatch<SetStateAction<SongSet>>;
  setTab: Dispatch<SetStateAction<tabs>>;
  buttonName: string;
}

export function CreateUpdateSongSetForm({ songSet, user, setTab, setSongSet, buttonName }: createUpdateSongSetFormProps) {
  const t = useTranslations();
  const getError = useValidationMessage();
  const { register, handleSubmit, formState: { errors }, setValue } = useForm<SongSetPostData>({
    resolver: zodResolver(createSongSetSchema)
  });
  const [isLoading, setIsLoadind] = useState<boolean>(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const { push } = useRouter();

  function updateSetSongSet(name: string, anilistLink: string, { id, publicId }: { id: number, publicId: string }) {
    setSongSet({
      ...songSet,
      name: name,
      anilistLink: anilistLink,
      user: user,
      id: id,
      publicId: publicId
    })
  }

  async function onSubmitDeleteSongSet() {
    try {
      setIsLoadind(true);
      if (await handleDeleteSongSet(songSet.publicId)) {
        toast.success(t("toast.songSetDeleted"));
        push(`/songsets`);
      }
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
    } finally {
      setIsLoadind(false);
    }
  }

  async function onSubmitHandleCreateSongSet(data: SongSetPostData) {
    try {
      setIsLoadind(true);
      const isNew = songSet.id == 0;
      const savedSet = await handleCreateSongSetFormSubmit(data, songSet.publicId)

      if (isNew) {
        setTab("songs");
      }

      updateSetSongSet(songSet.name, songSet.anilistLink, savedSet);
      toast.success(t(isNew ? "toast.songSetCreated" : "toast.songSetUpdated"))
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
    } finally {
      setIsLoadind(false);
    }
  }

  function onNameInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    updateSetSongSet(e.target.value, songSet.anilistLink, songSet)
  }

  function onAnilistLinkChange(e: React.ChangeEvent<HTMLInputElement>) {
    updateSetSongSet(songSet.name, e.target.value, songSet)
  }

  return (
    <form onSubmit={handleSubmit(onSubmitHandleCreateSongSet)} className="formSongSet">
      {isLoading && <LoadingComponent />}
      {
        deleteModalOpen &&
        <ActionModal
          title={t("songSet.deleteConfirm")}
          firstButton={
            {
              description: t("confirm.yes"),
              color: "#238636",
              func: () => { onSubmitDeleteSongSet() }
            }
          }
          secondButton={
            {
              description: t("confirm.no"),
              color: "#f31818",
              func: () => { setDeleteModalOpen(false) }
            }
          }
          closeModal={() => { setDeleteModalOpen(false) }}
          className=""
        />
      }

      <Input
        displayName={t("songSet.name")}
        placeholder={t("songSet.namePlaceholder")}
        errorMessage={getError(errors.name?.message)}
        {...register("name")}
        defaultValue={songSet.name}
        value={songSet.name}
        onChange={onNameInputChange}
      />
      <Input
        displayName={t("songSet.anilistLink")}
        placeholder="https://anilist.co/anime/10721/Mawaru-Penguindrum/"
        errorMessage={getError(errors.anilistLink?.message)}
        {...register("anilistLink")}
        defaultValue={songSet.anilistLink}
        value={songSet.anilistLink}
        onChange={onAnilistLinkChange}
      />
      <div className="botoes">
        {
          (songSet.user?.id == user.id && songSet.id != 0) &&
          <Button
            name={t("songSet.delete")}
            type="button"
            className="deletebutton"
            onClick={() => { setDeleteModalOpen(true) }}
          />
        }
        <Button
          name={buttonName}
          className="submitbutton"
          type="submit"
        />
      </div>
    </form>
  )
}