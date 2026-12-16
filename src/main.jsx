import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
/* Fontlar yerelden — Google Fonts'a bağımlılık yok, FOUT daha az */
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource/outfit/400.css'
import '@fontsource/outfit/500.css'
import '@fontsource/outfit/600.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/grid.css'
import App from './App.jsx'

// Intro her zaman hero'ya açılır: yenilemede eski kaydırma konumu geri gelmesin
history.scrollRestoration = 'manual'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
