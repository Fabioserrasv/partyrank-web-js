'use client'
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
        toast.success("Song added successfully")
      }
    } catch (error) {
      toast.error("Something went wrong")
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
        displayName="Anime"
        placeholder="Mawaru Penguindrum..."
        errorMessage={errors.anime?.message}
        {...register("anime")}
        defaultValue={song.anime}
        value={song.anime}
        onChange={onAddSongInputChange}
      />
      <Input
        required={true}
        displayName="Artist"
        placeholder="Triple H..."
        errorMessage={errors.artist?.message}
        {...register("artist")}
        defaultValue={song.artist}
        value={song.artist}
        onChange={onAddSongInputChange}
      />
      <Input
        required={true}
        displayName="Name"
        placeholder="DEAR FUTURE feat. Yui Horie..."
        errorMessage={errors.name?.message}
        {...register("name")}
        defaultValue={song.name}
        value={song.name}
        onChange={onAddSongInputChange}
      />
      <Input
        required={true}
        displayName="Embed Link"
        placeholder="https://drive.goog..."
        errorMessage={errors.link?.message}
        {...register("link")}
        defaultValue={song.link}
        value={song.link}
        onChange={onAddSongInputChange}
      />
      <Input
        required={false}
        displayName="Image URL"
        placeholder="https://example.com/image.jpg"
        errorMessage={errors.imageUrl?.message}
        {...register("imageUrl")}
        defaultValue={song.imageUrl}
        value={song.imageUrl}
        onChange={onAddSongInputChange}
      />
      <label className="checkboxGroup" title="The video generator shortens or mutes this song">
        <input
          type="checkbox"
          {...register("copyright")}
          checked={song.copyright ?? false}
          onChange={e => updateSongState({ ...song, copyright: e.target.checked })}
        />
        Copyrighted on YouTube
      </label>
      <Select
        required={true}
        displayName="Type"
        {...register("type")}
        value={song.type}
        onChange={e => updateSongState({ ...song, type: e.target.value as SongType })}
      >
        <option value="OPENING">Opening</option>
        <option value="ENDING">Ending</option>
        <option value="INSERT_SONG">Insert Song</option>
      </Select>
      {songSet.pickSystem === "PICKED_BY_PARTICIPANTS" && (
        <Select
          required={true}
          displayName="Picked By"
          errorMessage={errors.pickedById?.message}
          options={pickers.map(({ id, username }) => ({ value: id, display: username }))}
          {...register("pickedById")}
          placeholder="Choose a participant"
          value={song.pickedById ?? (isSetCreator ? "" : user.id)}
          onChange={e => updateSongState({ ...song, pickedById: Number(e.target.value) })}
        ></Select>
      )}
      <div className="buttons">
        {
          song.id !== 0 &&
          <Button
            name="Clear"
            className="clearButton"
            type="button"
            onClick={clearSong}
          />
        }
        <Button
          name={song.id == 0 ? "Add" : "Update"}
          type="submit"
        />
      </div>
    </form>
  )
}