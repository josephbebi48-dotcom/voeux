import { useEffect, useRef, useState } from 'react'
import { SCENES } from './illustrations.js'

function Bow() {
  return (
    <svg className="bow" viewBox="0 0 100 84" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="bowGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset=".45" stopColor="#ffd166" />
          <stop offset="1" stopColor="#d99a00" />
        </linearGradient>
      </defs>
      <path d="M48 40C34 12 8 8 6 28c-2 19 24 22 42 16Z" fill="url(#bowGold)" stroke="#a86b00" strokeWidth="2" />
      <path d="M52 40c14-28 40-32 42-12 2 19-24 22-42 16Z" fill="url(#bowGold)" stroke="#a86b00" strokeWidth="2" />
      <path d="M46 44c-8 14-18 24-30 30" fill="none" stroke="url(#bowGold)" strokeWidth="8" strokeLinecap="round" />
      <path d="M54 44c8 14 18 24 30 30" fill="none" stroke="url(#bowGold)" strokeWidth="8" strokeLinecap="round" />
      <ellipse cx="50" cy="41" rx="11" ry="10" fill="url(#bowGold)" stroke="#a86b00" strokeWidth="2" />
    </svg>
  )
}

export default function Envelope({ label, kicker, hint, open = false, onOpen, variant = 'home' }) {
  const drag = useRef(null)
  const fired = useRef(false)
  const [pull, setPull] = useState({ x: 0, y: 0 })
  const [pulling, setPulling] = useState(false)

  useEffect(() => {
    if (!open) fired.current = false
  }, [open])

  function trigger() {
    if (open || fired.current) return
    fired.current = true
    drag.current = null
    setPulling(false)
    setPull({ x: 0, y: 0 })
    onOpen?.()
  }

  function down(e) {
    if (open) return
    drag.current = { x: e.clientX, y: e.clientY }
    setPulling(true)
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // certains navigateurs ne supportent pas la capture
    }
  }

  function move(e) {
    if (!drag.current || open) return
    const dx = e.clientX - drag.current.x
    const dy = e.clientY - drag.current.y
    if (Math.hypot(dx, dy) > 40) {
      trigger()
      return
    }
    const max = 26
    setPull({ x: Math.max(-max, Math.min(max, dx)), y: Math.max(-max, Math.min(max, dy)) })
  }

  function up() {
    drag.current = null
    setPulling(false)
    setPull({ x: 0, y: 0 })
  }

  const cards = variant === 'recipient' ? [1] : [0, 1, 2]

  return (
    <div className={`env-stage ${open ? 'is-open' : ''}`}>
      {kicker && <p className="env-kicker">{kicker}</p>}
      {label && <h1 className="env-label">{label}</h1>}
      <div className={`env env-${variant} ${open ? 'is-open' : ''}`}>
        <div className="env-back" aria-hidden="true" />
        <div className="env-cards" aria-hidden="true">
          {cards.map(i => (
            <span
              key={i}
              className={`env-mini m${i + 1}`}
              style={{ backgroundImage: `url("${SCENES[i]}")` }}
            />
          ))}
        </div>
        <div className="env-front" aria-hidden="true" />
        <div className="env-flap" aria-hidden="true" />
        <div className="env-ribbon">
          <span className="rib-v" aria-hidden="true" />
          <span className="rib-h" aria-hidden="true" />
          <button
            type="button"
            className={`knot ${pulling ? 'pulling' : ''}`}
            style={{ '--px': `${pull.x}px`, '--py': `${pull.y}px` }}
            onClick={trigger}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            disabled={open}
            aria-label="Défaire le nœud et ouvrir l’enveloppe"
            title="Tirez le nœud ou cliquez pour ouvrir"
          >
            <Bow />
          </button>
        </div>
      </div>
      {hint && <p className={`env-hint ${open ? 'gone' : ''}`}>{hint}</p>}
    </div>
  )
}
