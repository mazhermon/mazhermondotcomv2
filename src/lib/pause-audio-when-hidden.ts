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
 * background tab. */

const tracked = new Set<AudioContext>()
const pausedByUs = new WeakSet<AudioContext>()
let listening = false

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
    } else if (pausedByUs.has(ctx)) {
      pausedByUs.delete(ctx)
      void ctx.resume()
    }
  }
}

export function pauseWhenHidden<T extends AudioContext>(ctx: T): T {
  if (typeof document === 'undefined') return ctx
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
