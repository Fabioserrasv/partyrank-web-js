"use client";
import { User } from "next-auth";
import { NavDropdown } from "../navDropdown/navDropdown";
import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { ProfilePicture } from "@/components/profile-picture";

type NavUserProps = {
  user: User;
};

export function NavUser({ user }: NavUserProps) {
  const t = useTranslations("nav");
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const { data: session } = useSession();
  const imageUrl = session?.user?.imageUrl ?? user.imageUrl;

  let menuRef = useRef<HTMLUListElement>(null);
  let triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function checkChildsWasClicked(
      nodes: NodeListOf<ChildNode>,
      target: HTMLElement,
    ) {
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i] === target) {
          return true;
        }
      }

      return false;
    }

    let handler = (e: MouseEvent) => {
      if (
        menuRef.current &&
        triggerRef.current &&
        !menuRef.current.contains(e.target as HTMLElement) &&
        !triggerRef.current.contains(e.target as HTMLElement) &&
        !checkChildsWasClicked(
          menuRef.current.childNodes,
          e.target as HTMLElement,
        )
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);

    return () => {
      document.removeEventListener("mousedown", handler);
    };
  });

  return (
    <div className="user">
      <button
        type="button"
        className="userTrigger"
        ref={triggerRef}
        aria-expanded={isDropdownOpen}
        onClick={() => {
          setIsDropdownOpen(!isDropdownOpen);
        }}
      >
        <span className="info">
          <span className="name">{user.username}</span>
          <span className="avg">{t("average", { value: user.average ?? "-" })}</span>
        </span>
        <ProfilePicture userId={user.id} imageUrl={imageUrl} width={0} height={0} />
      </button>

      <NavDropdown isOpen={isDropdownOpen} ref={menuRef} />
    </div>
  );
}
