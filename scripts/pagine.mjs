// GitHub Pages risponde 200 solo per i file che esistono: copia la app in un file per ogni rotta.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'

const projects = JSON.parse(readFileSync('src/content/projects.json', 'utf8'))
const routes = ['progetti', 'chi-sono', ...projects.map(({ slug }) => `progetti/${slug}`)]

mkdirSync('dist/progetti', { recursive: true })
for (const route of routes) copyFileSync('dist/index.html', `dist/${route}.html`)
// 404.html copre tutto il resto: la app mostra la sua pagina di errore.
copyFileSync('dist/index.html', 'dist/404.html')
console.log(`${routes.length} rotte + 404`)
