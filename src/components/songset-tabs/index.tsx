import { ClipboardList, Music, Settings, Users } from "lucide-react";
import { Dispatch, SetStateAction } from "react";
import './songset-tabs.scss';

export type tabs = "users" | "songs" | "settings" | "result" | "";

type SongSetTabsProps = {
  tab: tabs;
  setTab: Dispatch<SetStateAction<tabs>>
}

const tabOptions = [
  { value: "songs", display: "Songs", Icon: Music },
  { value: "users", display: "Users", Icon: Users },
  { value: "settings", display: "Settings", Icon: Settings },
  { value: "result", display: "Result", Icon: ClipboardList }
] as const

export function SongSetTabs({ tab, setTab }: SongSetTabsProps) {
  return (
    <div className="tabs-container">
      {tabOptions.map(({ value, display, Icon }) => (
        <button
          key={value}
          type="button"
          className={tab === value ? "active" : ""}
          aria-pressed={tab === value}
          onClick={() => { setTab(value) }}
        >
          <Icon size={16} aria-hidden />
          {display}
        </button>
      ))}
    </div>
  );
}
