'use client'
import { useTranslations } from "next-intl";
import { Dispatch, SetStateAction } from "react";
import { SongSetOptionsForm } from "../forms/songSetOptionsForm";

type SettingsTabProps = {
  songSet: SongSet;
  setSongSet: Dispatch<SetStateAction<SongSet>>;
}

export function SettingsTab({ songSet, setSongSet }: SettingsTabProps) {
  const t = useTranslations();
  // Quem pode sugerir o tempo: o host e quem já aceitou o convite
  const accepted = (songSet.usersOn ?? [])
    .filter(({ accepted, user }) => accepted && user.id !== songSet.user?.id)
    .map(({ user }) => user);
  const participants = songSet.user ? [songSet.user, ...accepted] : accepted;

  return (
    <div className="settingsDiv">
      <section className="set-panel">
        <div className="panel-heading">
          <h3>{t("settingsTab.title")}</h3>
          <p>{t("settingsTab.description")}</p>
        </div>
        <SongSetOptionsForm
          songSet={songSet}
          setSongSet={setSongSet}
          participants={participants}
        />
      </section>
    </div>
  )
}
