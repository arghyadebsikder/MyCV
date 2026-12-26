import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://arghyadeb.cv',
  outDir: process.env.CV_OUT_DIR || 'dist',
  // Styles are small enough to sit in the page, which saves a round trip on phones.
  build: { format: 'directory', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  server: { port: 4322 }, // the portfolio uses 4321, so both can be open at the same time
});
