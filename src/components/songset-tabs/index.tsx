import { useTranslations } from "next-intl";
import { ClipboardList, Music, Settings, Users } from "lucide-react";
import { Dispatch, SetStateAction } from "react";
import './songset-tabs.scss';

export type tabs = "users" | "songs" | "settings" | "result" | "";

type SongSetTabsProps = {
  tab: tabs;
  setTab: Dispatch<SetStateAction<tabs>>
}

const tabOptions = [
  { value: "songs", Icon: Music },
  { value: "users", Icon: Users },
  { value: "settings", Icon: Settings },
  { value: "result", Icon: ClipboardList }
] as const

export function SongSetTabs({ tab, setTab }: SongSetTabsProps) {
  const t = useTranslations();
  return (
    <div className="tabs-container">
      {tabOptions.map(({ value, Icon }) => (
        <button
          key={value}
          type="button"
          className={tab === value ? "active" : ""}
          aria-pressed={tab === value}
          onClick={() => { setTab(value) }}
        >
          <Icon size={16} aria-hidden />
          {t(`songSet.tabs.${value}`)}
        </button>
      ))}
    </div>
  );
}
