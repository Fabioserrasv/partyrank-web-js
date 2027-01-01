'use client';
import { useTranslations } from "next-intl";
import './home-song-set-table.scss';
import { useEffect, useRef, useState } from 'react';
import { handleGetAllSongSets, handleGetHomeSongSets } from '@/handlers/songset.handlers';
import { Input } from '@/components/input';
import { Button } from '@/components/button/Button';
import { Filter, Search } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import toast from 'react-hot-toast';
import { Select } from '@/components/select';
import { songSetOptions } from '@/i18n/options';
import Container from 'react-bootstrap/Container';
import { TablePaginatedList } from '../table-paginated-list/TablePaginatedList';

const ITEMS_PER_PAGE = 8

type HomeSongSetTableProps = {
  initialSets?: SongSet[];
  initialTotalSets?: number;
  user: User;
  pageType: 'home' | 'private';
}

export function HomeSongSetTable({ initialSets, user, pageType, initialTotalSets }: HomeSongSetTableProps) {
  const t = useTranslations();
  const [sets, setSets] = useState<SongSet[]>(initialSets || [])
  // O que está nos campos; só vale para a lista depois de buscar
  const [filterQuery, setFilterQuery] = useState<FiltersQuerySongSet>({ name: "" })
  const [appliedFilter, setAppliedFilter] = useState<FiltersQuerySongSet>({ name: "" })
  const [page, setPage] = useState(0);
  const lastRequest = useRef(0);
  const [openFilters, setOpenFilters] = useState(false);
  const [totalSets, setTotalSets] = useState(initialTotalSets || 0);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const error = searchParams.get('error');

    // Removendo os query params da URL
    if (error === 'not_allowed') {
      toast.error(t("toast.notAllowed"));
      router.replace('/songsets', { scroll: false });
    }
    if (error === 'no_songs_in_set') {
      toast.error(t("toast.noSongsInSet"));
      router.replace('/songsets', { scroll: false });
    }
  }, [router, pathname, searchParams, t]);

  // "" é a opção sem filtro
  const statusOptions = [
    { value: "", display: t("options.selectStatus") },
    ...songSetOptions.status.map(({ value, label }) => ({ value, display: t(label) }))
  ];

  const systemTypeOptions = [
    { value: "", display: t("options.selectSystemType") },
    ...songSetOptions.scoreSystem.map(({ value, label }) => ({ value, display: t(label) }))
  ];

  async function loadSets(filter: FiltersQuerySongSet, newPage: number) {
    const request = ++lastRequest.current;

    try {
      const query: FiltersQuerySongSet = {
        name: filter.name,
        // "" é a opção sem filtro e não existe no enum do banco
        status: filter.status || undefined,
        systemType: filter.systemType || undefined,
        offset: newPage * ITEMS_PER_PAGE,
        limit: ITEMS_PER_PAGE
      };
      const result = pageType == 'home'
        ? await handleGetHomeSongSets(query)
        : await handleGetAllSongSets(query);

      // Ignora a resposta se outra busca começou depois
      if (request !== lastRequest.current) return;

      setSets(result.sets || []);
      setTotalSets(result.count || 0);
      setAppliedFilter(filter);
      setPage(newPage);
    } catch (error) {
      toast.error(t("common.somethingWentWrong"));
    }
  }

  return (
    <Container className="main-table">
      <div className="filters-bar">
        <div id="song-set-filters" className={`filters-panel ${openFilters ? 'open' : ''}`}>
          <form onSubmit={(e) => { e.preventDefault(); loadSets(filterQuery, 0) }}>
            <div className="filters">
              <Input
                displayName=""
                name="name"
                className="nameFilter"
                autoComplete="off"
                placeholder={t("songSets.titlePlaceholder")}
                value={filterQuery.name}
                onChange={(e) => { setFilterQuery({ ...filterQuery, name: e.target.value }) }}
              />
              <Select
                displayName=""
                name="status"
                className="statusFilter"
                autoComplete="off"
                options={statusOptions}
                value={filterQuery.status ?? ""}
                onChange={(e) => { setFilterQuery({ ...filterQuery, status: e.target.value as SongSetStatus }) }}
              />
              <Select
                displayName=""
                name="systemType"
                className="systemTypeFilter"
                autoComplete="off"
                options={systemTypeOptions}
                value={filterQuery.systemType ?? ""}
                onChange={(e) => { setFilterQuery({ ...filterQuery, systemType: e.target.value as SongSetScoreSystemType }) }}
              />
              <Button aria-label={t("songSets.search")}>
                <Search />
              </Button>
            </div>
          </form>
        </div>
        <button
          type="button"
          className="filter-toggle"
          aria-label={t("songSets.filters")}
          aria-controls="song-set-filters"
          aria-expanded={openFilters}
          onClick={() => setOpenFilters(!openFilters)}
        >
          <Filter size={28} />
        </button>
      </div>
      <TablePaginatedList
        sets={sets}
        totalSets={totalSets}
        itemsPerPage={ITEMS_PER_PAGE}
        page={page}
        user={user}
        pageType={pageType}
        onChangePage={(newPage) => loadSets(appliedFilter, newPage)}
      />
    </Container>
  )
}