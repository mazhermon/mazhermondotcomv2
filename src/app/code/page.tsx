import CodePage from './CodePage'

export const metadata = {
  title: 'Front-end engineering & side projects',
  description:
    'Maz Hermon is a front-end engineer at Atlassian. Side projects include music tools, data visualisation and interactive web experiments.',
  alternates: { canonical: '/code' },
}

export default function Page() {
  return <CodePage />
}
