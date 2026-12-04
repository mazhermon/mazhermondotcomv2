import { describe, expect, it } from 'vitest'
import { scheduleEnvelope, noteGate } from '@/components/home/use-synth'

/* A fake AudioParam that records events and evaluates them the way Web
 * Audio does: events sorted by time, setValue = step, linearRamp = line
 * from the previous event's value/time. */
function fakeParam() {
  type Ev = { type: 'set' | 'ramp'; v: number; t: number }
  let events: Ev[] = []
  const param = {
    cancelScheduledValues(t: number) {
      events = events.filter((e) => e.t < t)
      return param
    },
    setValueAtTime(v: number, t: number) {
      events.push({ type: 'set', v, t })
      return param
    },
    linearRampToValueAtTime(v: number, t: number) {
      events.push({ type: 'ramp', v, t })
      return param
    },
  }
  const valueAt = (time: number) => {
    const sorted = [...events].sort((a, b) => a.t - b.t)
    let v = 0
    let t = 0
    for (const e of sorted) {
      if (e.t > time) {
        if (e.type === 'ramp') return v + (e.v - v) * ((time - t) / (e.t - t))
        return v
      }
      v = e.v
      t = e.t
    }
    return v
  }
  return {
    param: param as unknown as AudioParam,
    valueAt,
    events: () => events,
  }
}

const ADSR = { attack: 0.04, decay: 0.22, sustain: 0.6, release: 0.55 }

describe('scheduleEnvelope', () => {
  it('rises to the peak at the end of the attack', () => {
    const { param, valueAt } = fakeParam()
    scheduleEnvelope(param, 0, 1, ADSR, 1)
    expect(valueAt(0)).toBe(0)
    expect(valueAt(0.04)).toBeCloseTo(1)
  })

  it('decays to sustain and holds it until the gate closes', () => {
    const { param, valueAt } = fakeParam()
    scheduleEnvelope(param, 0, 1, ADSR, 1)
    expect(valueAt(0.26)).toBeCloseTo(0.6)
    expect(valueAt(0.9)).toBeCloseTo(0.6)
  })

  it('releases to silence after the gate and returns the end time', () => {
    const { param, valueAt } = fakeParam()
    const end = scheduleEnvelope(param, 0, 1, ADSR, 1)
    expect(end).toBeCloseTo(1.55)
    expect(valueAt(1.55)).toBeCloseTo(0)
  })

  it('a gate shorter than the attack releases from the level reached — never jumps', () => {
    const { param, valueAt, events } = fakeParam()
    const long = { ...ADSR, attack: 1.5 }
    scheduleEnvelope(param, 0, 0.3, long, 1)
    // 0.3s into a 1.5s attack → 20% of peak, then a smooth release
    expect(valueAt(0.3)).toBeCloseTo(0.2)
    expect(valueAt(0.3 + 0.275)).toBeCloseTo(0.1)
    // events are monotonic in time — the old bug scheduled the release
    // before the attack peak, which Web Audio reorders into near-silence
    const times = events().map((e) => e.t)
    expect([...times].sort((a, b) => a - b)).toEqual(times)
  })

  it('a gate inside the decay releases from the decaying level', () => {
    const { param, valueAt } = fakeParam()
    scheduleEnvelope(param, 0, 0.15, ADSR, 1)
    // 0.11s into a 0.22s decay from 1 → 0.6 = 0.8
    expect(valueAt(0.15)).toBeCloseTo(0.8)
  })

  it('starts at the given time', () => {
    const { param, valueAt } = fakeParam()
    scheduleEnvelope(param, 2, 1, ADSR, 0.5)
    expect(valueAt(1.9)).toBe(0)
    expect(valueAt(2.04)).toBeCloseTo(0.5)
  })
})

describe('noteGate', () => {
  it('always lets a one-shot note play its full attack + decay', () => {
    expect(noteGate({ ...ADSR, attack: 1.5 }, 0.1)).toBeGreaterThanOrEqual(
      1.5 + 0.22,
    )
  })
})
