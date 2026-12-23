import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initLiquidButtons } from './liquid-buttons'
import { initLiquidGlass } from './liquid-glass'
import './fonts.css'
import './index.css'
import App from './App.jsx'

initLiquidButtons()
initLiquidGlass()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
