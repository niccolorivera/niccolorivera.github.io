import type { ReactNode } from 'react'
import type { RouteObject } from 'react-router'
import { Layout } from './components/Layout'
import { localePath } from './i18n/locale'
import { About } from './pages/About'
import { CaseStudy } from './pages/CaseStudy'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Projects } from './pages/Projects'

/** Le stesse pagine nelle due lingue: l'inglese sotto /en, con gli stessi slug. */
const pages: [string, ReactNode][] = [
  ['/', <Home />],
  ['/progetti', <Projects />],
  ['/progetti/:slug', <CaseStudy />],
  ['/chi-sono', <About />],
]

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      ...(['it', 'en'] as const).flatMap((lang) =>
        pages.map(([path, element]) => ({ path: localePath(lang, path), element })),
      ),
      { path: '*', element: <NotFound /> },
    ],
  },
]
