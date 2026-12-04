'use client'

import styles from './DustControls.module.css'

export interface DustSettings {
  count: number
  radius: number
}

interface DustControlsProps {
  /** True for 3D-dust ranges (smaller radii, world-space units). */
  threeD: boolean
  value: DustSettings
  onChange: (next: DustSettings) => void
}

export default function DustControls({
  threeD,
  value,
  onChange,
}: DustControlsProps) {
  const radiusBounds = threeD
    ? {
        min: 0.006,
        max: 0.04,
        step: 0.001,
        format: (n: number) => n.toFixed(3),
      }
    : { min: 0.4, max: 3, step: 0.1, format: (n: number) => n.toFixed(1) }

  return (
    <div className={styles.dust}>
      <label className={styles.row}>
        <span className={styles.label}>dust count</span>
        <input
          type="range"
          min={1000}
          max={12000}
          step={250}
          value={value.count}
          onChange={(e) =>
            onChange({ ...value, count: Number(e.target.value) })
          }
        />
        <span className={styles.value}>{value.count.toLocaleString()}</span>
      </label>
      <label className={styles.row}>
        <span className={styles.label}>dust size</span>
        <input
          type="range"
          min={radiusBounds.min}
          max={radiusBounds.max}
          step={radiusBounds.step}
          value={value.radius}
          onChange={(e) =>
            onChange({ ...value, radius: Number(e.target.value) })
          }
        />
        <span className={styles.value}>
          {radiusBounds.format(value.radius)}
        </span>
      </label>
    </div>
  )
}
