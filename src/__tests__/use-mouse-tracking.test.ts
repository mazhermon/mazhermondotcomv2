import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import {
  gazeOffset,
  useMouseTracking,
} from '@/components/face/use-mouse-tracking'

describe('gazeOffset', () => {
  it('looks straight ahead when the pointer is on the eye', () => {
    const { x, y } = gazeOffset(0, 0, 6, 3, 60)
    expect(x).toBeCloseTo(0)
    expect(y).toBeCloseTo(0)
  })

  it('turns only a little for a pointer close to the face', () => {
    const near = gazeOffset(20, 0, 6, 3, 60)
    expect(near.x).toBeGreaterThan(0)
    expect(near.x).toBeLessThan(3)
  })

  it('nears the side limit for a pointer far away', () => {
    const far = gazeOffset(2000, 0, 6, 3, 60)
    expect(far.x).toBeGreaterThan(5.9)
    expect(far.x).toBeLessThanOrEqual(6)
  })

  it('travels less up and down than side to side', () => {
    const down = gazeOffset(0, 2000, 6, 3, 60)
    expect(down.y).toBeGreaterThan(2.9)
    expect(down.y).toBeLessThanOrEqual(3)
  })

  it('never passes the oval limit on a diagonal', () => {
    const { x, y } = gazeOffset(-1500, -1500, 6, 3, 60)
    expect((x / 6) ** 2 + (y / 3) ** 2).toBeLessThanOrEqual(1)
    expect(x).toBeLessThan(0)
    expect(y).toBeLessThan(0)
  })
})

describe('useMouseTracking — lockPupils', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  function makeSvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    Object.defineProperty(svg, 'getBoundingClientRect', {
      value: () => ({ left: 0, top: 0, width: 445.25, height: 434.19 }),
    })
    document.body.appendChild(svg)
    return svg
  }

  it('lockPupils sets transform on both pupil refs immediately', () => {
    const svgEl = makeSvg()
    const svgRef = { current: svgEl }

    const { result } = renderHook(() =>
      useMouseTracking({
        svgRef,
        leftEyeCentre: { x: 172.25, y: 169.19 },
        rightEyeCentre: { x: 248.25, y: 168.19 },
        rangeX: 6,
        rangeY: 3,
        softness: 60,
        enabled: true,
      }),
    )

    const leftCircle = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'circle',
    )
    const rightCircle = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'circle',
    )
    result.current.leftPupilRef.current = leftCircle as unknown as SVGElement
    result.current.rightPupilRef.current = rightCircle as unknown as SVGElement

    act(() => {
      result.current.lockPupils(2, -3, 5000)
    })

    expect(leftCircle.getAttribute('transform')).toBe('translate(2, -3)')
    expect(rightCircle.getAttribute('transform')).toBe('translate(2, -3)')

    document.body.removeChild(svgEl)
  })

  it('lockPupils blocks mouse-driven updates during lock period', () => {
    vi.useFakeTimers()
    const svgEl = makeSvg()
    const svgRef = { current: svgEl }

    const { result } = renderHook(() =>
      useMouseTracking({
        svgRef,
        leftEyeCentre: { x: 172.25, y: 169.19 },
        rightEyeCentre: { x: 248.25, y: 168.19 },
        rangeX: 6,
        rangeY: 3,
        softness: 60,
        enabled: true,
      }),
    )

    const leftCircle = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'circle',
    )
    result.current.leftPupilRef.current = leftCircle as unknown as SVGElement

    // Lock pupils to position (2, -3)
    act(() => {
      result.current.lockPupils(2, -3, 5000)
    })
    expect(leftCircle.getAttribute('transform')).toBe('translate(2, -3)')

    // Simulate a mousemove — should be ignored while locked
    act(() => {
      document.dispatchEvent(
        new MouseEvent('mousemove', { clientX: 0, clientY: 0, bubbles: true }),
      )
    })
    // Transform should still be the locked position, not reset to 0,0
    expect(leftCircle.getAttribute('transform')).toBe('translate(2, -3)')

    document.body.removeChild(svgEl)
  })

  it('lockPupils applies the same transform to both pupils', () => {
    const svgEl = makeSvg()
    const svgRef = { current: svgEl }

    const { result } = renderHook(() =>
      useMouseTracking({
        svgRef,
        leftEyeCentre: { x: 172.25, y: 169.19 },
        rightEyeCentre: { x: 248.25, y: 168.19 },
        rangeX: 6,
        rangeY: 3,
        softness: 60,
        enabled: true,
      }),
    )

    const leftCircle = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'circle',
    )
    const rightCircle = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'circle',
    )
    result.current.leftPupilRef.current = leftCircle as unknown as SVGElement
    result.current.rightPupilRef.current = rightCircle as unknown as SVGElement

    act(() => {
      result.current.lockPupils(2, -3, 5000)
    })

    expect(leftCircle.getAttribute('transform')).toBe('translate(2, -3)')
    expect(rightCircle.getAttribute('transform')).toBe('translate(2, -3)')

    document.body.removeChild(svgEl)
  })

  it('looks back at the pointer when the hold ends, without a new move', () => {
    vi.useFakeTimers()
    const svgEl = makeSvg()
    const svgRef = { current: svgEl }

    const { result } = renderHook(() =>
      useMouseTracking({
        svgRef,
        leftEyeCentre: { x: 172.25, y: 169.19 },
        rightEyeCentre: { x: 248.25, y: 168.19 },
        rangeX: 6,
        rangeY: 3,
        softness: 60,
        enabled: true,
      }),
    )

    const leftCircle = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'circle',
    )
    result.current.leftPupilRef.current = leftCircle as unknown as SVGElement

    act(() => {
      result.current.lockPupils(0, 4, 2500)
    })
    // The pointer moves far to the right while the mood holds the eyes.
    act(() => {
      document.dispatchEvent(
        new MouseEvent('mousemove', { clientX: 2000, clientY: 169 }),
      )
      vi.advanceTimersByTime(20)
    })
    expect(leftCircle.getAttribute('transform')).toBe('translate(0, 4)')

    act(() => {
      vi.advanceTimersByTime(2500)
    })
    const match = /translate\(([-\d.]+), ([-\d.]+)\)/.exec(
      leftCircle.getAttribute('transform') ?? '',
    )
    expect(match).not.toBeNull()
    expect(Number(match![1])).toBeGreaterThan(5)

    document.body.removeChild(svgEl)
  })

  it("adds each eye's rest spot to a held mood look", () => {
    const svgEl = makeSvg()
    const { result } = renderHook(() =>
      useMouseTracking({
        svgRef: { current: svgEl },
        leftEyeCentre: { x: 172.25, y: 169.19 },
        rightEyeCentre: { x: 248.25, y: 168.19 },
        rangeX: 6,
        rangeY: 3,
        softness: 60,
        leftRest: { x: 2, y: -1 },
        rightRest: { x: 4, y: -3 },
        enabled: true,
      }),
    )
    const left = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'circle',
    )
    const right = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'circle',
    )
    result.current.leftPupilRef.current = left as unknown as SVGElement
    result.current.rightPupilRef.current = right as unknown as SVGElement

    act(() => {
      result.current.lockPupils(0, 4, 2500)
    })

    expect(left.getAttribute('transform')).toBe('translate(2, 3)')
    expect(right.getAttribute('transform')).toBe('translate(4, 1)')
    document.body.removeChild(svgEl)
  })

  it('moves the pupils to the new rest spots when the eye shape changes', () => {
    const svgEl = makeSvg()
    const props = {
      svgRef: { current: svgEl },
      leftEyeCentre: { x: 172.25, y: 169.19 },
      rightEyeCentre: { x: 248.25, y: 168.19 },
      rangeX: 6,
      rangeY: 3,
      softness: 60,
      enabled: true,
    }
    const { result, rerender } = renderHook(
      (rest) => useMouseTracking({ ...props, ...rest }),
      {
        initialProps: {
          leftRest: { x: 2, y: -1 },
          rightRest: { x: 2.5, y: -0.5 },
        },
      },
    )
    const left = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'circle',
    )
    const right = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'circle',
    )
    result.current.leftPupilRef.current = left as unknown as SVGElement
    result.current.rightPupilRef.current = right as unknown as SVGElement

    rerender({ leftRest: { x: 1.8, y: -0.9 }, rightRest: { x: 4, y: -3 } })

    expect(left.getAttribute('transform')).toBe('translate(1.8, -0.9)')
    expect(right.getAttribute('transform')).toBe('translate(4, -3)')
    document.body.removeChild(svgEl)
  })
})
