'use client'
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Check, X } from "lucide-react";
import toast from "react-hot-toast";
import { handleAnswerInvite } from "@/handlers/songset.handlers";
import { emitInviteAnswered } from "./signal";
import './notifications.scss';

type NotificationsProps = {
  invites: PendingInvite[];
  hasError: boolean;
  reload: () => Promise<void>;
  className?: string;
}

export function Notifications({ invites, hasError, reload, className = '' }: NotificationsProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [answeringId, setAnsweringId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!isOpen) return;

    function onMouseDown(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setIsOpen(false);
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  function toggle() {
    if (!isOpen) reload();
    setIsOpen(!isOpen);
  }

  async function answer(invite: PendingInvite, accept: boolean) {
    try {
      setAnsweringId(invite.songSetPublicId);
      await handleAnswerInvite(invite.songSetPublicId, accept);
      emitInviteAnswered(invite.songSetPublicId);
      toast.success(`Invite ${accept ? "accepted" : "declined"} successfully!`);
      router.refresh();
    } catch (error) {
      toast.error("Something went wrong!");
      reload();
    } finally {
      setAnsweringId(null);
    }
  }

  return (
    <div className={`notifications ${className}`} ref={containerRef}>
      <button
        type="button"
        className="notificationsButton"
        aria-label={`Notifications (${invites.length})`}
        aria-expanded={isOpen}
        onClick={toggle}
      >
        <Bell aria-hidden />
        {invites.length > 0 && (
          <span className="notificationsBadge" aria-hidden>{invites.length > 9 ? "9+" : invites.length}</span>
        )}
      </button>

      {isOpen && (
        <div className="notificationsPanel">
          <strong className="notificationsTitle">Notifications</strong>
          {hasError && (
            <div className="notificationsError" role="alert">
              <p>Could not load notifications.</p>
              <button type="button" onClick={reload}>Try again</button>
            </div>
          )}
          {invites.length === 0 ? (
            !hasError && <p className="notificationsEmpty">No new notifications</p>
          ) : (
            <ul>
              {invites.map(invite => (
                <li key={invite.songSetPublicId}>
                  <p>
                    <b>{invite.hostName}</b> invited you to <b>{invite.songSetName}</b>
                  </p>
                  <div className="notificationsActions">
                    <button
                      type="button"
                      className="accept"
                      disabled={answeringId !== null}
                      onClick={() => answer(invite, true)}
                    >
                      <Check size={16} aria-hidden /> Accept
                    </button>
                    <button
                      type="button"
                      className="decline"
                      disabled={answeringId !== null}
                      onClick={() => answer(invite, false)}
                    >
                      <X size={16} aria-hidden /> Decline
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
