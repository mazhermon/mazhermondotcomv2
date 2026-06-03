import WithFaceExplorer from './WithFaceExplorer'
import { lockupFontVariables } from '../fonts'

export const metadata = {
  title: 'Hero Lockup — With Face',
}

export default function Page() {
  return (
    <div className={lockupFontVariables}>
      <WithFaceExplorer />
    </div>
  )
}
