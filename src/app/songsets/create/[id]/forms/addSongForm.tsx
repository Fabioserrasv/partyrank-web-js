'use client'
import { useValidationMessage } from "@/i18n/validation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input"
import { Select } from "@/components/select";
import { addSongSchema } from "@/app/songsets/validations/songSetValidations";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { AddSongFormSchema, initialSongValue } from "../clientPage";
import toast from "react-hot-toast";
import { LoadingComponent } from "@/components/loading-component";
import { handleAddSongFormSubmit } from "@/handlers/song.handlers";
import { z } from "zod";

type AddSongFormProps = {
  songSet: SongSet;
  addSongToSongSetState: (song: Song) => void;
  song: AddSongFormSchema;
  user: User;
  updateSongState: Dispatch<SetStateAction<AddSongFormSchema>>;
  isSetCreator: boolean;
}

type fields = "name" | "anime" | "artist" | "type" | "link" | "imageUrl"
type AddSongFormValuesInput = z.input<typeof addSongSchema>
type AddSongFormValuesOutput = z.output<typeof addSongSchema>

export function AddSongForm({ updateSongState, song, addSongToSongSetState, songSet, isSetCreator, user }: AddSongFormProps) {
  const t = useTranslations();
  const getError = useValidationMessage();
  const { register, handleSubmit, formState: { errors }, setValue } = useForm<AddSongFormValuesInput, unknown, AddSongFormValuesOutput>({
    resolver: zodResolver(addSongSchema)
  });
  const [isLoading, setIsLoadind] = useState<boolean>(false);

  // O dono escolhe entre ele e os participantes; um participante só indica em nome próprio
  const participants = (songSet.usersOn ?? []).map(userOn => userOn.user).filter(({ id }) => id !== songSet.user?.id);
  const pickers = isSetCreator
    ? [...participants, ...(songSet.user ? [songSet.user] : [])]
    : participants.filter(({ id }) => id === user.id);

  function onAddSongInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const key: fields = e.target.name as fields
    setValue(key, e.target.value)
    updateSongState({
      ...song,
      [key]: e.target.value
    })
  }

  async function onSubmitHandleAddSong(data: AddSongFormValuesOutput) {
    try {
      setIsLoadind(true);

      const payload: AddSongFormSchema = {
        ...song,
        ...data,
        imageUrl: data.imageUrl ?? undefined,
        // O participante só indica em nome próprio
        pickedById: isSetCreator ? (data.pickedById ? Number(data.pickedById) : undefined) : user.id,
        type: data.type as SongType,
        id: song.id
      }

      console.log(payload)
      if (payload.pickedById) {
        payload.pickedBy = pickers.find(({ id }) => id === payload.pickedById)
      }

      const id = await handleAddSongFormSubmit(payload, songSet.publicId)
      if (id) {
        addSongToSongSetState({
          id: Number(id),
          anime: payload.anime,
          artist: payload.artist,
          link: payload.link,
          name: payload.name,
          imageUrl: payload.imageUrl,
          type: payload.type,
          copyright: payload.copyright,
          pickedBy: payload.pickedBy,
          scores: [],
          songSet: songSet
        })
        initialSongValue.type = payload.type
        updateSongState(initialSongValue)
        toast.success(t("toast.songAdded"))
      }
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
    } finally {
      setIsLoadind(false);
    }
  }

  function clearSong() {
    updateSongState(initialSongValue)
  }

  useEffect(() => {
    setValue("anime", song.anime)
    setValue("artist", song.artist)
    setValue("name", song.name)
    setValue("link", song.link)
    setValue("type", song.type)
    setValue("imageUrl", song.imageUrl)
    setValue("copyright", song.copyright ?? false)
    setValue("pickedById", song.pickedById ? String(song.pickedById) : undefined)
  }, [song, setValue])

  return (
    <form onSubmit={handleSubmit(onSubmitHandleAddSong)} className="formAddSong">
      {isLoading && <LoadingComponent />}
      <Input
        required={true}
        displayName={t("songForm.anime")}
        placeholder="Mawaru Penguindrum..."
        errorMessage={getError(errors.anime?.message)}
        {...register("anime")}
        defaultValue={song.anime}
        value={song.anime}
        onChange={onAddSongInputChange}
      />
      <Input
        required={true}
        displayName={t("songForm.artist")}
        placeholder="Triple H..."
        errorMessage={getError(errors.artist?.message)}
        {...register("artist")}
        defaultValue={song.artist}
        value={song.artist}
        onChange={onAddSongInputChange}
      />
      <Input
        required={true}
        displayName={t("songForm.name")}
        placeholder="DEAR FUTURE feat. Yui Horie..."
        errorMessage={getError(errors.name?.message)}
        {...register("name")}
        defaultValue={song.name}
        value={song.name}
        onChange={onAddSongInputChange}
      />
      <Input
        required={true}
        displayName={t("songForm.embedLink")}
        placeholder="https://drive.goog..."
        errorMessage={getError(errors.link?.message)}
        {...register("link")}
        defaultValue={song.link}
        value={song.link}
        onChange={onAddSongInputChange}
      />
      <Input
        required={false}
        displayName={t("songForm.imageUrl")}
        placeholder="https://example.com/image.jpg"
        errorMessage={getError(errors.imageUrl?.message)}
        {...register("imageUrl")}
        defaultValue={song.imageUrl}
        value={song.imageUrl}
        onChange={onAddSongInputChange}
      />
      <label className="checkboxGroup" title={t("songForm.copyrightHelp")}>
        <input
          type="checkbox"
          {...register("copyright")}
          checked={song.copyright ?? false}
          onChange={e => updateSongState({ ...song, copyright: e.target.checked })}
        />
        {t("songForm.copyright")}
      </label>
      <Select
        required={true}
        displayName={t("songForm.type")}
        {...register("type")}
        value={song.type}
        onChange={e => updateSongState({ ...song, type: e.target.value as SongType })}
      >
        <option value="SONG">{t("options.songType.SONG")}</option>
        <option value="OPENING">{t("options.songType.OPENING")}</option>
        <option value="ENDING">{t("options.songType.ENDING")}</option>
        <option value="INSERT_SONG">{t("options.songType.INSERT_SONG")}</option>
      </Select>
      {songSet.pickSystem === "PICKED_BY_PARTICIPANTS" && (
        <Select
          required={true}
          displayName={t("songForm.pickedBy")}
          errorMessage={getError(errors.pickedById?.message)}
          options={pickers.map(({ id, username }) => ({ value: id, display: username }))}
          {...register("pickedById")}
          placeholder={t("songSet.chooseParticipant")}
          value={song.pickedById ?? (isSetCreator ? "" : user.id)}
          onChange={e => updateSongState({ ...song, pickedById: Number(e.target.value) })}
        ></Select>
      )}
      <div className="buttons">
        {
          song.id !== 0 &&
          <Button
            name={t("songForm.clear")}
            className="clearButton"
            type="button"
            onClick={clearSong}
          />
        }
        <Button
          name={t(song.id == 0 ? "songForm.add" : "songForm.update")}
          type="submit"
        />
      </div>
    </form>
  )
}