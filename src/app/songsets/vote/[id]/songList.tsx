'use client'

type SongListProps = {
  songs: Song[];
  suggestions: Record<number, ScoreSuggestion>;
  selectedSongId: number;
  onSongSelect: (song: Song) => void;
  getSessionDataSong: (song: Song) => { score: number | string; timeStamp: number | string; new: boolean };
}

export function SongList({ songs, suggestions, selectedSongId, onSongSelect, getSessionDataSong }: SongListProps) {
  return (
    <ol className="list">
      {songs.map((song, index) => {
        const vote = getSessionDataSong(song);
        const isSelected = song.id === selectedSongId;
        const suggestion = vote.new ? suggestions[song.id] : undefined;

        return (
          <li key={song.id}>
            <button
              type="button"
              className={`song-row ${isSelected ? 'selected' : ''}`}
              aria-current={isSelected}
              onClick={() => { onSongSelect(song) }}
            >
              <span className="position">{index + 1}</span>
              <div className="song-text">
                <span className="name">{song.name}</span>
                <span className="detail">{song.artist}</span>
                <span className="detail">{song.anime}</span>
              </div>
              {suggestion ? (
                <span
                  className="song-score suggested"
                  title="Your score in another party rank"
                  aria-label={`Not voted yet. Your score in another party rank: ${suggestion.value}`}
                >
                  {suggestion.value}?
                </span>
              ) : (
                <span
                  className={`song-score ${vote.new ? '' : 'voted'}`}
                  aria-label={vote.new ? 'Not voted yet' : `Your score: ${vote.score}`}
                >
                  {vote.new ? '–' : vote.score}
                </span>
              )}
            </button>
          </li>
        )
      })}
    </ol>
  );
}
