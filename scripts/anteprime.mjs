// Disegna le immagini di anteprima (1200x630) in public/og/ e public/og/en/. Si esegue a mano quando cambiano titoli o immagini:
//   node scripts/anteprime.mjs      (richiede Google Chrome e macOS per la conversione in JPEG)
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const json = (name) => JSON.parse(readFileSync(`src/content/${name}.json`, 'utf8'))
// L'italiano in public/og/, l'inglese in public/og/en/.
const LANGS = [
  { folder: 'public/og', site: json('site'), projects: json('projects') },
  { folder: 'public/og/en', site: json('site.en'), projects: json('projects.en') },
]
const file = (path) => pathToFileURL(resolve(path)).href
const font = file('node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2')
const img = (path) => `<img src="${file('public/img/' + path)}">`

const WHITE = '#ffffff', INK = '#141218'
// colori dei campi, come in src/styles/tokens.css
const looks = {
  unimarket: ['#0c5a48', WHITE, img('unimarket/home.png'), 'shot'],
  'smart-document-ai': [WHITE, INK, img('smart-document-ai/lr_2e-5_loss.png'), 'chart'],
  sidequest: ['#ff7a33', INK, ['Homepage', 'EnergyScreen', 'DailyTimeline'].map((n) => img(`sidequest/${n}.png`)).join(''), 'phones'],
  'agenda-smart': ['#ffd426', INK, 'I = (S·w1) + (H·w2) − (T·w3)', 'formula'],
  'campagna-beauty': ['#5c1027', WHITE, img('campagna-beauty/1.png'), 'poster'],
  'bi-automotive': ['#a8d8ff', INK, 'OLAP', 'word'],
  'webapp-php': ['#cbb8ff', INK, 'CRUD', 'word'],
  'java-bike-rental': ['#c8f25a', INK, 'Bici', 'word'],
}

const cardsOf = ({ site, projects }) => [
  { name: 'sito', bg: '#2a2fd4', fg: WHITE, title: site.hero.title, text: site.hero.subtitle, art: '', kind: 'name' },
  ...projects.map((p) => {
    const [bg, fg, art, kind] = looks[p.slug]
    return { name: p.slug, bg, fg, title: p.title, text: p.context ?? '', art, kind }
  }),
]

const html = ({ bg, fg, title, art, kind, text }, author) => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: A; font-weight: 100 900; font-stretch: 62% 125%; src: url('${font}'); }
* { margin: 0; padding: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: ${bg}; color: ${fg}; font-family: A; }
h1 { position: absolute; left: 70px; top: 64px; width: 1060px; font-weight: 900; font-stretch: 125%; line-height: .95;
     letter-spacing: -.02em; font-size: ${title.length > 30 ? 62 : title.length > 14 ? 80 : 118}px; }
.text { position: absolute; left: 70px; bottom: 112px; width: ${kind === 'name' ? 900 : 440}px; font-size: ${kind === 'name' ? 40 : 28}px; line-height: 1.3; font-weight: 500; }
.by { position: absolute; left: 70px; bottom: 44px; font-size: 24px; font-weight: 800; }
.art { position: absolute; }
.shot { left: 560px; top: 270px; width: 720px; }
.chart { left: 570px; top: 170px; width: 580px; }
.chart img { width: 100%; box-shadow: 0 20px 60px #0004; border-radius: 10px; }
.shot img { width: 100%; box-shadow: 0 20px 60px #0005; border-radius: 10px; }
.phones { left: 570px; top: 260px; display: flex; gap: 20px; }
.phones img { width: 205px; border-radius: 22px; box-shadow: 0 20px 50px #0004; }
.poster { left: 760px; top: 230px; width: 370px; }
.poster img { width: 100%; border-radius: 10px; }
.word { right: 60px; bottom: 30px; font-size: 230px; font-weight: 900; font-stretch: 75%; line-height: .8; }
.formula { left: 70px; top: 270px; width: 1100px; font-size: 76px; font-weight: 900; font-stretch: 75%; white-space: nowrap; }
body.has-formula .text { display: none; }
body.has-name h1 { font-size: 150px; top: 80px; width: 900px; text-transform: uppercase; }
</style><body class="has-${kind}"><h1>${title}</h1><div class="art ${kind}">${art}</div><p class="text">${text}</p>
<p class="by">${kind === 'name' ? 'niccolorivera.github.io' : author}</p></body>`

for (const content of LANGS) {
  const work = mkdtempSync(join(tmpdir(), 'og-'))
  mkdirSync(content.folder, { recursive: true })
  const cards = cardsOf(content)
  for (const card of cards) {
    const page = join(work, `${card.name}.html`)
    const png = join(work, `${card.name}.png`)
    writeFileSync(page, html(card, content.site.hero.title))
    execFileSync(CHROME, ['--headless', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
      '--virtual-time-budget=3000', '--window-size=1200,630', `--screenshot=${png}`, pathToFileURL(page).href], { stdio: 'ignore' })
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', png, '--out', `${content.folder}/${card.name}.jpg`], { stdio: 'ignore' })
  }
  console.log(`${cards.length} anteprime in ${content.folder}/`)
}
