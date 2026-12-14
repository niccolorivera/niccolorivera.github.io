import type { ReactNode } from 'react'

/** h1 di pagina: riceve il focus al cambio rotta. */
export function PageHeading({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h1 tabIndex={-1} className={className}>
      {children}
    </h1>
  )
}
