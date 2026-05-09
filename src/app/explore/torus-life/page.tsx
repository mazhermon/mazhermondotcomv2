import LifeExplorer from './LifeExplorer'

export const metadata = {
  title: 'Torus Life — explore',
  description:
    'Game of dots travelling a torus knot. Same colours shatter, different colours merge.',
}

export default function Page() {
  return <LifeExplorer />
}
