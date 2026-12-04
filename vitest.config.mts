import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/__tests__/**',
        // Design explorations, not shipped on the public site.
        'src/app/\\(experiments\\)/**',
        'src/components/face-experiments/**',
        // Only reachable from the experiments (the old v1 HomeShell tree).
        // Delete these with the experiments rather than test them.
        'src/components/shared/{HomeShell,CodeBand,CodeFigure,DesignPanel,DrawingBand,Footer,Hero,MazmaticsBand,MusicBand,MoodControls,MoodLockup,MoodWord,ImageGrid,LinkCard,use-theme-picker}.tsx',
        'src/components/shared/use-theme-picker.ts',
        'src/components/layout/Nav.tsx',
        'src/components/projects/BrutalistFrame.tsx',
        'src/lib/{section-themes,scheme-tokens}.ts',
        // next/og image routes: rendered by Next at build time, not in jsdom.
        'src/app/**/opengraph-image.tsx',
        'src/lib/og-card.tsx',
        // Type-only modules.
        'src/**/*.d.ts',
        'src/**/types.ts',
      ],
      reporter: ['text-summary', 'text', 'html', 'lcov'],
      // A ratchet, not a target: set just under the measured totals so
      // coverage can only go up. Raise these when you add tests.
      // The big remaining gap is LifeFigure.tsx (WebGL sim, ~1k lines).
      thresholds: {
        statements: 53,
        branches: 47,
        functions: 57,
        lines: 55,
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
