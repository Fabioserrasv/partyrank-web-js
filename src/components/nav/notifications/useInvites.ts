'use client'
import { useCallback, useEffect, useState } from "react";
import { onInviteAnswered } from "./signal";

const POLL_INTERVAL_MS = 60_000;

export function useInvites() {
  const [invites, setInvites] = useState<PendingInvite[]>([]);
  const [hasError, setHasError] = useState<boolean>(false);

  const reload = useCallback(async () => {
    try {
      const response = await fetch("/api/invites", { cache: "no-store" });
      if (!response.ok) throw new Error(`Failed to load invites (${response.status})`);
      const data: { invites: PendingInvite[] } = await response.json();
      setInvites(data.invites);
      setHasError(false);
    } catch {
      // Mantém a lista atual e tenta de novo no próximo ciclo
      setHasError(true);
    }
  }, []);

  useEffect(() => {
    function reloadIfVisible() {
      if (document.visibilityState === "visible") reload();
    }

    reloadIfVisible();
    const interval = setInterval(reloadIfVisible, POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", reloadIfVisible);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", reloadIfVisible);
    };
  }, [reload]);

  useEffect(() => onInviteAnswered((publicId) => {
    setInvites(current => current.filter(invite => invite.songSetPublicId !== publicId));
  }), []);

  return { invites, hasError, reload };
}
