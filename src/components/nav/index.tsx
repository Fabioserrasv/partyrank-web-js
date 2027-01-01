'use client'
import './nav.scss'
import { useState } from "react";
import { FolderSearch2, Home, Library, Users } from "lucide-react"
import { User } from "next-auth"
import { NavDropdown } from "./navDropdown/navDropdown"
import { NavItem } from "./navDropdown/navItem";
import Link from "next/link";
import { NavUser } from "./navUser/navUser";
import { Notifications } from "./notifications/notifications";
import { useInvites } from "./notifications/useInvites";
import { Button } from "../button/Button";
import Navbar from "react-bootstrap/Navbar";
import Container from 'react-bootstrap/Container';
import BootstrapNav from 'react-bootstrap/Nav';
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { useTheme } from '@/context/ThemeContext'

type NavProps = {
  user: User;
}

export function Nav({ user }: NavProps) {
  const t = useTranslations("nav");
  const { isDarkMode } = useTheme();
  const pathname = usePathname();
  const { invites, hasError, reload } = useInvites();
  // Guarda a página em que o menu foi aberto, assim ele fecha sozinho ao navegar
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);

  function isActive(path: string) {
    return pathname.includes(path) ? 'active' : '';
  }
    
  return (
    <Navbar
      expand="xl"
      expanded={menuOpenOn === pathname}
      onToggle={(isOpen) => setMenuOpenOn(isOpen ? pathname : null)}
      bg={isDarkMode ? 'dark' : ''}
      data-bs-theme={isDarkMode ? 'dark' : ''}
    >
      <Container fluid>
        {/* <Navbar.Brand href="/">Party Rank</Navbar.Brand> */}
        <Navbar.Toggle aria-controls="basic-navbar-nav" label={t("toggleNavigation")} />
        {/* Em telas menores o menu fica recolhido, então o sino aparece direto na barra */}
        <Notifications invites={invites} hasError={hasError} reload={reload} className="d-flex d-xl-none" />
        <Navbar.Collapse id="basic-navbar-nav">
          <BootstrapNav className="me-auto">
            <BootstrapNav.Link href="/home" className={"d-flex " + isActive('/home')}>
              <Home />
              <span className="ms-1">{t("home")}</span>
            </BootstrapNav.Link>
            <BootstrapNav.Link href="/songsets" className={"d-flex " + isActive('/songsets')}>
              <Library />
              <span className="ms-1">{t("mySongSets")}</span>
            </BootstrapNav.Link>
            <BootstrapNav.Link href="/songfinder" className={"d-flex " + isActive('/songfinder')}>
              <FolderSearch2 />
              <span className="ms-1">{t("songFinder")}</span>
            </BootstrapNav.Link>
            <BootstrapNav.Link href="/users" className={"d-flex " + isActive('/users')}>
              <Users />
              <span className="ms-1">{t("users")}</span>
            </BootstrapNav.Link>
          </BootstrapNav>
          <Link className="buttonCreate" href={"/songsets/create/0"}>
            <Button
              name={t("newSongSet")}
            />
          </Link>
          <Notifications invites={invites} hasError={hasError} reload={reload} className="d-none d-xl-flex me-3" />
          <NavUser user={user} />
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}