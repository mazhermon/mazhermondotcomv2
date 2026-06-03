/* Silence the THREE.Clock deprecation warning.
 *
 * three.js r183 deprecated Clock in favour of Timer and now `console.warn`s
 * from inside the Clock constructor. @react-three/fiber 9.6 still constructs
 * a Clock per <Canvas> mount, so we get a noisy warning every time the
 * spacey / dotty face mounts. This is upstream-only — both r3f and three.js
 * need to coordinate before the warning will stop firing organically.
 *
 * We narrowly filter only that exact message so anything else from r3f or
 * three.js still surfaces. Install once on the client; it's a no-op on the
 * server. Calling the function more than once is safe. */

let installed = false

export function silenceThreeClockDeprecation(): void {
  if (installed) return
  if (typeof window === 'undefined') return
  installed = true
  const original = console.warn
  console.warn = (...args: unknown[]) => {
    const first = args[0]
    if (
      typeof first === 'string' &&
      first.includes('Clock') &&
      first.includes('deprecated')
    ) {
      return
    }
    original.apply(console, args)
  }
}
