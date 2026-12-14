import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { goToContacts, CONTACTS_ID } from '../components/contacts'

/**
 * Il focus segue ciò che si vede: con #contatti va al blocco contatti (anche al primo
 * caricamento o cambiando lingua), altrimenti al cambio pagina va sull'h1. Lo scroll (in cima,
 * o ripristinato con Indietro) è gestito da <ScrollRestoration>.
 * Al primo caricamento senza #contatti il focus non si muove.
 */
export function useRouteFocus() {
  const { pathname, hash } = useLocation()
  const previousPath = useRef(pathname)

  useEffect(() => {
    const pageChanged = previousPath.current !== pathname
    previousPath.current = pathname
    if (hash === `#${CONTACTS_ID}`) goToContacts()
    else if (pageChanged) document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [pathname, hash])
}
