import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useRouteFocus } from '../hooks/useRouteFocus'
import { Footer } from './Footer'
import { Header } from './Header'

export function Layout() {
  const { pathname } = useLocation()
  useRouteFocus()

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenuto"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('contenuto')?.focus()
        }}
        className="sr-only rounded-md bg-accent px-4 py-2 text-on-accent focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:px-4 focus:py-2"
      >
        Salta al contenuto
      </a>
      <Header />
      <main id="contenuto" tabIndex={-1} className="flex-1">
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
