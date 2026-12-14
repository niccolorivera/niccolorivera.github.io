import { existsSync, readFileSync } from 'node:fs'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { contentFor, imageSize } from './content'
import { routes } from './routes'

const { projects, site } = contentFor('it')

beforeAll(() => {
  // jsdom non implementa lo scroll.
  window.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
})
afterEach(cleanup)

function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
}

const heading = () => screen.getByRole('heading', { level: 1 })

describe('rotte', () => {
  it.each(['/', '/progetti', '/chi-sono', ...projects.map((p) => `/progetti/${p.slug}`)])(
    '%s ha un solo h1, contatti e non è una 404',
    (path) => {
      renderAt(path)
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
      expect(heading().textContent).not.toBe('Pagina non trovata')
      expect(screen.getByRole('contentinfo').id).toBe('contatti')
    },
  )

  it.each(['/non-esiste', '/progetti/non-esiste'])('%s mostra la 404', (path) => {
    renderAt(path)
    expect(heading().textContent).toBe('Pagina non trovata')
    expect(document.title).toContain('Pagina non trovata')
  })
})

describe('navigazione', () => {
  it('al cambio pagina sposta il focus sull’h1 e aggiorna il titolo', async () => {
    renderAt('/')
    expect(document.activeElement).toBe(document.body)
    await userEvent.click(screen.getByRole('link', { name: 'UniMarket' }))
    expect(document.activeElement).toBe(heading())
    expect(document.title).toBe('UniMarket — Niccolò Rivera')
    expect(screen.getByRole('link', { name: 'Progetti' }).getAttribute('aria-current')).toBe('page')
  })

  it('"Contatti" porta il focus al footer', async () => {
    renderAt('/chi-sono')
    await userEvent.click(screen.getByRole('link', { name: 'Contatti' }))
    expect(document.activeElement).toBe(screen.getByRole('contentinfo'))
  })

  it('dall’ultimo progetto si torna al primo', () => {
    renderAt(`/progetti/${projects.at(-1)!.slug}`)
    expect(screen.getByRole('link', { name: new RegExp(`^Progetto successivo:\\s*${projects[0].title}$`) })).toBeTruthy()
  })
})

describe('home', () => {
  const bar = () => screen.getByRole('button', { name: 'Sposta la finestra UniMarket' })
  const windowOf = () => bar().closest('li')!

  it('ha una schermata per progetto in evidenza, anche senza usare le finestre', () => {
    renderAt('/')
    for (const p of projects.filter((p) => p.featured)) {
      expect(screen.getByRole('heading', { level: 2, name: p.title })).toBeTruthy()
      expect(screen.getByRole('link', { name: p.title })).toBeTruthy()
    }
  })

  it('le finestre si spostano con le frecce e tornano con Esc', async () => {
    renderAt('/')
    bar().focus()
    await userEvent.keyboard('{ArrowRight}{Shift>}{ArrowDown}{/Shift}')
    expect(windowOf().style.translate).toBe('24px 96px')
    await userEvent.keyboard('{Escape}')
    expect(windowOf().style.translate).toBe('0px')
  })

  it('il trascinamento sposta la finestra senza aprire il progetto', () => {
    renderAt('/')
    const link = screen.getByRole('link', { name: 'Apri UniMarket' })
    // jsdom non conosce le coordinate dei PointerEvent: si usano MouseEvent con lo stesso nome.
    const fire = (type: string, x: number) =>
      fireEvent(link, Object.assign(new MouseEvent(type, { bubbles: true, clientX: x, button: 0 }), { pointerId: 1, pointerType: 'mouse' }))
    fire('pointerdown', 0)
    fire('pointermove', 40)
    fire('pointerup', 40)
    fireEvent.click(link, { detail: 1 })
    expect(windowOf().style.translate).toBe('40px')
    expect(document.title).toBe('Niccolò Rivera')
  })

  it('se cambia solo l’altezza, la finestra spostata rientra nella scrivania', async () => {
    renderAt('/')
    bar().focus()
    await userEvent.keyboard('{Shift>}{ArrowDown}{ArrowDown}{/Shift}')
    expect(windowOf().style.translate).toBe('0px 192px')
    // jsdom non impagina: scrivania alta 500, finestra che sborda di 130px.
    const rect = (bottom: number) => ({ left: 0, right: 100, top: 0, bottom, width: 100 }) as DOMRect
    const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return this.classList.contains('desk') ? rect(500) : { ...rect(630), top: 400 }
    })
    fireEvent(window, new Event('resize'))
    spy.mockRestore()
    expect(windowOf().style.translate).toBe('0px 62px')
  })

  it('"Metti in fila" riordina le finestre senza trascinare', async () => {
    renderAt('/')
    bar().focus()
    await userEvent.keyboard('{ArrowLeft}')
    await userEvent.click(screen.getByRole('button', { name: 'Metti in fila' }))
    expect(windowOf().style.translate).toBe('0px')
    expect(screen.getByRole('button', { name: 'Sparpaglia le finestre' })).toBeTruthy()
  })
})

describe('dati mancanti', () => {
  it.each(['/', '/progetti', '/chi-sono', '/non-esiste', ...projects.map((p) => `/progetti/${p.slug}`)])(
    '%s non mostra segnaposto "DA CONFERMARE"',
    (path) => {
      renderAt(path)
      expect(document.body.innerHTML).not.toMatch(/DA CONFERMARE/i)
    },
  )
})

describe('indice e gruppo', () => {
  it('/progetti ha un titolo e un solo link per ogni progetto', () => {
    renderAt('/progetti')
    for (const p of projects) {
      expect(screen.getByRole('heading', { level: 2, name: p.title })).toBeTruthy()
      expect(screen.getByRole('link', { name: p.title }).getAttribute('href')).toBe(`/progetti/${p.slug}`)
    }
  })

  it('la web app PHP è dichiarata come lavoro di gruppo, senza prima persona', () => {
    renderAt('/progetti/webapp-php')
    const text = screen.getByRole('article').textContent!
    expect(text).toMatch(/Progetto di gruppo, in tre/)
    expect(text).not.toMatch(/\b(ho|mio|mia)\b/i)
  })
})

describe('case study', () => {
  it('non disegna i blocchi senza dati', () => {
    renderAt('/progetti/webapp-php')
    expect(screen.queryByRole('img')).toBeNull()
    cleanup()
    renderAt('/progetti/agenda-smart')
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('UniMarket: tre schermate e sei coppie vulnerabilità/contromisura', () => {
    renderAt('/progetti/unimarket')
    expect(screen.getAllByRole('img')).toHaveLength(3)
    expect(screen.getAllByRole('term').map((t) => t.textContent)).toContain('Stored XSS')
    expect(screen.getByText('Token CSRF nelle richieste')).toBeTruthy()
    expect(projects[0].countermeasures?.items).toHaveLength(6)
    expect(screen.queryByRole('link', { name: /README/ })).toBeNull()
  })

  it.each([
    ['unimarket', /non è messa online/],
    ['sidequest', /non un'app pubblicata/],
  ])('%s mostra la nota', (slug, text) => {
    renderAt(`/progetti/${slug}`)
    expect(screen.getByRole('complementary', { name: 'Nota' }).textContent).toMatch(text)
  })

  it('senza disclaimer non disegna la nota', () => {
    renderAt('/progetti/agenda-smart')
    expect(screen.queryByRole('complementary')).toBeNull()
  })

  it('sostituisce un’immagine rotta con un riquadro non cliccabile', () => {
    renderAt('/progetti/smart-document-ai')
    const image = screen.getAllByRole<HTMLImageElement>('img')[0]
    const alt = image.alt
    fireEvent.error(image)
    expect(screen.getByText('Immagine non disponibile')).toBeTruthy()
    expect(screen.getByText(alt).closest('a')).toBeNull()
  })
})

describe('contenuti', () => {
  it('ogni immagine esiste e le dimensioni dichiarate sono quelle del file', () => {
    for (const { src } of projects.flatMap((p) => p.images ?? [])) {
      expect(existsSync(`public${src}`), src).toBe(true)
      const png = readFileSync(`public${src}`)
      expect(imageSize(src), src).toEqual({ width: png.readUInt32BE(16), height: png.readUInt32BE(20) })
    }
  })

  it('slug unici, sommari entro 140 caratteri', () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length)
    for (const p of projects) expect(p.summary.length, p.slug).toBeLessThanOrEqual(140)
  })
})

it('il link al CV punta a un PDF che esiste in public', () => {
  expect(site.contacts.cv).toMatch(/^\/cv\/[\w-]+\.pdf$/)
  expect(existsSync(`public${site.contacts.cv}`)).toBe(true)
})
