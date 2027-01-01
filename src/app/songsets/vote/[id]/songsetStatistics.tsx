'use client'

type SongsetStatisticsProps = {
  setName: string;
  average: number;
  votedCount: number;
  totalSongs: number;
}

export function SongsetStatistics({ setName, average, votedCount, totalSongs }: SongsetStatisticsProps) {
  return (
    <div className="set-summary">
      <div className="summary-top">
        <h2>{setName}</h2>
        <div className="average">
          <strong>{average ? average : 0}</strong>
          <small>Your score</small>
        </div>
      </div>
      <span className="progress-label">{`${votedCount} of ${totalSongs} songs voted`}</span>
      <progress value={votedCount} max={totalSongs} aria-label="Songs voted" />
    </div>
  );
}
