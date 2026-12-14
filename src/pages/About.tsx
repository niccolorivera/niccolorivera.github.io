import { CvLink } from '../components/CvLink'
import { PageHeading } from '../components/PageHeading'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useI18n } from '../i18n/useI18n'

export function About() {
  const { t, site } = useI18n()
  useDocumentTitle(t.about)
  const [intro, ...paragraphs] = site.about.paragraphs

  return (
    <>
      <div className="field field-yellow pt-8 pb-section">
        <div className="wide flex flex-col gap-10">
          <PageHeading className="mega">{t.about}</PageHeading>
          <p className="statement statement-large">{intro}</p>
          <p>
            <CvLink />
          </p>
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-16">
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="max-w-measure text-lg">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>

      <section aria-labelledby="formazione" className="wide py-section">
        <h2 id="formazione" className="section-title">
          {t.education}
        </h2>
        <ol>
          {site.education.map(({ title, place, status }) => (
            <li key={title} className="story-row">
              <h3 className="study-title">{title}</h3>
              <div>
                {place && <p className="text-lg">{place}</p>}
                <p className="label">{status}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="competenze" className="field field-cobalt py-section">
        <div className="wide">
          <h2 id="competenze" className="section-title">
            {t.skills}
          </h2>
          {site.skills.map(({ group, items }) => (
            <div key={group} className="story-row skill-row">
              <h3>{group}</h3>
              <ul aria-label={group} className="skill-run">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="esperienze" className="wide py-section">
        <h2 id="esperienze" className="section-title">
          {t.experience}
        </h2>
        <ul className="grid gap-12 lg:grid-cols-[3fr_2fr]">
          {site.experience.map(({ role, period, place, description }) => (
            <li key={role} className="flex flex-col gap-2 border-t border-border pt-4">
              <h3 className="study-title">{role}</h3>
              <p className="label">
                {period}, {place}
              </p>
              <p className="text-lg">{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="lingue" className="field field-orange py-section">
        <div className="wide">
          <h2 id="lingue" className="section-title">
            {t.spokenLanguages}
          </h2>
          <dl className="languages">
            {site.languages.map(({ name, level }) => (
              <div key={name}>
                <dt className="label">{name}</dt>
                <dd>{level}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  )
}
