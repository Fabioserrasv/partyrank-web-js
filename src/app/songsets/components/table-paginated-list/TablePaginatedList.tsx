'use client'
import { useTranslations } from "next-intl";
import './table-paginated-list.scss';
import React, { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { handleJoinPublicSongSet } from '@/handlers/songset.handlers';
import Pagination from 'react-bootstrap/Pagination';
import { AlignEndHorizontal, DoorClosed, DoorOpen, FolderEdit, Play, User } from 'lucide-react';
import { handleGetCoverImageFromAnilistUrl } from '@/handlers/anilist-api.handlers';
import { handleAddImageAnimeFormSubmit, handleGetImageAnime } from '@/handlers/image.anime.handleres';
import Link from 'next/link';
import { SongSetCover } from './SongSetCover';

export const dynamic = 'force-dynamic';

const ANILIST_URL = 'https://anilist.co/';

type PaginatedItemsProps = {
  itemsPerPage: number;
  totalSets: number;
  page: number;
  sets: SongSet[];
  user: User;
  pageType: 'home' | 'private';
  onChangePage: (page: number) => void;
}

export function TablePaginatedList({ itemsPerPage, pageType, sets, user, totalSets, page, onChangePage }: PaginatedItemsProps) {
  const t = useTranslations();
  const pageCount = Math.ceil(totalSets / itemsPerPage);
  // Capas já buscadas no Anilist, pelo link do set
  const [covers, setCovers] = useState<Record<string, string>>({});
  const requestedCovers = useRef(new Set<string>());
  const { push } = useRouter();

  async function onJoinPublicSongSet(songSet: SongSet) {
    try {
      const response = await handleJoinPublicSongSet(songSet.publicId)
      if (response) {
        toast.success(t("toast.joinedSongSet"))
        push(`/songsets/create/${songSet.publicId}`)
      }
    } catch (error) {
      toast.error(t("common.somethingWentWrong"))
    }
  }

  async function getCoverImageFromAnilist(link: string): Promise<string> {
    return handleGetImageAnime(link).then((res) => {
      if (res != null) {
        return res.link;
      } else {
        return handleGetCoverImageFromAnilistUrl(link)
          .then(async (coverImageUrl) => {
            if (coverImageUrl != '') {
              await handleAddImageAnimeFormSubmit({
                anilistLink: link,
                link: coverImageUrl
              });
            }
            return coverImageUrl || '-';
          })
          .catch(error => {
            console.log(error);
            return '';
          });
      }
    }).catch(error => {
      console.log(error);
      return '';
    });
  }

  useEffect(() => {
    const links = sets
      .map(songSet => songSet.anilistLink)
      .filter(link => link?.includes(ANILIST_URL));

    new Set(links).forEach(async (link) => {
      if (requestedCovers.current.has(link)) return;
      requestedCovers.current.add(link);

      const cover = await getCoverImageFromAnilist(link);
      setCovers(current => ({ ...current, [link]: cover }));
    });
  }, [sets])

  function getCover(songSet: SongSet) {
    const link = songSet.anilistLink;
    // O campo também aceita o link direto de uma imagem
    const cover = link?.includes(ANILIST_URL) ? covers[link] : link;
    return cover?.startsWith('http') ? cover : undefined;
  }

  if (sets.length === 0) {
    return <p className="song-set-empty">{t("songSets.empty")}</p>;
  }

  return (
    <>
      <ul className="song-set-list">
        {sets.map((songSet) => {
          const cover = getCover(songSet);

          return (
            <li className="song-set-row" key={songSet.id}>
              <SongSetCover key={cover} src={cover} />
              <div className="info">
                <Link className="title-area" href={`/songsets/${pageType == 'private' ? 'vote' : 'create'}/${songSet.publicId}`}>
                  <span className="title">{songSet.name}</span>
                </Link>
                <span className="songs">{t("songSets.songCount", { count: songSet.songs.length })}</span>
              </div>
              <div className="meta score">
                <AlignEndHorizontal size={20} aria-hidden />
                <span>{t(`options.scoreSystemShort.${songSet.scoreSystem}`)}</span>
              </div>
              <div className="meta user">
                <User size={20} aria-hidden />
                <span>{songSet.user?.username}</span>
              </div>
              <div className="actions">
                {pageType == 'private' ? (
                  <>
                    <Link className="action" href={`/songsets/create/${songSet.publicId}`} title={t("songSets.edit")} aria-label={t("songSets.edit")}>
                      <FolderEdit aria-hidden />
                    </Link>
                    <Link className="action" href={`/songsets/vote/${songSet.publicId}`} title={t("songSets.vote")} aria-label={t("songSets.vote")}>
                      <Play aria-hidden />
                    </Link>
                  </>
                ) : (
                  <button type="button" className="action" title={t("songSets.join")} aria-label={t("songSets.join")} onClick={() => onJoinPublicSongSet(songSet)}>
                    <DoorClosed className="closed" aria-hidden />
                    <DoorOpen className="open" aria-hidden />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <div className='d-flex justify-content-center'>
        <Pagination>
          {Array.from({ length: pageCount }, (_, index) => (
            <Pagination.Item key={index} active={index === page} onClick={() => onChangePage(index)}>
              {index + 1}
            </Pagination.Item>
          ))}
        </Pagination>

      </div>
    </>
  )
}