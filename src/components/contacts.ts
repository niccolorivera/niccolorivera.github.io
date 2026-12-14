export const CONTACTS_ID = 'contatti'

/** Scorre al blocco contatti della pagina corrente e vi sposta il focus. */
export function goToContacts() {
  const contacts = document.getElementById(CONTACTS_ID)
  if (!contacts) return
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  contacts.focus({ preventScroll: true })
  contacts.scrollIntoView?.({ behavior: reduceMotion ? 'auto' : 'smooth' })
}
