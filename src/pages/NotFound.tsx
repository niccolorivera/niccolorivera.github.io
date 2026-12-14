import { Link } from 'react-router'
import { PageHeading } from '../components/PageHeading'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useI18n } from '../i18n/useI18n'

export function NotFound() {
  const { t, to } = useI18n()
  useDocumentTitle(t.notFound)

  return (
    <div className="screen field field-orange">
      <p aria-hidden="true" className="wide lost-code">
        404
      </p>
      <div className="wide flex flex-col items-start gap-4">
        <PageHeading>{t.notFound}</PageHeading>
        <p className="lead">{t.notFoundText}</p>
        <div className="flex flex-wrap gap-x-12 gap-y-3">
          <Link to={to('/progetti')} className="big-link">
            {t.seeProjects}
          </Link>
          <Link to={to('/')} className="big-link">
            {t.backHome}
          </Link>
        </div>
      </div>
    </div>
  )
}
