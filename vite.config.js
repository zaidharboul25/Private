import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// The build is one self-contained index.html (fonts and all), so it opens
// from any host, or straight from a phone or a USB stick with a double-click.
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
})
