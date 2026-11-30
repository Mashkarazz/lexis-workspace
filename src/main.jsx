import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class ProductionErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error) {
    console.error('Askwise failed to start:', error)
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <main style={{ minHeight: '100vh', padding: '48px 24px', background: '#0b0d13', color: '#edf4f4', fontFamily: 'Arial, sans-serif' }}>
        <section style={{ maxWidth: 640, margin: '0 auto', padding: 28, border: '1px solid #405363', borderRadius: 12, background: '#121c27' }}>
          <p style={{ color: '#8ce4de', fontSize: 12, letterSpacing: '0.08em' }}>ASKWISE · ТЕХНИЧЕСКАЯ ПРОВЕРКА</p>
          <h1 style={{ margin: '12px 0', fontSize: 30 }}>Страница не смогла запуститься.</h1>
          <p style={{ lineHeight: 1.6, color: '#b8cbd0' }}>Сайт и домен доступны, но в интерфейсе возникла ошибка запуска. Обновите страницу; если сообщение останется, оно уже поможет быстро исправить проблему.</p>
          <pre style={{ overflow: 'auto', marginTop: 20, padding: 14, background: '#0b0d13', color: '#ffc1ce', whiteSpace: 'pre-wrap' }}>{this.state.error.message}</pre>
          <button type="button" onClick={() => window.location.reload()} style={{ marginTop: 18, padding: '11px 16px', border: 0, borderRadius: 8, background: '#8ce4de', color: '#10202a', fontWeight: 700, cursor: 'pointer' }}>Обновить страницу</button>
        </section>
      </main>
    )
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ProductionErrorBoundary>
      <App />
    </ProductionErrorBoundary>
  </StrictMode>,
)
