import { getTranslations } from "next-intl/server";
import { SongFinderClientPage } from './clientPage'
import './songfinder.scss'
import { getAllServices } from '@/actions/song-service.actions'

export default async function SongFinder() {
  const t = await getTranslations();
  const services = await getAllServices();

  return (
    <div className="songFinderPage">
      <div className="finder-panel">
        <h3>{t("songFinder.title")}</h3>
        <SongFinderClientPage services={services} />
      </div>
    </div>
  )
}
