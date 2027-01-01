'use client'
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
  warnings: string[];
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
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<Result>(initialResult);
  const [clipDuration, setClipDuration] = useState<number>(15);

  async function generateJson() {
    if (!Number.isInteger(clipDuration) || clipDuration < 3 || clipDuration > 300) {
      toast.error("The time per clip must be between 3 and 300 seconds");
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
      toast.error("Something went wrong!")
    } finally {
      setIsLoading(false);
    }
  }

  async function copyText(text: string, name: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${name} copied`);
    } catch (error) {
      toast.error(`Could not copy the ${name}`);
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
          <h3>Result</h3>
          <p>Generate the file used by the Party Rank Video Generator</p>
        </div>
        <div className="result-generate">
          <Input
            id="clipDuration"
            displayName="Time per clip (seconds)"
            name="clipDuration"
            type="number"
            min={3}
            max={300}
            value={clipDuration || ''}
            onChange={e => setClipDuration(Number(e.target.value))}
          />
          <Button type="button" name="Generate JSON" onClick={generateJson} disabled={isLoading} />
        </div>
      </section>

      {isLoading && <LoadingComponent />}

      {
        result.warnings.length > 0 &&
        <ul className="resultWarnings">
          {result.warnings.map(warning => <li key={warning}>{warning}</li>)}
        </ul>
      }

      <div className="result-panes">
        <section className="set-panel result-pane">
          <div className="pane-header">
            <h4>Party Rank JSON</h4>
            <button type="button" onClick={() => copyText(result.json, "JSON")} disabled={!result.json}>
              <Copy size={16} aria-hidden /> Copy
            </button>
            <button type="button" onClick={downloadJson} disabled={!result.json}>
              <Download size={16} aria-hidden /> Download
            </button>
          </div>
          <textarea
            readOnly
            aria-label="Party Rank JSON"
            placeholder="Generate the JSON to see it here"
            value={result.json}
          />
        </section>

        <section className="set-panel result-pane">
          <div className="pane-header">
            <h4>Video Description</h4>
            <button type="button" onClick={() => copyText(result.description, "Description")} disabled={!result.description}>
              <Copy size={16} aria-hidden /> Copy
            </button>
          </div>
          <textarea
            readOnly
            aria-label="Video Description"
            placeholder="The text for the video page appears here"
            value={result.description}
          />
        </section>
      </div>
    </div>
  )
}
