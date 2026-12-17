import './styles/tokens.css'
import './styles/global.css'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './app/App'

const root = document.getElementById('root')!
if (root.hasChildNodes()) {
  hydrateRoot(root, <App />)
} else {
  createRoot(root).render(<App />)
}
