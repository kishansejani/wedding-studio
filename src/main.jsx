import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Editor from './Editor'
import WebView from './WebView'
import '@fontsource/noto-serif-gujarati/400.css'
import '@fontsource/noto-serif-gujarati/600.css'
import '@fontsource/noto-serif-gujarati/700.css'
import '@fontsource/rasa/400.css'
import '@fontsource/rasa/600.css'
import '@fontsource/rasa/700.css'
import '@fontsource/farsan/400.css'
import '@fontsource/kumar-one/400.css'
import '@fontsource/shrikhand/400.css'
import '@fontsource/baloo-bhai-2/600.css'
import '@fontsource/baloo-bhai-2/700.css'
import '@fontsource/anek-gujarati/600.css'
import '@fontsource/anek-gujarati/700.css'
import '@fontsource/hind-vadodara/600.css'
import '@fontsource/hind-vadodara/700.css'
import './styles.css'

function App() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const on = () => setHash(location.hash)
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return /^#(v|k)=/.test(hash) ? <WebView key={hash} hash={hash} /> : <Editor />
}

createRoot(document.getElementById('root')).render(<App />)
