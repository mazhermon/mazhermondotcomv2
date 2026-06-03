import { notFound } from 'next/navigation'

/**
 * Dev-only quarantine for design prototypes (/explore, /hero-lockup,
 * /mood-buttons, /v1). These stay fully usable under `next dev` as a
 * design playground, but return 404 + noindex on the production site
 * so they never reach the public launch surface.
 *
 * `NODE_ENV` is "production" during both `next build` and `next start`,
 * and "development" under `next dev` — so this guard opens the routes
 * locally and closes them everywhere else.
 */
export default function ExperimentsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  if (process.env.NODE_ENV === 'production') {
    notFound()
  }
  return <>{children}</>
}
