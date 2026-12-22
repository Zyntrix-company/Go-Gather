import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import { reactRouter } from '@react-router/dev/vite'

export default defineConfig({
  plugins: [
    reactRouter(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],

  // Dev server only. Found late, these make Vite swap React in the middle of the first page load.
  optimizeDeps: {
    include: ['motion/react', 'motion/react-m', 'lucide-react', 'country-list'],
  },

  build: {
    // Minimum browsers (keep in step with .browserslistrc). Tailwind v4's CSS (@layer, oklch,
    // color-mix) sets the floor, so targeting anything older for JS alone gains nothing.
    target: ['es2020', 'safari15.4', 'chrome111', 'firefox128'],
    cssTarget: ['es2020', 'safari15.4', 'chrome111', 'firefox128'],
  },
})
