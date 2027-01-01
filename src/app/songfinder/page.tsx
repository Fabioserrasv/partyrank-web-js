import { SongFinderClientPage } from './clientPage'
import './songfinder.scss'
import { getAllServices } from '@/actions/song-service.actions'

export default async function SongFinder() {
  const services = await getAllServices();

  return (
    <div className="songFinderPage">
      <div className="finder-panel">
        <h3>Song Finder</h3>
        <SongFinderClientPage services={services} />
      </div>
    </div>
  )
}
