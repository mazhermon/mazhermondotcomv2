import MusicPage from './MusicPage'

export const metadata = {
  title: 'Music',
  description:
    'Aliases I record under and the projects behind each name. Mostly slow, often loud — sometimes both at once.',
  alternates: { canonical: '/music' },
}

export default function Page() {
  return <MusicPage />
}
