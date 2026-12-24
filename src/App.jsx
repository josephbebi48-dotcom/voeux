import { useEffect, useRef, useState } from 'react'
import Home from './Home.jsx'
import Form from './Form.jsx'
import Envelope from './Envelope.jsx'
import Effects from './Effects.jsx'
import Voice from './Voice.jsx'
import CardStudio, { TEMPLATES } from './WishCard.jsx'
import { startMusic, stopMusic } from './music.js'
import { loadWish } from './store.js'

const EMPTY = { nom: '', postnom: '', prenom: '', pour: '', texte: '', anim: 'neige', photos: [], modele: 'nuit' }
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const TEMPLATE_IDS = TEMPLATES.map(t => t.id)

export default function App() {
  const [view, setView] = useState('home') // home | form | received
  const [received, setReceived] = useState(null)
  const [stage, setStage] = useState('envelope') // envelope | opening | card
  const [opened, setOpened] = useState(false)
  const [music, setMusic] = useState(false)
  const [seed, setSeed] = useState(null)
  const [tpl, setTpl] = useState('nuit')
  const [error, setError] = useState('')
  const openTimer = useRef()

  useEffect(() => {
    let alive = true
    const sync = () => {
      loadWish()
        .then(w => {
          if (!alive) return
          if (w) {
            setReceived(w)
            setTpl(TEMPLATE_IDS.includes(w.modele) ? w.modele : 'nuit')
            setStage('envelope')
            setView('received')
            setError('')
          } else {
            setReceived(null)
            setView(v => (v === 'received' ? 'home' : v))
          }
        })
        .catch(() => {
          if (alive) setError('Ce lien est introuvable ou incomplet.')
        })
    }
    sync()
    addEventListener('hashchange', sync)
    return () => {
      alive = false
      removeEventListener('hashchange', sync)
      clearTimeout(openTimer.current)
    }
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view])

  function toggleMusic(on) {
    setMusic(on)
    if (on) startMusic()
    else stopMusic()
  }

  function openHome() {
    if (opened) return
    setOpened(true)
    toggleMusic(true)
  }

  function openReceived() {
    if (stage !== 'envelope') return
    toggleMusic(true)
    setStage('opening')
    clearTimeout(openTimer.current)
    openTimer.current = setTimeout(() => setStage('card'), reduced() ? 250 : 1450)
  }

  function goForm() {
    setSeed(null)
    setError('')
    setView('form')
  }

  function goHome() {
    history.replaceState(null, '', location.pathname)
    setError('')
    setView('home')
  }

  function reply() {
    setSeed({ ...EMPTY, pour: received?.prenom || '', modele: received?.modele || 'nuit' })
    history.replaceState(null, '', location.pathname)
    setReceived(null)
    setStage('envelope')
    setTpl('nuit')
    setError('')
    setView('form')
  }

  return (
    <>
      <button type="button" className="sound" onClick={() => toggleMusic(!music)} aria-pressed={music}>
        {music ? '🔊 Couper la musique' : '🔇 Musique'}
      </button>

      {view === 'home' && <Home opened={opened} onOpen={openHome} onStart={goForm} error={error} />}

      {view === 'form' && <Form key={seed ? 'reply' : 'new'} initial={seed} onHome={goHome} music={music} />}

      {view === 'received' && received && stage !== 'card' && (
        <main className="received-page">
          <Effects type="neige" />
          <section className="gate">
            <Envelope
              variant="recipient"
              kicker="Vous avez reçu un vœu"
              label={`Pour ${received.pour || 'toi'}`}
              hint="Tirez le nœud ou touchez-le pour ouvrir"
              open={stage !== 'envelope'}
              onOpen={openReceived}
            />
          </section>
        </main>
      )}

      {view === 'received' && received && stage === 'card' && (
        <main className="received-page">
          <Effects type={received.anim} />
          <section className="received-card">
            <p className="from">
              Un vœu de{' '}
              <strong>
                {received.prenom} {received.nom}
              </strong>
            </p>
            <CardStudio wish={received} template={tpl} onTemplateChange={setTpl} reveal />
            <button type="button" className="btn btn-primary reply" onClick={reply}>
              Répondre avec un vœu
            </button>
            <Voice music={music} />
          </section>
        </main>
      )}
    </>
  )
}
