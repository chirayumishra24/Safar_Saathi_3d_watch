import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { useWatchStore } from './store/watchStore'
import { useSceneStore } from './store/sceneStore'
import { DemoController } from './simulation/DemoController'
import { SimulationEngine } from './simulation/SimulationEngine'
import * as groq from './services/groq'
import './styles/index.css'

const container = document.getElementById('root')
if (!container) throw new Error('Root container missing from index.html')

// Dev-only console handle, e.g. __safar.watch.getState().openApp('health').
// Stripped from production builds.
if (import.meta.env.DEV) {
  ;(window as unknown as Record<string, unknown>).__safar = {
    watch: useWatchStore,
    scene: useSceneStore,
    demo: DemoController,
    engine: SimulationEngine,
    groq,
  }
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
