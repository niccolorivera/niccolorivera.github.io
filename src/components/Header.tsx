import { Link, NavLink, useLocation } from 'react-router'
import { contentFor } from '../content'
import { fieldOf } from '../content/themes'
import { basePath } from '../i18n/locale'
import { useI18n } from '../i18n/useI18n'
import { ContactsLink } from './ContactsLink'
import { LanguageSwitch } from './LanguageSwitch'

/** La testata continua il colore con cui si apre la pagina. */
function fieldFor(pathname: string) {
  const path = basePath(pathname)
  if (path === '/') return 'field field-cobalt'
  if (path === '/progetti') return 'field field-ink'
  if (path === '/chi-sono') return 'field field-yellow'
  const slug = path.match(/^\/progetti\/([^/]+)$/)?.[1]
  return slug && contentFor('it').findProject(slug) ? fieldOf(slug) : 'field field-orange'
}

const itemState = (active: boolean) => (active ? 'border-b-accent! text-text' : 'text-text-muted')

const navItem =
  'inline-flex min-h-target min-w-target items-center justify-center border-y-(length:--border-width-strong) border-transparent text-sm font-medium transition-colors duration-(--duration-fast) hover:border-b-border-strong hover:text-text active:border-b-accent'

export function Header() {
  const field = fieldFor(useLocation().pathname)
  const { t, site, to } = useI18n()

  return (
    <header className={`border-b border-border ${field}`}>
      <div className="mx-auto flex min-h-header w-full max-w-[100rem] flex-wrap items-center justify-between gap-x-6 px-gutter py-2">
        <Link to={to('/')} className="inline-flex min-h-target items-center gap-2 font-display font-bold">
          {site.hero.title}
        </Link>
        {/* Sotto i 48rem il menu va sulla seconda riga e il cambio lingua resta accanto al nome. */}
        <nav aria-label={t.mainNav} className="order-last w-full md:order-none md:ml-auto md:w-auto">
          <ul className="flex flex-wrap gap-x-6">
            {[
              ['/progetti', t.projects],
              ['/chi-sono', t.about],
            ].map(([path, label]) => (
              <li key={path}>
                <NavLink to={to(path)} className={({ isActive }) => `${navItem} ${itemState(isActive)}`}>
                  {label}
                </NavLink>
              </li>
            ))}
            <li>
              <ContactsLink className={`${navItem} text-text-muted`}>{t.contacts}</ContactsLink>
            </li>
          </ul>
        </nav>
        <LanguageSwitch />
      </div>
    </header>
  )
}
