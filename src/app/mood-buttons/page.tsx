import MoodButtonsExplorer from './MoodButtonsExplorer'
import { exploreFontVariables } from './fonts'

export const metadata = {
  title: 'Mood Buttons — Explorations',
}

export default function Page() {
  return (
    <div className={exploreFontVariables}>
      <MoodButtonsExplorer />
    </div>
  )
}
