import EditorialExplorer from './EditorialExplorer'
import { lockupFontVariables } from '../fonts'

export const metadata = {
  title: 'Editorial Poster — Variations',
}

export default function Page() {
  return (
    <div className={lockupFontVariables}>
      <EditorialExplorer />
    </div>
  )
}
