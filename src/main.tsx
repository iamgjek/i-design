import { pageTitle } from './content/pages'
import './styles/tokens.css'
import './styles/global.css'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { startAnalytics } from './app/analytics'
import App from './app/App'

import { sourceName } from '../shared/sources.js'
const normalized = location.pathname.replace(/(?:\.html|\/)$/, '') || '/'
const path =
  document.querySelector('[data-not-found]') || !sourceName(normalized) ? '/404' : normalized
if (import.meta.env.DEV) {
  document.title = pageTitle(path)
}
startAnalytics(path)
const root = document.getElementById('root')!
if (root.hasChildNodes()) {
  hydrateRoot(root, <App path={path} />)
} else {
  createRoot(root).render(<App path={path} />)
}
