import type { ReactNode } from 'react'

/** Link a un altro sito, nella stessa scheda, con freccia e avviso per screen reader. */
export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="text-link inline-flex min-h-target items-center gap-1">
      <span>{children}</span>
      <span aria-hidden="true">↗</span>
      <span className="sr-only">(sito esterno)</span>
    </a>
  )
}
