'use client';
import './home-song-set-table.scss';
import { useEffect, useRef, useState } from 'react';
import { handleGetAllSongSets, handleGetHomeSongSets } from '@/handlers/songset.handlers';
import { Input } from '@/components/input';
import { Button } from '@/components/button/Button';
import { Filter, Search } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import toast from 'react-hot-toast';
import { Select } from '@/components/select';
import Container from 'react-bootstrap/Container';
import { TablePaginatedList } from '../table-paginated-list/TablePaginatedList';

const statusOptions = [
  { value: "", display: "Select Status" },
  { value: "RECRUITING", display: "Recruiting" },
  { value: "ON_GOING", display: "On Going" },
  { value: "PROCESSING", display: "Processing" },
  { value: "FINISHED", display: "Finished" },
  { value: "PAUSED", display: "Paused" }
]

const ITEMS_PER_PAGE = 8

const systemTypeOptions = [
  { value: "", display: "Select System Type" },
  { value: "SCORING", display: "Scoring (Sum of Scores)" },
  { value: "SCORING_AVERAGE", display: "Scoring (Average)" },
  { value: "RANKING", display: "Ranking" }
]

type HomeSongSetTableProps = {
  initialSets?: SongSet[];
  initialTotalSets?: number;
  user: User;
  pageType: 'home' | 'private';
}

export function HomeSongSetTable({ initialSets, user, pageType, initialTotalSets }: HomeSongSetTableProps) {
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
      toast.error("You don't have permission to access this song set");
      router.replace('/songsets', { scroll: false });
    }
    if (error === 'no_songs_in_set') {
      toast.error("You can't vote on a song set with no songs");
      router.replace('/songsets', { scroll: false });
    }
  }, [router, pathname, searchParams]);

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
      toast.error("Something went wrong!");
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
                placeholder="Song set title..."
                value={filterQuery.name}
                onChange={(e) => { setFilterQuery({ ...filterQuery, name: e.target.value }) }}
              />
              <Select
                displayName=""
                name="status"
                className="statusFilter"
                autoComplete="off"
                placeholder="Status..."
                options={statusOptions}
                value={filterQuery.status ?? ""}
                onChange={(e) => { setFilterQuery({ ...filterQuery, status: e.target.value as SongSetStatus }) }}
              />
              <Select
                displayName=""
                name="systemType"
                className="systemTypeFilter"
                autoComplete="off"
                placeholder="System type..."
                options={systemTypeOptions}
                value={filterQuery.systemType ?? ""}
                onChange={(e) => { setFilterQuery({ ...filterQuery, systemType: e.target.value as SongSetScoreSystemType }) }}
              />
              <Button aria-label="Search">
                <Search />
              </Button>
            </div>
          </form>
        </div>
        <button
          type="button"
          className="filter-toggle"
          aria-label="Filters"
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