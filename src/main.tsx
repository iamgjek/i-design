import { pageTitle } from './content/pages'
import './styles/tokens.css'
import './styles/global.css'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { startAnalytics } from './app/analytics'
import App from './app/App'

import { sourceName } from '../shared/sources.js'
// Apply the asynchronously fetched font stylesheet without an inline handler.
const fonts = document.querySelector<HTMLLinkElement>('#web-fonts')
if (fonts) fonts.media = 'all'
const normalized = location.pathname.replace(/(?:\.html|\/)$/, '') || '/'
const path =
  document.querySelector('[data-not-found]') || !sourceName(normalized) ? '/404' : normalized
if (import.meta.env.DEV) {
  document.title = pageTitle(path)
}
async function mount() {
  // Await each branch separately so Vite keeps each route's preload list with its import.
  const { default: Page } = path === '/' ? await import('./app/Home') : await import('./app/Inner')
  startAnalytics(path)
  const root = document.getElementById('root')!
  const app = <App path={path} Page={Page} />
  if (root.hasChildNodes()) hydrateRoot(root, app)
  else createRoot(root).render(app)
}
void mount()
