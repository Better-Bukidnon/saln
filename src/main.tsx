import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { MotionConfig } from 'motion/react'
import '@fontsource-variable/figtree'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './styles/index.css'
import App from './App'
import I18nProvider from './lib/I18nProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <I18nProvider>
        {/* No transitions: the search box is controlled by the URL, and a deferred update drops fast keystrokes. */}
        <BrowserRouter useTransitions={false}>
          <App />
        </BrowserRouter>
      </I18nProvider>
    </MotionConfig>
  </StrictMode>,
)
