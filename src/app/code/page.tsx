import CodePage from './CodePage'
import JsonLd from '@/components/JsonLd'
import { CODE_APPS } from '@/lib/structured-data'

export const metadata = {
  title: 'Front-end engineering & side projects',
  description:
    'Maz Hermon is a front-end engineer at Atlassian. Side projects include music tools, data visualisation and interactive web experiments.',
  alternates: { canonical: '/code' },
}

export default function Page() {
  return (
    <>
      <JsonLd data={CODE_APPS} />
      <CodePage />
    </>
  )
}
