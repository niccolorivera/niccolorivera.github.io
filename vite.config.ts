import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import site from './src/content/site.json' with { type: 'json' }
import ui from './src/content/ui.it.json' with { type: 'json' }

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Riempie index.html (descrizione e noscript) con i dati di site.json, unica fonte dei testi. */
function siteContentInHtml(): Plugin {
  const values: Record<string, string> = {
    name: site.hero.title,
    subtitle: site.hero.subtitle,
    email: site.contacts.email,
    github: site.contacts.github,
    noscript: ui.noscript,
  }
  return {
    name: 'site-content-in-html',
    transformIndexHtml: (html) =>
      html.replace(/\{\{(\w+)\}\}/g, (match, key: string) =>
        key in values ? escapeHtml(values[key]) : match,
      ),
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), siteContentInHtml()],
  server: { port: 5173, strictPort: true },
  test: { environment: 'jsdom' },
})
