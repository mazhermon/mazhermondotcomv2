import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/* A stand-in AudioContext: just the state machine and events the helper
 * uses. resume() and suspend() settle on the next microtask, like the
 * real thing. */
class FakeContext extends EventTarget {
  state: AudioContextState = 'running'
  private set(next: AudioContextState) {
    if (this.state === next) return
    this.state = next
    this.dispatchEvent(new Event('statechange'))
  }
  suspend = vi.fn(async () => this.set('suspended'))
  resume = vi.fn(async () => this.set('running'))
  close = vi.fn(async () => this.set('closed'))
}

let hidden = false
function setHidden(next: boolean) {
  hidden = next
  document.dispatchEvent(new Event('visibilitychange'))
}
const settle = () => new Promise((r) => setTimeout(r, 0))

async function load() {
  vi.resetModules()
  const mod = await import('@/lib/pause-audio-when-hidden')
  return (ctx: FakeContext) =>
    mod.pauseWhenHidden(ctx as unknown as AudioContext)
}

beforeEach(() => {
  hidden = false
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
})
afterEach(() => vi.restoreAllMocks())

describe('pauseWhenHidden', () => {
  it('silences a playing context when the tab is hidden, and resumes it on return', async () => {
    const track = await load()
    const ctx = new FakeContext()
    track(ctx)

    setHidden(true)
    await settle()
    expect(ctx.state).toBe('suspended')

    setHidden(false)
    await settle()
    expect(ctx.state).toBe('running')
  })

  it("doesn't start a context that wasn't playing before the tab was hidden", async () => {
    const track = await load()
    const ctx = new FakeContext()
    ctx.state = 'suspended'
    track(ctx)

    setHidden(true)
    await settle()
    setHidden(false)
    await settle()
    expect(ctx.resume).not.toHaveBeenCalled()
    expect(ctx.state).toBe('suspended')
  })

  it('keeps it quiet if something restarts it while the tab is hidden', async () => {
    const track = await load()
    const ctx = new FakeContext()
    track(ctx)
    setHidden(true)
    await settle()

    await ctx.resume() // e.g. a sequencer step calling resume()
    await settle()
    expect(ctx.state).toBe('suspended')

    setHidden(false)
    await settle()
    expect(ctx.state).toBe('running')
  })

  it('handles every tracked context, and forgets closed ones', async () => {
    const track = await load()
    const a = new FakeContext()
    const b = new FakeContext()
    track(a)
    track(b)
    await b.close()

    setHidden(true)
    await settle()
    expect(a.state).toBe('suspended')
    expect(b.suspend).not.toHaveBeenCalled()
  })

  it('returns the context it was given', async () => {
    const track = await load()
    const ctx = new FakeContext()
    expect(track(ctx)).toBe(ctx)
  })
  it("asks iOS to treat the site's sound as media, so the silent switch doesn't mute it", async () => {
    const session = { type: 'auto' }
    Object.defineProperty(navigator, 'audioSession', {
      value: session,
      configurable: true,
    })
    const track = await load()
    track(new FakeContext())
    expect(session.type).toBe('playback')
    Reflect.deleteProperty(navigator, 'audioSession')
  })

  it('still works in browsers without an audio session API', async () => {
    const track = await load()
    const ctx = new FakeContext()
    expect(() => track(ctx)).not.toThrow()
  })
})
