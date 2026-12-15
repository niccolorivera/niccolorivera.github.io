import { existsSync } from 'node:fs'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { contentFor } from './content'
import uiEn from './content/ui.en.json'
import uiIt from './content/ui.it.json'
import { routes } from './routes'

const italian = contentFor('it')
const english = contentFor('en')

beforeAll(() => {
  // jsdom non implementa lo scroll.
  window.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
})
afterEach(cleanup)

function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
}

const TO_ITALIAN = uiIt.readInThisLanguage
const TO_ENGLISH = uiEn.readInThisLanguage
const PAGES = ['/', '/progetti', '/chi-sono', ...italian.projects.map((p) => `/progetti/${p.slug}`), '/non-esiste']
const inEnglish = (path: string) => (path === '/' ? '/en' : `/en${path}`)

/** Tutte le stringhe di un oggetto, con il loro percorso: forma e testi si confrontano da qui. */
function leaves(value: unknown, path = ''): [string, unknown][] {
  if (value === null || typeof value !== 'object') return [[path, value]]
  return Object.entries(value).flatMap(([key, child]) => leaves(child, `${path}.${key}`))
}
const shape = (value: unknown) => leaves(value).map(([path, leaf]) => `${path}:${typeof leaf}`).sort()

/** Nomi e termini tecnici uguali nelle due lingue. Ogni altro testo identico è una traduzione dimenticata. */
const SAME = `7|A2|C1|Accuracy|Adaptive UX|Agenda Smart|Bici|Brand|Branding|CRUD|Calm technology|Concept|Data mining|Data warehouse|
DistilBERT|Excel|F-measure|F1|FAISS|Figma|Fine-tuning|GitHub|HTML/CSS|Home|Hotel & Bar La Pigna, Bardonecchia|
IDOR / Broken Access Control|Interaction design|J48|Java|Java Bike Rental System|Learning rate 2e-5|Learning rate 5e-5|
Liceo Galileo Ferraris|Login|MySQL|Naive Bayes|Niccolò Rivera|Noleggio|OLAP|OLAP in Excel|OOP|OWASP Top 10|Ollama|
PDF, TXT, Markdown|PHP|PHP, MySQL|Persona|Personas|Python|RAG|React|Recommendation system|SQL|SQL Injection|SideQuest|
Smart Document AI|Stored XSS|Streamlit|Tailwind|Timeline|TypeScript|UX/UI|UniMarket|User research|Vite|WEKA|XAMPP`
  .split('|')
  .map((term) => term.trim())
const NOT_TEXT = /\.(slug|src|github|email|cv|formula|prototype\.url)$|\.previews\.\d+$/

describe('le due lingue hanno le stesse chiavi', () => {
  it.each([
    ['ui', uiIt, uiEn],
    ['site', italian.site, english.site],
    ['projects', italian.projects, english.projects],
  ])('%s', (_, it, en) => {
    expect(shape(en)).toEqual(shape(it))
    for (const [path, leaf] of leaves(en)) expect(String(leaf).trim(), path).not.toBe('')
  })

  it('nessun testo lasciato in italiano', () => {
    const it = new Map(leaves([uiIt, italian.site, italian.projects]))
    for (const [path, text] of leaves([uiEn, english.site, english.projects]))
      if (typeof text === 'string' && !NOT_TEXT.test(path) && text === it.get(path)) expect(SAME, path).toContain(text)
  })

  it('stessi progetti, con gli stessi dati non linguistici', () => {
    const data = (projects: typeof italian.projects) =>
      projects.map(({ slug, order, featured, github, formula, images }) => ({
        slug, order, featured, github, formula, images: images?.map((i) => i.src),
      }))
    expect(data(english.projects)).toEqual(data(italian.projects))
    // Cambia solo il CV: ogni lingua scarica il proprio.
    expect({ ...english.site.contacts, cv: '' }).toEqual({ ...italian.site.contacts, cv: '' })
    expect(english.site.contacts.cv).not.toBe(italian.site.contacts.cv)
    for (const p of english.projects) expect(p.summary.length, p.slug).toBeLessThanOrEqual(140)
  })
})

/** Nomi propri e nomi di classi Java, che restano come sono. */
const PROPER = /Niccolò|Liceo Galileo Ferraris|Hotel & Bar La Pigna|UniMarketSicuro|\b(Bici|Persona|Noleggio)\b/g
const ITALIAN_WORDS =
  /(?<![\p{L}-])(il|lo|la|le|gli|un|una|di|del|della|dei|delle|che|per|con|non|nel|nella|sono|questo|anche|più|è|e|ed|ho|al|alla|dal|sul|su)(?![\p{L}-])|[àèéìòù]/iu

/** Testi italiani che hanno una traduzione diversa: non devono comparire in inglese. */
const translated = (() => {
  const en = new Map(leaves([uiEn, english.site, english.projects]))
  return leaves([uiIt, italian.site, italian.projects])
    .filter(([path, text]) => typeof text === 'string' && text !== en.get(path) && text.trim().length > 3)
    .map(([, text]) => (text as string).replace(/\{\w+\}/g, '').trim())
})()

/** Testo visibile e testo per screen reader, un pezzo per riga; il link all'italiano è escluso. */
function texts() {
  const body = document.body.cloneNode(true) as HTMLElement
  body.querySelector(`a[aria-label="${TO_ITALIAN}"]`)!.remove()
  const found = [document.title]
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) found.push(walker.currentNode.textContent!)
  for (const node of body.querySelectorAll('*'))
    for (const name of ['aria-label', 'alt', 'title', 'placeholder'])
      if (node.hasAttribute(name)) found.push(node.getAttribute(name)!)
  return found
}

describe('pagine inglesi', () => {
  it.each(PAGES.map(inEnglish))('%s: lang="en" e nessun testo italiano', (path) => {
    renderAt(path)
    expect(document.documentElement.lang).toBe('en')
    for (const text of texts()) {
      expect(text.replace(PROPER, '')).not.toMatch(ITALIAN_WORDS)
      for (const original of translated)
        expect(new RegExp(`(?<!\\p{L})${original.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u').test(text), `"${original}" in "${text}"`).toBe(false)
    }
  })

  it.each(PAGES.map(inEnglish))('%s: i link interni restano in inglese', (path) => {
    renderAt(path)
    const switcher = screen.getByRole('link', { name: TO_ITALIAN })
    const internal = [...document.querySelectorAll('a[href^="/"]')]
      .filter((a) => a !== switcher)
      .map((a) => a.getAttribute('href')!)
      .filter((href) => !/^\/(img|cv)\//.test(href))
    expect(internal.length).toBeGreaterThan(0)
    for (const href of internal) expect(href).toMatch(/^\/en(\/|$)/)
  })

  it('il CV è in inglese e il README dice di essere in italiano', () => {
    renderAt('/en/progetti/sidequest')
    expect(screen.getByRole('link', { name: /README on GitHub \(in Italian\)/ }).getAttribute('hreflang')).toBe('it')
    const cv = screen.getByRole('link', { name: 'Download CV (PDF)' })
    expect(cv.getAttribute('href')).toBe('/cv/Niccolo-Rivera-CV-EN.pdf')
    expect(existsSync(`public${cv.getAttribute('href')}`)).toBe(true)
  })
})

describe('cambio lingua', () => {
  const link = (name: string) => screen.getByRole('link', { name })
  const attributes = (element: HTMLElement) =>
    ['href', 'hreflang', 'lang'].map((name) => element.getAttribute(name)).concat(element.textContent)

  it.each(PAGES)('%s: un solo link alla stessa pagina nell’altra lingua', (path) => {
    renderAt(path)
    expect(document.documentElement.lang).toBe('it')
    expect(attributes(link(TO_ENGLISH))).toEqual([inEnglish(path), 'en', 'en', 'EN'])
    expect(screen.queryByRole('link', { name: TO_ITALIAN })).toBeNull()
    cleanup()
    renderAt(inEnglish(path))
    expect(attributes(link(TO_ITALIAN))).toEqual([path, 'it', 'it', 'IT'])
    expect(screen.queryByRole('link', { name: TO_ENGLISH })).toBeNull()
  })

  it('cambia lingua, aggiorna lang e titolo, e porta il focus sull’h1', async () => {
    renderAt('/chi-sono')
    await userEvent.click(link(TO_ENGLISH))
    expect(document.documentElement.lang).toBe('en')
    expect(document.title).toBe('About me — Niccolò Rivera')
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1, name: 'About me' }))
  })

  it('con #contatti il focus resta sui contatti, che sono ciò che si vede', async () => {
    renderAt('/chi-sono#contatti')
    expect(document.activeElement).toBe(screen.getByRole('contentinfo'))
    await userEvent.click(link(TO_ENGLISH))
    expect(document.documentElement.lang).toBe('en')
    expect(document.activeElement).toBe(screen.getByRole('contentinfo'))
    await userEvent.click(link(TO_ITALIAN))
    expect(document.activeElement).toBe(screen.getByRole('contentinfo'))
  })
})
