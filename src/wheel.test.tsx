import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { AUTOPLAY_MS, TOUCH_HOLD_MS, WHEEL_IDLE_MS } from './components/home/wheel/useWheel'
import { contentFor } from './content'
import { routes } from './routes'

const { projects } = contentFor('it')

beforeAll(() => {
  window.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
})
afterEach(() => {
  cleanup()
  sessionStorage.clear()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function renderAt(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

const region = () => screen.getByRole('region', { name: 'Tutti i progetti, a rotazione' })
const stage = () => region().querySelector<HTMLElement>('.wheel-stage')!
const now = () => region().querySelector('.wheel-now')!.textContent
const announced = () => within(region()).getByRole('status').textContent
const button = (name: string) => within(region()).getByRole('button', { name })
const shown = (index: number) => `${projects[index].title} ${index + 1} di 8`
const links = () => within(region()).getAllByRole('link')
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms))

/** jsdom non conosce i PointerEvent: si usano MouseEvent con lo stesso nome. */
const pointer = (target: Element, type: string, init: MouseEventInit = {}, pointerType = 'mouse') =>
  fireEvent(
    target,
    Object.assign(new MouseEvent(type, { bubbles: true, button: 0, buttons: type === 'pointerup' ? 0 : 1, ...init }), { pointerId: 1, pointerType }),
  )

function swipe(dx: number, dy = 0) {
  const target = region().querySelector('.win')!
  pointer(target, 'pointerdown', { clientX: 200, clientY: 200 })
  pointer(target, 'pointermove', { clientX: 200 + dx, clientY: 200 + dy })
  pointer(target, 'pointerup', { clientX: 200 + dx, clientY: 200 + dy })
  return target
}

describe('ruota dei progetti', () => {
  it.each([
    ['/', 'it', 'Tutti i progetti, a rotazione', ''],
    ['/en', 'en', 'All projects, rotating', '/en'],
  ] as const)('%s: un link per ciascuno degli otto progetti', (path, lang, name, prefix) => {
    renderAt(path)
    const wheel = screen.getByRole('region', { name })
    const hrefs = within(wheel).getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(contentFor(lang).projects.map((p) => `${prefix}/progetti/${p.slug}`))
    expect(wheel.querySelectorAll('.win')).toHaveLength(8)
  })

  it('precedente e successivo cambiano progetto, lo annunciano e fanno il giro', () => {
    renderAt()
    expect(now()).toBe(shown(0))
    expect(announced()).toBe('')
    fireEvent.click(button('Progetto precedente'))
    expect(now()).toBe(shown(7))
    expect(announced()).toBe(`${projects[7].title}, 8 di 8`)
    fireEvent.click(button('Progetto successivo'))
    expect(now()).toBe(shown(0))
  })

  it('il focus porta davanti il progetto e le frecce spostano focus e ruota', async () => {
    renderAt()
    act(() => links()[4].focus())
    expect(now()).toBe(shown(4))
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(links()[5])
    expect(now()).toBe(shown(5))
    act(() => button('Progetto successivo').focus())
    await userEvent.keyboard('{ArrowLeft}')
    expect(now()).toBe(shown(4))
    expect(announced()).toContain('5 di 8')
  })

  it('un clic su una finestra di lato la porta davanti, il secondo la apre', async () => {
    const router = renderAt()
    const side = region().querySelectorAll<HTMLElement>('.win')[1]
    await userEvent.click(side)
    expect(router.state.location.pathname).toBe('/')
    expect(now()).toBe(shown(1))
    await userEvent.click(side)
    expect(router.state.location.pathname).toBe(`/progetti/${projects[1].slug}`)
  })

  it('lo swipe orizzontale cambia progetto senza aprirlo, quello verticale no', () => {
    const router = renderAt()
    fireEvent.click(swipe(-60), { detail: 1 })
    expect(now()).toBe(shown(1))
    expect(router.state.location.pathname).toBe('/')
    swipe(60)
    expect(now()).toBe(shown(0))
    swipe(-20, 90)
    expect(now()).toBe(shown(0))
  })

  it('lo scorrimento orizzontale del trackpad gira la ruota, quello verticale resta alla pagina', () => {
    renderAt()
    expect(fireEvent.wheel(stage(), { deltaY: 200, deltaX: 10 })).toBe(true)
    expect(now()).toBe(shown(0))
    expect(fireEvent.wheel(stage(), { deltaX: 90 })).toBe(false)
    expect(now()).toBe(shown(1))
  })

  it('un gesto del trackpad, con la sua inerzia, vale un passo solo', () => {
    vi.useFakeTimers()
    renderAt()
    for (const deltaX of [40, 90, 120, 100, 70, 50, 30, 20, 10, 5]) {
      fireEvent.wheel(stage(), { deltaX })
      wait(WHEEL_IDLE_MS / 2)
    }
    expect(now()).toBe(shown(1))
    wait(WHEEL_IDLE_MS)
    fireEvent.wheel(stage(), { deltaX: 90 })
    expect(now()).toBe(shown(2))
  })

  it.each([
    ['il rilascio avviene fuori', () => fireEvent(window, new MouseEvent('pointerup'))],
    ['la pagina perde il focus', () => fireEvent(window, new Event('blur'))],
    ['il puntatore torna senza tasto', () => {}],
  ])('un gesto lasciato a metà si chiude: %s', (_, end) => {
    renderAt()
    const target = region().querySelector('.win')!
    pointer(target, 'pointerdown', { clientX: 200, clientY: 200 })
    pointer(target, 'pointermove', { clientX: 200, clientY: 320 })
    act(() => void end())
    pointer(target, 'pointermove', { clientX: 40, clientY: 200, buttons: 0 })
    expect(stage().dataset.dragging).toBeUndefined()
    pointer(target, 'pointerup', { clientX: 40, clientY: 200 })
    expect(now()).toBe(shown(0))
  })

  it.each(['metaKey', 'ctrlKey', 'shiftKey'])('con %s il clic su una finestra di lato resta un link normale', (key) => {
    renderAt()
    const side = region().querySelectorAll('.win')[1]
    pointer(side, 'pointerdown')
    // Non annullato: l'apertura in un'altra scheda la fa il browser.
    expect(fireEvent.click(side, { detail: 1, [key]: true })).toBe(true)
    expect(now()).toBe(shown(0))
  })

  it('il focus da tastiera riporta in vista l’area delle finestre', async () => {
    renderAt()
    const scroll = vi.mocked(Element.prototype.scrollIntoView)
    scroll.mockClear()
    act(() => links()[7].focus())
    await vi.waitFor(() => expect(scroll.mock.contexts).toContain(stage()))
  })

  it('tornando alla home ritrova il progetto e la pausa', async () => {
    const router = renderAt()
    fireEvent.click(button('Progetto successivo'))
    fireEvent.click(button('Progetto successivo'))
    fireEvent.click(button('Ferma la rotazione'))
    await act(() => router.navigate(`/progetti/${projects[2].slug}`))
    await act(() => router.navigate(-1))
    expect(now()).toBe(shown(2))
    expect(button('Riprendi la rotazione')).toBeTruthy()
  })
})

describe('rotazione automatica', () => {
  function start() {
    vi.useFakeTimers()
    renderAt()
  }

  it('avanza da sola senza annunci, e il pulsante la ferma e la riprende', () => {
    start()
    wait(AUTOPLAY_MS)
    expect(now()).toBe(shown(1))
    expect(announced()).toBe('')
    fireEvent.click(button('Ferma la rotazione'))
    wait(AUTOPLAY_MS * 2)
    expect(now()).toBe(shown(1))
    fireEvent.click(button('Riprendi la rotazione'))
    wait(AUTOPLAY_MS)
    expect(now()).toBe(shown(2))
  })

  it('si ferma al passaggio del mouse', () => {
    start()
    pointer(stage(), 'pointerover')
    wait(AUTOPLAY_MS * 2)
    expect(now()).toBe(shown(0))
    pointer(stage(), 'pointerout')
    wait(AUTOPLAY_MS)
    expect(now()).toBe(shown(1))
  })

  it('si ferma con il focus', () => {
    start()
    act(() => button('Progetto successivo').focus())
    wait(AUTOPLAY_MS * 2)
    expect(now()).toBe(shown(0))
    act(() => button('Progetto successivo').blur())
    wait(AUTOPLAY_MS)
    expect(now()).toBe(shown(1))
  })

  it('dopo un tocco resta ferma per un po’', () => {
    start()
    pointer(stage(), 'pointerdown', {}, 'touch')
    pointer(stage(), 'pointerup', {}, 'touch')
    wait(AUTOPLAY_MS)
    expect(now()).toBe(shown(0))
    wait(TOUCH_HOLD_MS)
    wait(AUTOPLAY_MS)
    expect(now()).toBe(shown(1))
  })

  it('anche il tocco su un pulsante la ferma per un po’', () => {
    start()
    pointer(button('Progetto successivo'), 'pointerdown', {}, 'touch')
    fireEvent.click(button('Progetto successivo'))
    wait(AUTOPLAY_MS)
    expect(now()).toBe(shown(1))
    wait(TOUCH_HOLD_MS)
    wait(AUTOPLAY_MS)
    expect(now()).toBe(shown(2))
  })

  it('si ferma quando la scheda è nascosta', () => {
    start()
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
    fireEvent(document, new Event('visibilitychange'))
    wait(AUTOPLAY_MS * 2)
    expect(now()).toBe(shown(0))
    hidden.mockReturnValue(false)
    fireEvent(document, new Event('visibilitychange'))
    wait(AUTOPLAY_MS)
    expect(now()).toBe(shown(1))
  })

  it('con movimento ridotto non gira e non c’è il pulsante di pausa', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }))
    start()
    wait(AUTOPLAY_MS * 3)
    expect(now()).toBe(shown(0))
    expect(within(region()).queryByRole('button', { name: /rotazione/ })).toBeNull()
  })
})
