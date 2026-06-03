import AsymmetricExplorer from './AsymmetricExplorer'
import { lockupFontVariables } from '../fonts'

export const metadata = {
  title: 'Asymmetric Mixed-Direction — Variations',
}

export default function Page() {
  return (
    <div className={lockupFontVariables}>
      <AsymmetricExplorer />
    </div>
  )
}
