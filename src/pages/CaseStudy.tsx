import { useParams } from 'react-router'
import { ProjectStory } from '../components/project/ProjectStory'
import { useI18n } from '../i18n/useI18n'
import { NotFound } from './NotFound'

export function CaseStudy() {
  const { findProject } = useI18n()
  const project = findProject(useParams().slug)
  return project ? <ProjectStory key={project.slug} project={project} /> : <NotFound />
}
