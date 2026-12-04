import MusicPage from './MusicPage'
import JsonLd from '@/components/JsonLd'
import { MUSIC_GROUPS } from '@/lib/structured-data'

export const metadata = {
  title: 'Music: 9cups, Mazroy & more',
  description:
    'Music by Maz Hermon under five names: 9cups (house and UKG), Mazroy, Roy G and the BIVinators, Felix Fielding and Western Dip.',
  alternates: { canonical: '/music' },
}

export default function Page() {
  return (
    <>
      <JsonLd data={MUSIC_GROUPS} />
      <MusicPage />
    </>
  )
}
