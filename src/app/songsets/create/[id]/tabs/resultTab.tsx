'use client'
import { useTranslations } from "next-intl";
import { Button } from '@/components/button/Button';
import { Input } from '@/components/input';
import { LoadingComponent } from '@/components/loading-component';
import { handleGetVideoExport } from '@/handlers/songset.handlers';
import { normalizeUsername } from '@/lib/utils';
import { Copy, Download } from 'lucide-react';
import React, { useState } from 'react'
import toast from 'react-hot-toast';

type ResultTabProps = {
  songSetId: number;
  publicId: string;
}

type Result = {
  json: string;
  fileName: string;
  description: string;
  warnings: VideoExportWarning[];
}

const initialResult: Result = {
  json: '',
  fileName: '',
  description: '',
  warnings: []
}

/*
  The generator runs outside the site, so the picture links must carry the full address
*/
function withFullImageUrls(data: VideoExport): VideoExport {
  return {
    ...data,
    participants: data.participants.map(participant => ({
      ...participant,
      imageUrl: new URL(participant.imageUrl, window.location.origin).href
    }))
  }
}

export default function ResultTab({ songSetId, publicId }: ResultTabProps) {
  const t = useTranslations();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<Result>(initialResult);
  const [clipDuration, setClipDuration] = useState<number>(15);

  function getWarningText(warning: VideoExportWarning) {
    switch (warning.type) {
      case "noVotes":
        return t("exportWarnings.noVotes", { song: warning.song });
      case "missingVotes":
        return t("exportWarnings.missingVotes", { song: warning.song, users: warning.users.join(", ") });
      case "tooManyParticipants":
        return t("exportWarnings.tooManyParticipants", { max: warning.max, count: warning.count });
    }
  }

  async function generateJson() {
    if (!Number.isInteger(clipDuration) || clipDuration < 3 || clipDuration > 300) {
      toast.error(t("toast.invalidClipDuration"));
      return;
    }

    try {
      setIsLoading(true);
      const response = await handleGetVideoExport(publicId, clipDuration);
      if (!response) throw new Error("Song set not found");

      setResult({
        json: JSON.stringify(withFullImageUrls(response.data), undefined, 2),
        fileName: `${normalizeUsername(response.data.title) || "partyrank"}-${songSetId}.json`,
        description: response.description,
        warnings: response.warnings
      })
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
    } finally {
      setIsLoading(false);
    }
  }

  async function copyText(text: string, kind: "json" | "description") {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t(`toast.${kind}Copied`));
    } catch (error) {
      toast.error(t(`toast.${kind}CopyFailed`));
    }
  }

  function downloadJson() {
    const url = URL.createObjectURL(new Blob([result.json], { type: "application/json" }));
    const link = document.createElement("a");

    link.href = url;
    link.download = result.fileName;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="divResult">
      <section className="set-panel result-toolbar">
        <div className="panel-heading">
          <h3>{t("resultTab.title")}</h3>
          <p>{t("resultTab.description")}</p>
        </div>
        <div className="result-generate">
          <Input
            id="clipDuration"
            displayName={t("resultTab.clipDuration")}
            name="clipDuration"
            type="number"
            min={3}
            max={300}
            value={clipDuration || ''}
            onChange={e => setClipDuration(Number(e.target.value))}
          />
          <Button type="button" name={t("resultTab.generate")} onClick={generateJson} disabled={isLoading} />
        </div>
      </section>

      {isLoading && <LoadingComponent />}

      {
        result.warnings.length > 0 &&
        <ul className="resultWarnings">
          {result.warnings.map((warning, index) => <li key={index}>{getWarningText(warning)}</li>)}
        </ul>
      }

      <div className="result-panes">
        <section className="set-panel result-pane">
          <div className="pane-header">
            <h4>{t("resultTab.json")}</h4>
            <button type="button" onClick={() => copyText(result.json, "json")} disabled={!result.json}>
              <Copy size={16} aria-hidden /> {t("resultTab.copy")}
            </button>
            <button type="button" onClick={downloadJson} disabled={!result.json}>
              <Download size={16} aria-hidden /> {t("resultTab.download")}
            </button>
          </div>
          <textarea
            readOnly
            aria-label={t("resultTab.json")}
            placeholder={t("resultTab.jsonPlaceholder")}
            value={result.json}
          />
        </section>

        <section className="set-panel result-pane">
          <div className="pane-header">
            <h4>{t("resultTab.videoDescription")}</h4>
            <button type="button" onClick={() => copyText(result.description, "description")} disabled={!result.description}>
              <Copy size={16} aria-hidden /> {t("resultTab.copy")}
            </button>
          </div>
          <textarea
            readOnly
            aria-label={t("resultTab.videoDescription")}
            placeholder={t("resultTab.videoDescriptionPlaceholder")}
            value={result.description}
          />
        </section>
      </div>
    </div>
  )
}
