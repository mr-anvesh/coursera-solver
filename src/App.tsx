import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [apiKey, setApiKey] = useState('')
  const [autoSubmit, setAutoSubmit] = useState(false)
  const [enabled, setEnabled] = useState(true)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    chrome.storage.local.get(['apiKey', 'autoSubmit', 'enabled'], (result: any) => {
      if (result.apiKey !== undefined) setApiKey(result.apiKey)
      if (result.autoSubmit !== undefined) setAutoSubmit(result.autoSubmit)
      if (result.enabled !== undefined) setEnabled(result.enabled)
    })
  }, [])

  const handleSave = () => {
    chrome.storage.local.set({ apiKey, autoSubmit, enabled }, () => {
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })
  }

  return (
    <div className="crx-popup">
      <header>
        <div className="logo-spark">✨</div>
        <h1>Coursera Solver</h1>
        <div className="status-badge" data-enabled={enabled}>
           {enabled ? 'Active' : 'Paused'}
        </div>
      </header>

      <main>
        <section className="setting-group">
          <label>Gemini API Key</label>
          <input 
            type="password" 
            placeholder="AIza..." 
            value={apiKey} 
            onChange={e => setApiKey(e.target.value)}
          />
        </section>

        <section className="setting-group toggle-group">
          <div>
            <label>Auto-Submit Answers</label>
            <span className="desc">Skip manual review and submit immediately.</span>
          </div>
          <label className="switch">
            <input type="checkbox" checked={autoSubmit} onChange={e => setAutoSubmit(e.target.checked)} />
            <span className="slider round"></span>
          </label>
        </section>

        <section className="setting-group toggle-group">
          <div>
            <label>Enable Extension</label>
            <span className="desc">Show solver button on quiz pages.</span>
          </div>
          <label className="switch">
            <input type="checkbox" checked={enabled} onChange={e => setEnabled(e.target.checked)} />
            <span className="slider round"></span>
          </label>
        </section>
      </main>

      <footer>
        <button onClick={handleSave} className="save-btn">
          {saved ? 'Saved!' : 'Save Parameters'}
        </button>
      </footer>
    </div>
  )
}

export default App
