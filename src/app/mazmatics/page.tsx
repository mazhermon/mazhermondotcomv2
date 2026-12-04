import JsonLd from '@/components/JsonLd'
import { PERSON_ID } from '@/lib/structured-data'
import MazmaticsPage from './MazmaticsPage'

export const metadata = {
  title: 'Mazmatics: a fun maths book for kids',
  description:
    'Mazmatics by Maz Hermon: a fun, drawing-heavy maths activity book for kids aged 7–10+, plus a playground of NZ school maths data.',
  alternates: { canonical: '/mazmatics' },
}

/** Book structured data — links the book to the site's Person entity.
 *  Format (paperback/hardback) is left out until confirmed. */
const BOOK_LD = {
  '@context': 'https://schema.org',
  '@type': 'Book',
  name: 'Mazmatics: Fun Math for Kids, Vol. 1 — Good Foundations',
  author: { '@id': PERSON_ID },
  numberOfPages: 145,
  inLanguage: 'en',
  audience: {
    '@type': 'PeopleAudience',
    suggestedMinAge: 7,
    suggestedMaxAge: 10,
  },
  url: 'https://mazmatics.com',
}

export default function Page() {
  return (
    <>
      <JsonLd data={BOOK_LD} />
      <MazmaticsPage />
    </>
  )
}
