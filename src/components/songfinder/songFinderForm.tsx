'use client'
import { useValidationMessage } from "@/i18n/validation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input";
import { Select } from "@/components/select";
import { songFinderSchema } from "@/app/songsets/validations/songSetValidations";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useState } from "react";
import { LoadingComponent } from "@/components/loading-component";
import { handleSongFinderFormSubmit } from "@/handlers/songfinder.handlers";
import { z } from "zod";
import './songfindercomponent.scss';

type SongFinderFormProps = {
  populateTableSongsWeb?: (songs: SongWeb[]) => void;
  services: SongService[]
}

type SongFinderFormValues = z.infer<typeof songFinderSchema>

export function SongFinderForm({ populateTableSongsWeb, services }: SongFinderFormProps) {
  const t = useTranslations();
  const getError = useValidationMessage();
  const { register, handleSubmit, formState: { errors } } = useForm<SongFinderFormValues>({
    resolver: zodResolver(songFinderSchema)
  });
  const [isLoading, setIsLoadind] = useState<boolean>(false);

  async function onSubmitSongFinderForm(data: SongFinderFormValues) {
    try {
      setIsLoadind(true);
      const payload: SongFinderAction = {
        query: data.query,
        serviceName: data.serviceName ?? "",
        songName: data.songName,
        artistName: data.artistName,
      }
      const songs = await handleSongFinderFormSubmit(payload);

      if( populateTableSongsWeb){
        populateTableSongsWeb(songs);
      }
      
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
    } finally {
      setIsLoadind(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmitSongFinderForm)} className="formSongFinder">
      {isLoading && <LoadingComponent />}
      <div className="inputsSongFinder">
        <Input
          displayName={t("songFinder.anime")}
          placeholder="FLCL..."
          {...register('query')}
          errorMessage={getError(errors.query?.message)}
        />
        <Input
          displayName={t("songFinder.song")}
          placeholder="Ride on shooting star..."
          {...register('songName')}
          errorMessage={getError(errors.songName?.message)}
        />
        <Input
          displayName={t("songFinder.artist")}
          placeholder="the pillows..."
          {...register('artistName')}
          errorMessage={getError(errors.artistName?.message)}
        />
        <Select
          displayName={t("songFinder.service")}
          {...register('serviceName')}
          errorMessage={getError(errors.serviceName?.message)}
        >
          {
            services ? services.map((service) => {
              return (
                <option key={service.id} value={service.service}>{service.name}</option>
              )
            }) : <></>
          }
        </Select>
        <Button type="submit" aria-label={t("songFinder.search")}>
          <Search className="iconSearch" />
        </Button>
      </div>
    </form>
  );
}