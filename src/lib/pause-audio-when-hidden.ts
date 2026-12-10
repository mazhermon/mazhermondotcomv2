/* Keeps the site quiet in a background tab.
 *
 * Every Web Audio engine on the site (face, sequencer, dot figure) passes
 * its AudioContext through `pauseWhenHidden`. When the tab is hidden
 * (switched away from or minimised) each playing context is suspended,
 * which silences it at once; when the tab comes back, only the contexts
 * this paused are resumed. The engines call `resume()` themselves when
 * they play, so a context restarted while the tab is hidden is suspended
 * again.
 *
 * Embedded SoundCloud and Bandcamp players aren't covered on purpose:
 * they're music players, and people expect those to keep playing in a
 * background tab.
 *
 * It also asks for a 'playback' audio session where the browser has one
 * (Safari on iOS 17+). Without it iOS treats Web Audio as ringer sound, so
 * the silent switch mutes the face while SoundCloud, which is media, still
 * plays. */

const tracked = new Set<AudioContext>()
const pausedByUs = new WeakSet<AudioContext>()
let listening = false

interface AudioSessionNavigator {
  audioSession?: { type: string }
}

function playAsMedia() {
  const session = (navigator as Navigator & AudioSessionNavigator).audioSession
  if (session && session.type !== 'playback') session.type = 'playback'
}

/** Start a context that isn't running, from a tap or before a note.
 *  Checks for anything but running or closed, not just 'suspended':
 *  Safari on iOS also has 'interrupted' (after a call, Siri, the lock
 *  screen or another app taking the audio), and a context left there stays
 *  silent until the page reloads. */
export function wakeAudio(ctx: AudioContext) {
  const state = ctx.state as string
  if (state !== 'running' && state !== 'closed') void ctx.resume()
}

function silence(ctx: AudioContext) {
  pausedByUs.add(ctx)
  void ctx.suspend()
}

function onVisibilityChange() {
  for (const ctx of tracked) {
    if (ctx.state === 'closed') {
      tracked.delete(ctx)
    } else if (document.hidden) {
      if (ctx.state === 'running') silence(ctx)
    } else if (pausedByUs.has(ctx) || (ctx.state as string) === 'interrupted') {
      pausedByUs.delete(ctx)
      wakeAudio(ctx)
    }
  }
}

export function pauseWhenHidden<T extends AudioContext>(ctx: T): T {
  if (typeof document === 'undefined') return ctx
  playAsMedia()
  tracked.add(ctx)
  ctx.addEventListener('statechange', () => {
    if (ctx.state === 'closed') tracked.delete(ctx)
    else if (document.hidden && ctx.state === 'running') silence(ctx)
  })
  if (!listening) {
    document.addEventListener('visibilitychange', onVisibilityChange)
    listening = true
  }
  if (document.hidden && ctx.state === 'running') silence(ctx)
  return ctx
}
