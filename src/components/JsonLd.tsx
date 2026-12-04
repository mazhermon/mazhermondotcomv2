import { jsonLd } from '@/lib/structured-data'

/** Renders schema.org structured data. Server component, no client JS. */
export default function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: jsonLd(data) }}
    />
  )
}
