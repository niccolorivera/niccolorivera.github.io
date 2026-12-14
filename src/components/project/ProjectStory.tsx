import { Link } from 'react-router'
import { nextProject, type Project } from '../../content'
import { fieldOf } from '../../content/themes'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { ExternalLink } from '../ExternalLink'
import { PageHeading } from '../PageHeading'
import { Shot } from '../Shot'
import { TagList } from '../TagList'
import { DataTable } from './DataTable'
import { titleSize } from './titleSize'
import { ProjectVisual } from './visuals'

function Countermeasures({ data }: { data: NonNullable<Project['countermeasures']> }) {
  return (
    <section aria-labelledby="contromisure" className="field field-cobalt py-section">
      <div className="wide flex flex-col gap-12">
        <div className="flex flex-col gap-4">
          <h2 id="contromisure">{data.heading}</h2>
          <p className="lead">{data.intro}</p>
        </div>
        <div>
          {/* Intestazioni visive delle colonne: termini e definizioni bastano a chi ascolta. */}
          <p aria-hidden="true" className="ledger-head label hidden pb-3 lg:grid">
            <span>Vulnerabilità</span>
            <span>Contromisura</span>
          </p>
          <dl className="ledger">
            {data.items.map(({ risk, fix }) => (
              <div key={risk}>
                <dt>{risk}</dt>
                <dd>{fix}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

function Steps({ heading, items, className }: { heading: string; items: string[]; className: string }) {
  return (
    <section aria-labelledby="passi" className={`field ${className} py-section`}>
      <div className="wide flex flex-col gap-12">
        <h2 id="passi">{heading}</h2>
        <ol className="steps">
          {items.map((item) => <li key={item}>{item}</li>)}
        </ol>
      </div>
    </section>
  )
}

/** Scheda editoriale: ogni progetto ha il suo campo, la sua copertina e i suoi blocchi. */
export function ProjectStory({ project }: { project: Project }) {
  const { slug, title, summary, context, tags, sections, disclaimer, github, facts = [], images = [] } = project
  const { countermeasures, steps, table } = project
  const next = nextProject(project)
  const field = fieldOf(slug)
  // Solo UniMarket separa la copertina dalle altre schermate, che chiudono il racconto.
  const [cover, ...more] = countermeasures ? images : []
  useDocumentTitle(title)

  return (
    <article>
      <header className={`${field} overflow-hidden pt-6 pb-section`}>
        <div className="wide flex flex-col gap-8">
          <Link to="/progetti" className="text-link inline-flex min-h-target items-center self-start">
            Tutti i progetti
          </Link>
          <PageHeading className={titleSize(title)}>{title}</PageHeading>
          <div className="screen-head">
            <p className="lead">{summary}</p>
            <p className="label">{context}</p>
          </div>
        </div>
        <div className="pt-12">
          {cover ? (
            <div className="wide">
              <figure className="flex flex-col gap-3">
                <Shot image={cover} zoom eager className="shot" />
                <figcaption className="label">{cover.caption}</figcaption>
              </figure>
            </div>
          ) : (
            <ProjectVisual project={project} zoom />
          )}
        </div>
      </header>

      {disclaimer && (
        <aside aria-label="Nota" className={`field ${field.includes('yellow') ? 'field-ink' : 'field-yellow'} py-8`}>
          <div className="wide">
            <p className="statement">
              <strong>Nota.</strong> {disclaimer}
            </p>
          </div>
        </aside>
      )}

      <div className="wide story-intro py-section">
        {sections.slice(0, 1).map(({ heading, body }) => (
          <section key={heading} className="flex flex-col gap-4">
            <h2>{heading}</h2>
            <p className="statement">{body}</p>
          </section>
        ))}
        <div className="flex flex-col gap-8">
          {facts.length > 0 && (
            <dl className="flex flex-col gap-6">
              {facts.map(({ label, value }) => (
                <div key={label} className="border-t border-border pt-3">
                  <dt className="label">{label}</dt>
                  <dd className="text-lg tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <TagList tags={tags} label="Tecnologie e temi" />
        </div>
      </div>

      {countermeasures && <Countermeasures data={countermeasures} />}
      {/* La tabella di Smart Document AI sta qui; quella del data mining è già in copertina. */}
      {table && images.length > 0 && (
        <div className="field field-ink py-section">
          <div className="wide">
            <DataTable table={table} />
          </div>
        </div>
      )}

      {sections.length > 1 && (
        <div className="wide pb-section">
          {sections.slice(1).map(({ heading, body }) => (
            <section key={heading} className="story-row">
              <h2>{heading}</h2>
              <p className="max-w-measure text-lg">{body}</p>
            </section>
          ))}
        </div>
      )}

      {steps && <Steps {...steps} className={field.includes('white') ? 'field-cobalt' : 'field-ink'} />}

      {more.length > 0 && (
        <div className="wide flex flex-col gap-section py-section">
          {more.map((image) => (
            <figure key={image.src} className="flex flex-col gap-3">
              <Shot image={image} zoom className="shot" />
              <figcaption className="label">{image.caption}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {github && (
        <p className="wide py-8">
          <ExternalLink href={github}>README del progetto su GitHub</ExternalLink>
        </p>
      )}

      <nav aria-label="Altri progetti" className={`${fieldOf(next.slug)} py-section`}>
        <div className="wide flex flex-col items-start gap-6">
          <Link to={`/progetti/${next.slug}`} className="flex flex-col gap-3">
            <span className="label">Progetto successivo: </span>
            <span className="next-title">{next.title}</span>
          </Link>
          <Link to="/progetti" className="text-link inline-flex min-h-target items-center">
            Tutti i progetti
          </Link>
        </div>
      </nav>
    </article>
  )
}
