import { createRoot } from 'react-dom/client'
import './styles/index.css'
import './styles/sections.css'
import { initGsap } from './lib/gsap'
import App from './App'

initGsap()

createRoot(document.getElementById('root')!).render(<App />)
