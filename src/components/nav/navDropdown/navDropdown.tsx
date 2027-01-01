'use client'
import { LogOut, Moon, User } from "lucide-react";
import './navDropdown.scss';
import { signOut } from "next-auth/react";
import { forwardRef } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useTranslations } from "next-intl";
import { LanguageSelect } from "@/components/language-select";
import Link from "next/link";

type NavDropdownProps = {
  isOpen: boolean;
}

const NavDropdown = forwardRef<HTMLUListElement, NavDropdownProps>(({ isOpen }: NavDropdownProps, ref) => {
  const t = useTranslations("nav");
  const { toggleTheme } = useTheme();

  return (
    <ul ref={ref} className={`dropdown-menu ${isOpen ? 'active' : 'inactive'}`} >
      <Link href="/profile">
        <li className="item">
          <User className="icon" />
          <span>{t("profile")}</span>
        </li>
      </Link>

      <li className="item" onClick={() => { toggleTheme() }}>
        <Moon className="icon" />
        <span>{t("changeTheme")}</span>
      </li>

      <li className="language-item">
        <LanguageSelect />
      </li>

      <li className="item" onClick={() => { signOut() }}>
        <LogOut className="icon" />
        <span>{t("signOut")}</span>
      </li>
    </ul>
  )
})

NavDropdown.displayName = 'NavDropdown';

export { NavDropdown };
