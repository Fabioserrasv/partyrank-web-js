'use client'
import { Dispatch, SetStateAction } from "react";
import { SongSetOptionsForm } from "../forms/songSetOptionsForm";

type SettingsTabProps = {
  songSet: SongSet;
  setSongSet: Dispatch<SetStateAction<SongSet>>;
}

export function SettingsTab({ songSet, setSongSet }: SettingsTabProps) {
  // Quem pode sugerir o tempo: o host e quem já aceitou o convite
  const accepted = (songSet.usersOn ?? [])
    .filter(({ accepted, user }) => accepted && user.id !== songSet.user?.id)
    .map(({ user }) => user);
  const participants = songSet.user ? [songSet.user, ...accepted] : accepted;

  return (
    <div className="settingsDiv">
      <section className="set-panel">
        <div className="panel-heading">
          <h3>Settings</h3>
          <p>How this song set works for everyone in it</p>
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
