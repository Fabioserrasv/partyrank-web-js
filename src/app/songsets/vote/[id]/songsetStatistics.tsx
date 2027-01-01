'use client'
import { useTranslations } from "next-intl";

type SongsetStatisticsProps = {
  setName: string;
  average: number;
  votedCount: number;
  totalSongs: number;
}

export function SongsetStatistics({ setName, average, votedCount, totalSongs }: SongsetStatisticsProps) {
  const t = useTranslations();
  return (
    <div className="set-summary">
      <div className="summary-top">
        <h2>{setName}</h2>
        <div className="average">
          <strong>{average ? average : 0}</strong>
          <small>{t("vote.yourScore")}</small>
        </div>
      </div>
      <span className="progress-label">{t("vote.progress", { voted: votedCount, total: totalSongs })}</span>
      <progress value={votedCount} max={totalSongs} aria-label={t("vote.progressLabel")} />
    </div>
  );
}
