import { useEffect, useRef, useState } from 'react'
import { burst } from './Effects.jsx'
import { startMusic, stopMusic } from './music.js'

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition

export default function Voice({ music }) {
  const [msg, setMsg] = useState('')
  const [show, setShow] = useState(null)
  const rec = useRef()

  useEffect(() => () => rec.current?.abort(), [])

  useEffect(() => {
    if (!show) return
    const t = setTimeout(() => setShow(null), 4000)
    return () => clearTimeout(t)
  }, [show])

  function react(said) {
    const s = said.toLowerCase()
    if (s.includes('noël') || s.includes('noel') || s.includes('christmas')) {
      setShow('🎅🎄🎁')
      for (let i = 0; i < 6; i++) setTimeout(() => burst('neige'), i * 250)
    } else if (s.includes('année') || s.includes('annee') || s.includes('new year')) {
      setShow('🥂🎆✨')
      for (let i = 0; i < 9; i++) setTimeout(() => burst('feu'), i * 300)
    } else {
      return setMsg(`J’ai entendu « ${said} ». Dites « Joyeux Noël » ou « Bonne année ».`)
    }
    setMsg('')
  }

  function listen() {
    if (!Recognition) return setMsg('La voix n’est pas disponible ici. Essayez avec Chrome.')
    stopMusic() // sinon le micro entend la musique
    const r = (rec.current = new Recognition())
    r.lang = 'fr-FR'
    r.onresult = e => react(e.results[0][0].transcript)
    r.onerror = e => {
      if (e.error === 'aborted') return
      setMsg('Micro non entendu. Autorisez le micro puis réessayez.')
    }
    r.onend = () => {
      if (music) startMusic()
    }
    setMsg('Je vous écoute…')
    r.start()
  }

  return (
    <div className="voice">
      <button type="button" onClick={listen}>
        🎤 Dites « Joyeux Noël » ou « Bonne année »
      </button>
      <p role="status">{msg}</p>
      {show && <div className="party">{show}</div>}
    </div>
  )
}
