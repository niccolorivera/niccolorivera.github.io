import { Link, NavLink, useLocation } from 'react-router'
import { findProject, site } from '../content'
import { fieldOf } from '../content/themes'
import { ContactsLink } from './ContactsLink'

/** La testata continua il colore con cui si apre la pagina. */
function fieldFor(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return 'field field-cobalt'
  if (path === '/progetti') return 'field field-ink'
  if (path === '/chi-sono') return 'field field-yellow'
  const slug = path.match(/^\/progetti\/([^/]+)$/)?.[1]
  return slug && findProject(slug) ? fieldOf(slug) : 'field field-orange'
}

const navItem =
  'inline-flex min-h-target min-w-target items-center justify-center border-y-(length:--border-width-strong) border-transparent text-sm font-medium transition-colors duration-(--duration-fast) hover:border-b-border-strong hover:text-text active:border-b-accent'

export function Header() {
  const field = fieldFor(useLocation().pathname)

  return (
    <header className={`border-b border-border ${field}`}>
      <div className="mx-auto flex min-h-header w-full max-w-[100rem] flex-wrap items-center justify-between gap-x-6 px-gutter py-2">
        <Link to="/" className="inline-flex min-h-target items-center gap-2 font-display font-bold">
          {site.hero.title}
        </Link>
        <nav aria-label="Principale">
          <ul className="flex flex-wrap gap-x-6">
            {[
              ['/progetti', 'Progetti'],
              ['/chi-sono', 'Chi sono'],
            ].map(([to, label]) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `${navItem} ${isActive ? 'border-b-accent! text-text' : 'text-text-muted'}`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
            <li>
              <ContactsLink className={`${navItem} text-text-muted`}>Contatti</ContactsLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
