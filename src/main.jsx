import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

const rootElement = document.getElementById('root')

function showStartupError(error) {
  const message = error instanceof Error ? error.message : String(error)
  rootElement.innerHTML = `
    <main style="min-height:100vh;box-sizing:border-box;padding:48px 24px;background:#091018;color:#edf4f4;font-family:Arial,sans-serif">
      <section style="max-width:680px;margin:0 auto;padding:28px;border:1px solid #405363;border-radius:12px;background:#121c27">
        <p style="margin:0;color:#8ce4de;font-size:12px;font-weight:700;letter-spacing:.08em">ASKWISE · STARTUP ERROR</p>
        <h1 style="margin:14px 0;font-size:28px">Не удалось запустить интерфейс.</h1>
        <p style="color:#b8cbd0;line-height:1.6">Сайт доступен, но браузер сообщил ошибку запуска. Её текст сохранён ниже для точного исправления.</p>
        <pre style="overflow:auto;margin:20px 0 0;padding:14px;background:#091018;color:#ffc1ce;white-space:pre-wrap"></pre>
      </section>
    </main>
  `
  rootElement.querySelector('pre').textContent = message
}

import('./App.jsx')
  .then(({ default: App }) => {
    createRoot(rootElement).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
  .catch(showStartupError)
