import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { goToContacts, CONTACTS_ID } from '../components/contacts'

/**
 * Al cambio pagina porta il focus sull'h1. Lo scroll (in cima, o ripristinato con
 * Indietro) è gestito da <ScrollRestoration>, quindi qui non si sposta la pagina.
 * Al primo caricamento il focus non si muove, salvo link diretto a #contatti.
 */
export function useRouteFocus() {
  const { pathname, hash } = useLocation()
  const previousPath = useRef(pathname)

  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [pathname])

  useEffect(() => {
    if (hash === `#${CONTACTS_ID}`) goToContacts()
  }, [hash])
}
