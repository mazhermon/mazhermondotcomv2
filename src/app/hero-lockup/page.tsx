import HeroLockupExplorer from './HeroLockupExplorer'
import { lockupFontVariables } from './fonts'

export const metadata = {
  title: 'Hero Lockup — Typography Explorations',
}

export default function Page() {
  return (
    <div className={lockupFontVariables}>
      <HeroLockupExplorer />
    </div>
  )
}
