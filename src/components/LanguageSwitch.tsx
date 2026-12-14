import { Link, useLocation } from 'react-router'
import { basePath, localePath } from '../i18n/locale'
import { UI, useI18n } from '../i18n/useI18n'

/** Link alla stessa pagina nell'altra lingua: sigla e nome accessibile sono nella lingua di destinazione. */
export function LanguageSwitch({ className = '' }: { className?: string }) {
  const { lang } = useI18n()
  const { pathname, search, hash } = useLocation()
  const target = lang === 'it' ? 'en' : 'it'

  return (
    <Link
      to={{ pathname: localePath(target, basePath(pathname)), search, hash }}
      lang={target}
      hrefLang={target}
      aria-label={UI[target].readInThisLanguage}
      className={`text-button min-w-target justify-center text-sm ${className}`}
    >
      {target.toUpperCase()}
    </Link>
  )
}
