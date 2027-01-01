'use client'
import { useValidationMessage } from "@/i18n/validation";
import { useTranslations } from "next-intl";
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
  const t = useTranslations();
  const getError = useValidationMessage();
  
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
          <span className="song-type">{t(`options.songType.${selectedSong.type}`)}</span>
          <span>{t("vote.position", { position, total: totalSongs })}</span>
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
              {t.rich("vote.suggestion", { score: suggestion.value.toFixed(2), songSet: suggestion.songSetName || t("vote.otherPartyRank"), b: (chunks) => <strong>{chunks}</strong> })}
            </p>
            {score === suggestion.value.toFixed(2) ? (
              <span className="suggestion-used">{t("vote.suggestionUsed")}</span>
            ) : (
              <button type="button" onClick={() => onUseSuggestion(suggestion)}>{t("vote.useSuggestion")}</button>
            )}
          </div>
        )}
        <div className={`inputsvote ${canSuggestTime ? '' : 'score-only'}`}>
          <Input
            id="score"
            displayName={t("vote.score")}
            placeholder="0.00"
            inputMode="decimal"
            errorMessage={getError(errors.score?.message)}
            {...register('score')}
            defaultValue={score}
            value={score}
            ref={withMask(['9.99', '99.99'], {max: 10.00, allowMinus: false, clearMaskOnLostFocus: true, showMaskOnFocus: false})}
            onChange={onScoreInputChange}
          />
          {canSuggestTime && (
            <Input
              id="timeStamp"
              displayName={t("vote.time")}
              inputMode="numeric"
              errorMessage={getError(errors.timeStamp?.message)}
              {...register('timeStamp')}
              defaultValue={songUserData.timeStamp}
              value={songUserData.timeStamp}
              onChange={onTimeStampInputChange}
            />
          )}
          <Button
            name={t(hasVoted ? "vote.updateVote" : "vote.vote")}
            type="submit"
            disabled={isSubmitting}
          />
        </div>
      </form>
    </div>
  );
}
