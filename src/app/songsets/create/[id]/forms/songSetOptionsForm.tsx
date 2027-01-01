'use client'
import { useTranslations } from "next-intl";
import { Button } from "@/components/button/Button";
import { Select } from "@/components/select";
import { songSetOptions } from "@/i18n/options";
import toast from "react-hot-toast";
import { handleUpdateSongSet } from "@/handlers/songset.handlers";
import { Dispatch, FormEvent, SetStateAction, useState } from "react";

type SongSetOptionsFormProps = {
  songSet: SongSet;
  setSongSet: Dispatch<SetStateAction<SongSet>>;
  participants: User[];
}

type SongSetOptions = Pick<SongSet, "type" | "status" | "scoreSystem" | "pickSystem" | "timeMethod">;

const fields = ["type", "status", "scoreSystem", "pickSystem", "timeMethod"] as const;

function getOptions({ type, status, scoreSystem, pickSystem, timeMethod }: SongSet): SongSetOptions {
  return { type, status, scoreSystem, pickSystem, timeMethod };
}

export function SongSetOptionsForm({ setSongSet, songSet, participants }: SongSetOptionsFormProps) {
  const t = useTranslations();
  // As escolhas só vão para o set depois de salvas, para a tela não mostrar o que o banco não tem
  const [draft, setDraft] = useState<SongSetOptions>(getOptions(songSet));
  const [draftTimeUserId, setDraftTimeUserId] = useState<number | null | undefined>(songSet.timeUserId);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Fica vazio se o escolhido não participa mais do set, para o host escolher outro
  const timeUserId = participants.find(user => user.id === draftTimeUserId)?.id;
  const isOneParticipant = draft.timeMethod === "ONE_PARTICIPANT";

  const hasChanges = fields.some(name => draft[name] !== songSet[name])
    || (isOneParticipant && timeUserId !== songSet.timeUserId);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();

    if (isOneParticipant && !timeUserId) {
      toast.error(t("toast.chooseTimeUser"))
      return;
    }

    try {
      setIsSaving(true);
      const newSet = await handleUpdateSongSet({
        ...draft,
        name: songSet.name,
        timeUserId: isOneParticipant ? timeUserId : null,
      }, songSet.publicId)

      setSongSet(newSet)
      toast.success(t("toast.settingsSaved"))
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="settings-form">
      {fields.map(name => (
        <div className="setting-row" key={name}>
          <Select
            id={name}
            displayName={t(`settingsTab.${name}`)}
            name={name}
            options={songSetOptions[name].map(({ value, label }) => ({
              value,
              display: t(label),
              // Só a média está pronta
              disabled: name === "scoreSystem" && value !== "SCORING_AVERAGE"
            }))}
            value={draft[name]}
            aria-describedby={`${name}-help`}
            onChange={(e) => setDraft({ ...draft, [name]: e.target.value })}
          />
          <p id={`${name}-help`}>{t(`settingsTab.${name}Help`)}</p>
        </div>
      ))}

      {isOneParticipant && (
        <div className="setting-row">
          <Select
            id="timeUserId"
            displayName={t("settingsTab.timeUser")}
            name="timeUserId"
            placeholder={t("songSet.chooseParticipant")}
            options={participants.map(user => ({ value: user.id, display: user.username }))}
            value={timeUserId ?? ""}
            aria-describedby="timeUserId-help"
            onChange={(e) => setDraftTimeUserId(Number(e.target.value))}
          />
          <p id="timeUserId-help">{t("settingsTab.timeUserHelp")}</p>
        </div>
      )}

      <div className="settings-footer">
        {hasChanges && <span>{t("settingsTab.unsaved")}</span>}
        <Button type="submit" name={t("settingsTab.save")} disabled={!hasChanges || isSaving} />
      </div>
    </form>
  )
}
