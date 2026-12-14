// Dopo la build crea un file HTML per ogni rotta, con titolo, descrizione e anteprima propri.
// Servono per due motivi: GitHub Pages risponde 200 solo per i file che esistono, e chi genera
// le anteprime dei link (LinkedIn, WhatsApp, ...) non esegue JavaScript.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const BASE = 'https://niccolorivera.github.io'
const json = (file) => JSON.parse(readFileSync(`src/content/${file}.json`, 'utf8'))
const LANGS = {
  it: { locale: 'it_IT', prefix: '', site: json('site'), projects: json('projects'), ui: json('ui.it') },
  en: { locale: 'en_GB', prefix: 'en', site: json('site.en'), projects: json('projects.en'), ui: json('ui.en') },
}
const name = LANGS.it.site.hero.title
const template = readFileSync('dist/index.html', 'utf8')

const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function replace(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`index.html: non trovo ${pattern}`)
  return html.replace(pattern, () => value)
}

/** Indirizzo pubblico di una rotta: '' è la home, l'inglese sta sotto /en. */
const address = (lang, route) => `${BASE}/${[LANGS[lang].prefix, route].filter(Boolean).join('/')}`

/** Il noscript del modello è italiano: qui la frase in inglese. */
const noscript = `<p>${escape(LANGS.it.ui.noscript)}</p>`
const noscriptEn = `<p>${escape(LANGS.en.ui.noscript)}</p>`
if (!template.includes(noscript)) throw new Error('index.html: non trovo il testo del noscript')

function page(lang, { route, title, description, image }) {
  const { locale, prefix } = LANGS[lang]
  const imagePath = [prefix, image].filter(Boolean).join('/')
  if (!existsSync(`dist/og/${imagePath}.jpg`)) throw new Error(`manca public/og/${imagePath}.jpg: node scripts/anteprime.mjs`)
  const url = address(lang, route)
  const picture = `${BASE}/og/${imagePath}.jpg`
  const meta = [
    ['property', 'og:type', 'website'],
    ['property', 'og:locale', locale],
    ['property', 'og:locale:alternate', LANGS[lang === 'it' ? 'en' : 'it'].locale],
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
  // L'italiano è la lingua predefinita.
  const alternates = [['it', 'it'], ['en', 'en'], ['x-default', 'it']].map(
    ([hreflang, target]) => `    <link rel="alternate" hreflang="${hreflang}" href="${escape(address(target, route))}" />`,
  )
  const links = [`    <link rel="canonical" href="${escape(url)}" />`, ...alternates]
  let html = replace(template, /<html lang="it">/, `<html lang="${lang}">`)
  if (lang === 'en') html = html.replace(noscript, () => noscriptEn)
  html = replace(html, /<title>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`)
  html = replace(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${escape(description)}" />`)
  return replace(html, /\s*<\/head>/, `\n${links.join('\n')}\n${meta.join('\n')}\n  </head>`)
}

function pagesOf(lang) {
  const { site, projects, ui } = LANGS[lang]
  return [
    { route: '', title: name, description: site.hero.subtitle, image: 'sito' },
    { route: 'progetti', title: `${ui.projects} — ${name}`, description: ui.projectsDescription.replace('{name}', name), image: 'sito' },
    { route: 'chi-sono', title: `${ui.about} — ${name}`, description: site.hero.subtitle, image: 'sito' },
    ...projects.map((p) => ({ route: `progetti/${p.slug}`, title: `${p.title} — ${name}`, description: p.summary, image: p.slug })),
  ]
}

mkdirSync('dist/progetti', { recursive: true })
mkdirSync('dist/en/progetti', { recursive: true })
let count = 0
for (const lang of Object.keys(LANGS)) {
  const { prefix } = LANGS[lang]
  for (const entry of pagesOf(lang)) {
    const file = [prefix, entry.route].filter(Boolean).join('/') || 'index'
    writeFileSync(`dist/${file}.html`, page(lang, entry))
    count++
  }
}
// GitHub Pages serve /en da en.html e /en/ (con la barra) da en/index.html.
copyFileSync('dist/en.html', 'dist/en/index.html')
// 404.html copre tutto il resto (anche /en/*): la app mostra la sua pagina di errore, senza anteprima.
// Senza JavaScript non si sa quale lingua serva: il messaggio è in entrambe.
writeFileSync('dist/404.html', template.replace(noscript, () => `${noscript}\n        ${noscriptEn.replace('<p>', '<p lang="en">')}`))
// Mappa per i motori di ricerca: ogni rotta nelle due lingue, con il rimando reciproco.
const entries = pagesOf('it').flatMap(({ route }) =>
  Object.keys(LANGS).map((lang) => {
    const links = Object.keys(LANGS)
      .map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${escape(address(l, route))}" />`)
      .join('\n')
    return `  <url>\n    <loc>${escape(address(lang, route))}</loc>\n${links}\n  </url>`
  }),
)
writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`,
)
console.log(`${count} pagine + 404, sitemap con ${entries.length} indirizzi`)
