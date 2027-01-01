'use client'
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input"
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { scoreVoteSchema } from "@/app/songsets/validations/songSetValidations";
import { History } from "lucide-react";
import { withMask } from 'use-mask-input';
import { useEffect } from "react";
import { z } from "zod";

export type FormVote = {
  id?: number | string;
  score: number;
  timeStamp: number;
}

export type ScoreVoteForm = z.infer<typeof scoreVoteSchema>;

type ScoreVoteFields = {
  score: string;
  timeStamp: string;
};

const songTypeLabels: Record<SongType, string> = {
  OPENING: "Opening",
  ENDING: "Ending",
  INSERT_SONG: "Insert Song",
};

type VoteSongProps = {
  position: number;
  totalSongs: number;
  hasVoted: boolean;
  selectedSong: Song;
  songUserData: FormVote;
  score: string;
  canSuggestTime: boolean;
  suggestion?: ScoreSuggestion;
  onUseSuggestion: (suggestion: ScoreSuggestion) => void;
  onScoreInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onTimeStampInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFormSubmit: (data: ScoreVoteForm) => Promise<void>;
}

export function VoteSong({
  position,
  totalSongs,
  hasVoted,
  selectedSong,
  songUserData,
  score,
  canSuggestTime,
  suggestion,
  onUseSuggestion,
  onScoreInputChange,
  onTimeStampInputChange,
  onFormSubmit
}: VoteSongProps) {
  
  const { register, handleSubmit, formState: { errors, isSubmitting }, setValue } = useForm<ScoreVoteFields, any, ScoreVoteForm>({
    resolver: zodResolver(scoreVoteSchema)
  });


  useEffect(() => {
    setValue('score', String(songUserData.score));
    setValue('timeStamp', String(songUserData.timeStamp || 0));
  }, [songUserData, setValue])
  
  return (
    <div className="left">
      <div className="song-heading">
        <div className="song-meta">
          <span className="song-type">{songTypeLabels[selectedSong.type]}</span>
          <span>{`Song ${position} of ${totalSongs}`}</span>
        </div>
        <h1>{selectedSong.name}</h1>
        <p>{selectedSong.artist}</p>
        <p>{selectedSong.anime}</p>
      </div>
      <form onSubmit={handleSubmit(onFormSubmit)}>
        {suggestion && !hasVoted && (
          <div className="score-suggestion">
            <History size={20} aria-hidden />
            <p>
              You gave this song <strong>{suggestion.value.toFixed(2)}</strong> in {suggestion.songSetName || "another party rank"}
            </p>
            {score === suggestion.value.toFixed(2) ? (
              <span className="suggestion-used">Press Vote to save</span>
            ) : (
              <button type="button" onClick={() => onUseSuggestion(suggestion)}>Use this score</button>
            )}
          </div>
        )}
        <div className={`inputsvote ${canSuggestTime ? '' : 'score-only'}`}>
          <Input
            id="score"
            displayName='Score'
            placeholder="0.00"
            inputMode="decimal"
            errorMessage={errors.score?.message}
            {...register('score')}
            defaultValue={score}
            value={score}
            ref={withMask(['9.99', '99.99'], {max: 10.00, allowMinus: false, clearMaskOnLostFocus: true, showMaskOnFocus: false})}
            onChange={onScoreInputChange}
          />
          {canSuggestTime && (
            <Input
              id="timeStamp"
              displayName='Time suggested'
              inputMode="numeric"
              errorMessage={errors.timeStamp?.message}
              {...register('timeStamp')}
              defaultValue={songUserData.timeStamp}
              value={songUserData.timeStamp}
              onChange={onTimeStampInputChange}
            />
          )}
          <Button
            name={hasVoted ? "Update vote" : "Vote"}
            type="submit"
            disabled={isSubmitting}
          />
        </div>
      </form>
    </div>
  );
}
