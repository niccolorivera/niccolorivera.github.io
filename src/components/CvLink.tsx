import { useI18n } from '../i18n/useI18n'

export function CvLink() {
  const { t, site } = useI18n()

  return (
    <a
      href={site.contacts.cv}
      download
      className="text-link inline-flex min-h-target items-center font-bold"
    >
      {t.downloadCv}
    </a>
  )
}
