import { Link } from 'react-router'
import { PageHeading } from '../components/PageHeading'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function NotFound() {
  useDocumentTitle('Pagina non trovata')

  return (
    <div className="screen field field-orange">
      <p aria-hidden="true" className="wide lost-code">
        404
      </p>
      <div className="wide flex flex-col items-start gap-4">
        <PageHeading>Pagina non trovata</PageHeading>
        <p className="lead">L'indirizzo non esiste o è cambiato.</p>
        <div className="flex flex-wrap gap-x-12 gap-y-3">
          <Link to="/progetti" className="big-link">
            Vedi i progetti
          </Link>
          <Link to="/" className="big-link">
            Torna alla home
          </Link>
        </div>
      </div>
    </div>
  )
}
