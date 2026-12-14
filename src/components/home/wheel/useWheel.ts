import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react'

/** Ogni quanto la ruota avanza da sola. */
export const AUTOPLAY_MS = 5000
/** Quanto resta ferma dopo l'ultimo tocco. */
export const TOUCH_HOLD_MS = 10000
/** Sotto questa distanza il gesto resta un click. */
const DRAG_THRESHOLD = 8
/** Trascinamento minimo che cambia progetto anche se è meno di mezzo passo. */
const SWIPE_THRESHOLD = 40
const MAX_STEPS = 3
const WHEEL_THRESHOLD = 60
/** Un gesto del trackpad finisce quando gli eventi (inerzia compresa) si fermano per tanto così. */
export const WHEEL_IDLE_MS = 200
const MEMORY_KEY = 'ruota-progetti'

export const mod = (value: number, count: number) => ((value % count) + count) % count

/** Distanza più breve, con segno, da `from` a `to` su una ruota di `count` posti. */
export function shortest(to: number, from: number, count: number) {
  const forward = mod(to - from, count)
  return forward > count / 2 ? forward - count : forward
}

/** Progetto davanti e pausa scelta, per ritrovarli tornando alla home nella stessa sessione. */
function remembered(): { index: number; paused: boolean } {
  try {
    const saved = JSON.parse(sessionStorage.getItem(MEMORY_KEY) ?? '{}')
    return { index: Number.isInteger(saved.index) ? saved.index : 0, paused: saved.paused === true }
  } catch {
    // Archivio non disponibile o illeggibile: si parte dal primo.
    return { index: 0, paused: false }
  }
}

function useMedia(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia?.(query).matches ?? false)
  useEffect(() => {
    const media = window.matchMedia?.(query)
    if (!media) return
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])
  return matches
}

function useDocumentHidden() {
  const [hidden, setHidden] = useState(() => document.hidden)
  useEffect(() => {
    const update = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])
  return hidden
}

interface Options {
  count: number
  /** Pixel di trascinamento che valgono un passo, misurati sull'area dei gesti. */
  stepSize: (stage: HTMLElement) => number
}

/**
 * Stato di una ruota di progetti: posizione, rotazione automatica e gesti.
 * `position` cresce senza limiti, così la rotazione non torna mai indietro al giro successivo.
 */
export function useWheel({ count, stepSize }: Options) {
  const [saved] = useState(remembered)
  const [position, setPosition] = useState(() => mod(saved.index, count || 1))
  /** Spostamento, in passi, mentre si trascina. */
  const [drag, setDrag] = useState<number | null>(null)
  /** Progetto da annunciare: solo dopo un'azione dell'utente. */
  const [announced, setAnnounced] = useState<number | null>(null)
  const [paused, setPaused] = useState(saved.paused)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [touch, setTouch] = useState(0)
  const hidden = useDocumentHidden()
  const reduced = useMedia('(prefers-reduced-motion: reduce)')

  const current = mod(position, count)
  const running = count > 1 && !reduced && !paused && !hovered && !focused && !touch && !hidden && drag === null

  useEffect(() => {
    try {
      sessionStorage.setItem(MEMORY_KEY, JSON.stringify({ index: current, paused }))
    } catch {
      // Senza archivio la ruota funziona lo stesso.
    }
  }, [current, paused])

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => {
      setAnnounced(null)
      setPosition((value) => value + 1)
    }, AUTOPLAY_MS)
    return () => clearTimeout(timer)
  }, [running, position])

  useEffect(() => {
    if (!touch) return
    const timer = setTimeout(() => setTouch(0), TOUCH_HOLD_MS)
    return () => clearTimeout(timer)
  }, [touch])

  const step = useCallback(
    (delta: number, announce = true) => {
      setPosition((value) => {
        if (announce) setAnnounced(mod(value + delta, count))
        return value + delta
      })
    },
    [count],
  )

  const select = useCallback(
    (index: number, announce = true) => {
      setPosition((value) => value + shortest(index, value, count))
      setAnnounced(announce ? index : null)
    },
    [count],
  )

  /* Trascinamento e swipe: solo orizzontali, lo scorrimento verticale resta della pagina. */
  const gesture = useRef<{ id: number; x: number; y: number; size: number; dx: number; moved: boolean } | null>(null)
  const dragged = useRef(false)
  const pointing = useRef(false)

  /** Chiude il gesto senza cambiare progetto. */
  const abort = useCallback(() => {
    pointing.current = false
    if (!gesture.current) return
    gesture.current = null
    setDrag(null)
  }, [])

  // Il rilascio può avvenire fuori dalla ruota (o non avvenire): si ascolta anche la finestra.
  useEffect(() => {
    const events = ['pointerup', 'pointercancel', 'blur']
    for (const name of events) window.addEventListener(name, abort)
    return () => {
      for (const name of events) window.removeEventListener(name, abort)
    }
  }, [abort])

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    pointing.current = true
    dragged.current = false
    if (gesture.current || event.button !== 0) return
    const size = stepSize(event.currentTarget) || 320
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, size, dx: 0, moved: false }
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    // Nessun tasto premuto: il rilascio è andato perso.
    if (!event.buttons) return abort()
    start.dx = event.clientX - start.x
    if (!start.moved) {
      if (Math.abs(start.dx) < DRAG_THRESHOLD || Math.abs(start.dx) < Math.abs(event.clientY - start.y)) return
      start.moved = true
      dragged.current = true
      event.currentTarget.setPointerCapture?.(event.pointerId)
    }
    // Con movimento ridotto la ruota non segue il dito: cambia al rilascio.
    setDrag(reduced ? 0 : -start.dx / start.size)
  }

  function onPointerEnd(event: PointerEvent<HTMLElement>) {
    pointing.current = false
    if (event.pointerType === 'touch') setTouch(Date.now())
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    gesture.current = null
    setDrag(null)
    if (!start.moved || event.type === 'pointercancel') return
    let steps = Math.round(-start.dx / start.size)
    if (!steps && Math.abs(start.dx) > SWIPE_THRESHOLD) steps = -Math.sign(start.dx)
    if (steps) step(Math.max(-MAX_STEPS, Math.min(MAX_STEPS, steps)))
  }

  /* Scorrimento orizzontale del trackpad. Serve un listener non passivo per fermare "indietro". */
  const stageRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let total = 0
    let stepped = false
    let idle: ReturnType<typeof setTimeout>
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
      event.preventDefault()
      clearTimeout(idle)
      idle = setTimeout(() => {
        total = 0
        stepped = false
      }, WHEEL_IDLE_MS)
      // Un passo per gesto: l'inerzia che segue non fa avanzare ancora.
      if (stepped) return
      total += event.deltaX
      if (Math.abs(total) < WHEEL_THRESHOLD) return
      stepped = true
      step(Math.sign(total))
    }
    stage.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      clearTimeout(idle)
      stage.removeEventListener('wheel', onWheel)
    }
  }, [step])

  return {
    position,
    current,
    offset: position + (drag ?? 0),
    dragging: drag !== null,
    announced,
    paused,
    reduced,
    running,
    step,
    select,
    togglePause() {
      // "Riprendi" vale subito, anche se il puntatore o il focus sono ancora sulla ruota.
      if (paused) {
        setHovered(false)
        setFocused(false)
        setTouch(0)
      }
      setPaused(!paused)
    },
    /** Vero mentre il puntatore è premuto: il focus da click non deve spostare la ruota. */
    isPointing: () => pointing.current,
    /** Per l'intera ruota: cosa la tiene ferma e i comandi da tastiera. */
    regionProps: {
      // Anche il tocco sui pulsanti ferma la rotazione per un po'.
      onPointerDown: (event: PointerEvent) => {
        if (event.pointerType === 'touch') setTouch(Date.now())
      },
      onPointerEnter: (event: PointerEvent) => event.pointerType === 'mouse' && setHovered(true),
      onPointerLeave: (event: PointerEvent) => event.pointerType === 'mouse' && setHovered(false),
      onFocus: () => setFocused(true),
      onBlur: (event: FocusEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      },
    },
    /** Per l'area delle finestre: i gesti. */
    stageProps: {
      ref: stageRef,
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onLostPointerCapture: (event: PointerEvent) => {
        // Il tocco cede la cattura del link all'area: conta solo quella dell'area.
        if (event.target === event.currentTarget) abort()
      },
      onDragStart: (event: { preventDefault: () => void }) => event.preventDefault(),
      onClickCapture: (event: MouseEvent) => {
        // Il rilascio dopo un trascinamento non deve aprire un progetto.
        if (dragged.current && event.detail > 0) {
          event.preventDefault()
          event.stopPropagation()
        }
      },
    },
    arrowOf: (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return 0
      return event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    },
  }
}

export type Wheel = ReturnType<typeof useWheel>
