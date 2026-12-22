import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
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

  build: {
    // Minimum browsers (keep in step with .browserslistrc). Tailwind v4's CSS (@layer, oklch,
    // color-mix) sets the floor, so targeting anything older for JS alone gains nothing.
    target: ['es2020', 'safari15.4', 'chrome111', 'firefox128'],
    cssTarget: ['es2020', 'safari15.4', 'chrome111', 'firefox128'],
  },
})
