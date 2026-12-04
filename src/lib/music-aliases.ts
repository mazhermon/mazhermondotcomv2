/* Music aliases and their platform links. Shared by /music (rendering)
 * and the structured data (MusicGroup entities). */

export const ALIAS_ORDER = [
  '9cups',
  'Mazroy',
  'Roy G and the BIVinators',
  'Felix Fielding',
  'Western Dip',
] as const

export type AliasName = (typeof ALIAS_ORDER)[number]

/* Per-alias platform links rendered as a tight row of pill-buttons
 * under the alias header. Order matters — primary listening platforms
 * (Bandcamp / SoundCloud) come first, social last. */
export interface AliasLinks {
  /** The alias's own website. */
  website?: string
  bandcamp?: string
  soundcloud?: string
  spotify?: string
  tidal?: string
  youtube?: string
  instagram?: string
  tiktok?: string
  /** Press / writeup. */
  press?: string
}

export const ALIAS_LINKS: Partial<Record<AliasName, AliasLinks>> = {
  '9cups': {
    website: 'https://9cups.mazhermon.com/',
    bandcamp: 'https://9cups.bandcamp.com/',
    soundcloud: 'https://soundcloud.com/dj9cups',
    spotify: 'https://open.spotify.com/artist/1VExMsPShzwuXk7zMDHbDJ',
    tidal: 'https://tidal.com/artist/55881504',
    youtube: 'https://www.youtube.com/@DJ9Cups',
    instagram: 'https://www.instagram.com/dj9cups',
    tiktok: 'https://www.tiktok.com/@dj9cups',
    press: 'https://www.emptyspaces.co.nz/9cups-tee-time-9pm/',
  },
  Mazroy: {
    soundcloud: 'https://soundcloud.com/mazroy',
  },
  'Roy G and the BIVinators': {
    website: 'https://royg.co.nz',
    bandcamp: 'https://royg.bandcamp.com/',
  },
  'Felix Fielding': {
    bandcamp: 'https://felixfielding.bandcamp.com/',
  },
  'Western Dip': {
    bandcamp: 'https://westerndip.bandcamp.com/',
    soundcloud: 'https://soundcloud.com/westerndip',
    instagram: 'https://www.instagram.com/westerndip/',
  },
}

/** URL fragment for an alias panel on /music, e.g. "roy-g-and-the-bivinators". */
export function aliasSlug(alias: AliasName): string {
  return alias
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** Release artwork shown in the /music header, newest first within each
 *  alias. Files live in /public/img/music/covers (from each Bandcamp page). */
export const COVERS: { file: string; title: string; alias: AliasName }[] = [
  {
    file: '9cups-catching-a-feeling',
    title: 'Catching a Feeling',
    alias: '9cups',
  },
  {
    file: '9cups-work-set-you-free',
    title: 'Work (Set You Free)',
    alias: '9cups',
  },
  { file: '9cups-your-love', title: 'Your Love', alias: '9cups' },
  { file: '9cups-and-it-goes-like', title: 'And It Goes Like', alias: '9cups' },
  { file: 'western-dip-warm-ups', title: 'Warm Ups', alias: 'Western Dip' },
  {
    file: 'felix-fielding-golden-line',
    title: 'Golden Line',
    alias: 'Felix Fielding',
  },
  {
    file: 'felix-fielding-not-fly-but',
    title: 'Not Fly But',
    alias: 'Felix Fielding',
  },
  {
    file: 'royg-how-many-ways',
    title: 'How Many Ways',
    alias: 'Roy G and the BIVinators',
  },
  {
    file: 'royg-golden-fresh-one',
    title: 'Golden Fresh One',
    alias: 'Roy G and the BIVinators',
  },
  {
    file: 'royg-the-rainbow-throw',
    title: 'The Rainbow Throw',
    alias: 'Roy G and the BIVinators',
  },
  {
    file: 'royg-save-the-whale',
    title: 'Save The Whale',
    alias: 'Roy G and the BIVinators',
  },
  {
    file: 'royg-for-the-people',
    title: 'For The People',
    alias: 'Roy G and the BIVinators',
  },
]
