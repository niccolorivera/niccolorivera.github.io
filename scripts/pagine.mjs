// Dopo la build crea un file HTML per ogni rotta, con titolo, descrizione e anteprima propri.
// Servono per due motivi: GitHub Pages risponde 200 solo per i file che esistono, e chi genera
// le anteprime dei link (LinkedIn, WhatsApp, ...) non esegue JavaScript.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const BASE = 'https://niccolorivera.github.io'
const site = JSON.parse(readFileSync('src/content/site.json', 'utf8'))
const projects = JSON.parse(readFileSync('src/content/projects.json', 'utf8'))
const name = site.hero.title
const template = readFileSync('dist/index.html', 'utf8')

const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function replace(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`index.html: non trovo ${pattern}`)
  return html.replace(pattern, () => value)
}

function page({ route, title, description, image }) {
  if (!existsSync(`dist/og/${image}.jpg`)) throw new Error(`manca public/og/${image}.jpg: node scripts/anteprime.mjs`)
  const url = `${BASE}/${route}`
  const picture = `${BASE}/og/${image}.jpg`
  const meta = [
    ['property', 'og:type', 'website'],
    ['property', 'og:locale', 'it_IT'],
    ['property', 'og:site_name', name],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', url],
    ['property', 'og:image', picture],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', title],
    ['name', 'twitter:card', 'summary_large_image'],
  ].map(([key, id, value]) => `    <meta ${key}="${id}" content="${escape(value)}" />`)
  let html = replace(template, /<title>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`)
  html = replace(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${escape(description)}" />`)
  return replace(html, /\s*<\/head>/, `\n    <link rel="canonical" href="${escape(url)}" />\n${meta.join('\n')}\n  </head>`)
}

const pages = [
  { route: '', title: name, description: site.hero.subtitle, image: 'sito' },
  { route: 'progetti', title: `Progetti — ${name}`, description: `I progetti di ${name}: tesi, studio e concept.`, image: 'sito' },
  { route: 'chi-sono', title: `Chi sono — ${name}`, description: site.hero.subtitle, image: 'sito' },
  ...projects.map((p) => ({ route: `progetti/${p.slug}`, title: `${p.title} — ${name}`, description: p.summary, image: p.slug })),
]

mkdirSync('dist/progetti', { recursive: true })
for (const entry of pages) writeFileSync(`dist/${entry.route || 'index'}.html`, page(entry))
// 404.html copre tutto il resto: la app mostra la sua pagina di errore, senza anteprima.
writeFileSync('dist/404.html', template)
console.log(`${pages.length} pagine + 404`)
