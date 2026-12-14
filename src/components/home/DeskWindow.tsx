import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { Link } from 'react-router'

export interface Offset {
  x: number
  y: number
}

const STEP = 24
const STEP_LARGE = 96
/** Sotto questa distanza il gesto resta un click. */
const DRAG_THRESHOLD = 5

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/** Intervalli di spostamento che tengono la finestra dentro la scrivania. */
function limits(element: HTMLElement, offset: Offset) {
  const bounds = element.closest('.desk')?.getBoundingClientRect()
  const rect = element.getBoundingClientRect()
  const free = { minX: -Infinity, maxX: Infinity, minY: -Infinity, maxY: Infinity }
  if (!bounds?.width) return free
  return {
    minX: offset.x + bounds.left - rect.left,
    maxX: offset.x + bounds.right - rect.right,
    minY: offset.y + bounds.top - rect.top,
    maxY: offset.y + bounds.bottom - rect.bottom,
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, Math.min(min, 0)), Math.max(max, 0))
}

/** Riporta dentro la scrivania una finestra già spostata, dopo un cambio di misure. */
export function keepInside(element: HTMLElement, offset: Offset): Offset {
  const area = limits(element, offset)
  return { x: clamp(offset.x, area.minX, area.maxX), y: clamp(offset.y, area.minY, area.maxY) }
}

interface DeskWindowProps {
  slot: number
  title: string
  to: string
  moveLabel: string
  openLabel: string
  offset: Offset
  stack: number
  helpId: string
  style?: CSSProperties
  onMove: (offset: Offset) => void
  onRaise: () => void
  children: ReactNode
}

export function DeskWindow({ slot, title, to, moveLabel, openLabel, offset, stack, helpId, style, onMove, onRaise, children }: DeskWindowProps) {
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ id: number; x: number; y: number; origin: Offset; area: ReturnType<typeof limits> } | null>(null)
  const moved = useRef(false)

  function handlePointerDown(event: PointerEvent<HTMLLIElement>) {
    moved.current = false
    if (drag.current || event.button !== 0) return
    // Col tocco si trascina solo dalla barra: sul resto la pagina deve poter scorrere.
    if (event.pointerType === 'touch' && !(event.target as Element).closest('.window-bar')) return
    onRaise()
    // Cattura subito, sull'elemento premuto: il rilascio arriva anche fuori e il click resta sul link.
    ;(event.target as Element).setPointerCapture?.(event.pointerId)
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      origin: offset,
      area: limits(event.currentTarget, offset),
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLLIElement>) {
    const start = drag.current
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (!moved.current) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return
      moved.current = true
      setDragging(true)
    }
    const { area, origin } = start
    onMove({ x: clamp(origin.x + dx, area.minX, area.maxX), y: clamp(origin.y + dy, area.minY, area.maxY) })
  }

  function endDrag(event: PointerEvent) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    setDragging(false)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Escape') return onMove({ x: 0, y: 0 })
    const direction = ARROWS[event.key]
    if (!direction) return
    event.preventDefault()
    const step = event.shiftKey ? STEP_LARGE : STEP
    const area = limits(event.currentTarget.parentElement!, offset)
    onMove({
      x: clamp(offset.x + direction[0] * step, area.minX, area.maxX),
      y: clamp(offset.y + direction[1] * step, area.minY, area.maxY),
    })
  }

  return (
    <li
      className="desk-window"
      data-slot={slot}
      data-dragging={dragging || undefined}
      style={{ ...style, translate: `${offset.x}px ${offset.y}px`, zIndex: stack }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDragStart={(event) => event.preventDefault()}
      onFocus={onRaise}
      onClickCapture={(event) => {
        // Il rilascio dopo un trascinamento non deve aprire il progetto.
        if (moved.current && event.detail > 0) {
          event.preventDefault()
          event.stopPropagation()
        }
      }}
    >
      <button
        type="button"
        className="window-bar"
        aria-label={moveLabel}
        aria-describedby={helpId}
        onKeyDown={handleKeyDown}
      >
        <span>{title}</span>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.5">
          <path d="M1 3h12M1 7h12M1 11h12" />
        </svg>
      </button>
      <Link to={to} className="window-body" aria-label={openLabel} draggable={false}>
        {children}
      </Link>
    </li>
  )
}
