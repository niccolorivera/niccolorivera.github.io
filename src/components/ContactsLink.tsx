import type { MouseEvent, ReactNode } from 'react'
import { CONTACTS_ID, goToContacts } from './contacts'

export function ContactsLink({ className, children }: { className?: string; children: ReactNode }) {
  function handleClick(event: MouseEvent) {
    event.preventDefault()
    goToContacts()
  }

  return (
    <a href={`#${CONTACTS_ID}`} onClick={handleClick} className={className}>
      {children}
    </a>
  )
}
