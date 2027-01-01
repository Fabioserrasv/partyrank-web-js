'use client'
import { Button } from "@/components/button/Button";
import { Select } from "@/components/select";
import toast from "react-hot-toast";
import { handleUpdateSongSet } from "@/handlers/songset.handlers";
import { Dispatch, FormEvent, SetStateAction, useState } from "react";

type SongSetOptionsFormProps = {
  songSet: SongSet;
  setSongSet: Dispatch<SetStateAction<SongSet>>;
  participants: User[];
}

type SongSetOptions = Pick<SongSet, "type" | "status" | "scoreSystem" | "pickSystem" | "timeMethod">;

type OptionField = {
  name: keyof SongSetOptions;
  title: string;
  help: string;
  options: { value: string, display: string, disabled?: boolean }[];
}

const fields: OptionField[] = [
  {
    name: "type",
    title: "Type",
    help: "Public sets appear on Home and anyone can join. Private ones need an invite.",
    options: [
      { value: "PRIVATE", display: "Private" },
      { value: "PUBLIC", display: "Public" }
    ]
  },
  {
    name: "status",
    title: "Status",
    help: "Tells people what stage this party rank is in.",
    options: [
      { value: "RECRUITING", display: "Recruiting" },
      { value: "ON_GOING", display: "On Going" },
      { value: "PROCESSING", display: "Processing" },
      { value: "FINISHED", display: "Finished" },
      { value: "PAUSED", display: "Paused" }
    ]
  },
  {
    name: "scoreSystem",
    title: "Score System",
    help: "How the votes become the final result.",
    options: [
      { value: "SCORING", display: "Scoring (Sum of Scores)", disabled: true },
      { value: "SCORING_AVERAGE", display: "Scoring (Average)" },
      { value: "RANKING", display: "Ranking", disabled: true }
    ]
  },
  {
    name: "pickSystem",
    title: "Pick System",
    help: "Who can add songs to this set.",
    options: [
      { value: "HOST", display: "Host" },
      { value: "PICKED_BY_PARTICIPANTS", display: "Picked by Participants" }
    ]
  },
  {
    name: "timeMethod",
    title: "Time Method",
    help: "Who suggests the part of each song used in the video.",
    options: [
      { value: "ALL_PARTICIPANTS", display: "All Participants" },
      { value: "ONE_PARTICIPANT", display: "One Participant" },
      { value: "NO_ONE", display: "No One" }
    ]
  }
]

function getOptions({ type, status, scoreSystem, pickSystem, timeMethod }: SongSet): SongSetOptions {
  return { type, status, scoreSystem, pickSystem, timeMethod };
}

export function SongSetOptionsForm({ setSongSet, songSet, participants }: SongSetOptionsFormProps) {
  // As escolhas só vão para o set depois de salvas, para a tela não mostrar o que o banco não tem
  const [draft, setDraft] = useState<SongSetOptions>(getOptions(songSet));
  const [draftTimeUserId, setDraftTimeUserId] = useState<number | null | undefined>(songSet.timeUserId);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Fica vazio se o escolhido não participa mais do set, para o host escolher outro
  const timeUserId = participants.find(user => user.id === draftTimeUserId)?.id;
  const isOneParticipant = draft.timeMethod === "ONE_PARTICIPANT";

  const hasChanges = fields.some(({ name }) => draft[name] !== songSet[name])
    || (isOneParticipant && timeUserId !== songSet.timeUserId);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();

    if (isOneParticipant && !timeUserId) {
      toast.error("Choose who will suggest the time")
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
      toast.success("Settings saved")
    } catch (error) {
      toast.error("Something went wrong!")
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="settings-form">
      {fields.map(({ name, title, help, options }) => (
        <div className="setting-row" key={name}>
          <Select
            id={name}
            displayName={title}
            name={name}
            options={options}
            value={draft[name]}
            aria-describedby={`${name}-help`}
            onChange={(e) => setDraft({ ...draft, [name]: e.target.value })}
          />
          <p id={`${name}-help`}>{help}</p>
        </div>
      ))}

      {isOneParticipant && (
        <div className="setting-row">
          <Select
            id="timeUserId"
            displayName="Time Suggested By"
            name="timeUserId"
            placeholder="Choose a participant"
            options={participants.map(user => ({ value: user.id, display: user.username }))}
            value={timeUserId ?? ""}
            aria-describedby="timeUserId-help"
            onChange={(e) => setDraftTimeUserId(Number(e.target.value))}
          />
          <p id="timeUserId-help">The only person who fills in the time when voting.</p>
        </div>
      )}

      <div className="settings-footer">
        {hasChanges && <span>You have unsaved changes</span>}
        <Button type="submit" name="Save settings" disabled={!hasChanges || isSaving} />
      </div>
    </form>
  )
}
