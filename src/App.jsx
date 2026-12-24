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

function formatOpenAt(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  try {
    return date.toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })
  } catch {
    return date.toISOString()
  }
}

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
            setStage('envelope')
            setError('')
            setView(v => (v === 'received' ? 'home' : v))
          }
        })
        .catch(err => {
          if (!alive) return
          console.error('Chargement du vœu impossible :', err)
          setReceived(null)
          setStage('envelope')
          setError(err?.message || 'Ce lien est introuvable ou incomplet.')
          setView('home')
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
    setReceived(null)
    setStage('envelope')
    setError('')
    setView('home')
  }

  function reply() {
    if (received?.is_reply) return
    setSeed({
      ...EMPTY,
      pour: received?.recipient || received?.prenom || '',
      modele: received?.modele || 'nuit',
      reply_to: received?.id || null,
      is_reply: true,
    })
    history.replaceState(null, '', location.pathname)
    setReceived(null)
    setStage('envelope')
    setTpl('nuit')
    setError('')
    setView('form')
  }

  const lockedDate = received?.locked ? formatOpenAt(received.open_at) : ''

  return (
    <>
      <button type="button" className="sound" onClick={() => toggleMusic(!music)} aria-pressed={music}>
        {music ? '🔊 Couper la musique' : '🔇 Musique'}
      </button>

      {view === 'home' && <Home opened={opened} onOpen={openHome} onStart={goForm} error={error} />}

      {view === 'form' && <Form key={seed ? 'reply' : 'new'} initial={seed} onHome={goHome} music={music} />}

      {view === 'received' && received && received.locked && (
        <main className="received-page">
          <Effects type="neige" />
          <section className="gate">
            <div className="panel">
              <h1 className="form-title">Vœu programmé</h1>
              <p className="form-sub">
                {received.recipient ? `Le vœu pour ${received.recipient} ` : 'Ce vœu '}
                ne s’ouvrira que le {lockedDate || 'jour prévu'}. Revenez à ce moment-là !
              </p>
              <div className="btn-row">
                <button type="button" className="btn btn-ghost" onClick={goHome}>
                  ← Accueil
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      {view === 'received' && received && !received.locked && stage !== 'card' && (
        <main className="received-page">
          <Effects type={received.animation || 'neige'} />
          <section className="gate">
            <Envelope
              variant="recipient"
              kicker="Vous avez reçu un vœu"
              label={`Pour ${received.recipient || 'toi'}`}
              hint="Tirez le nœud ou touchez-le pour ouvrir"
              open={stage !== 'envelope'}
              onOpen={openReceived}
            />
          </section>
        </main>
      )}

      {view === 'received' && received && !received.locked && stage === 'card' && (
        <main className="received-page">
          <Effects type={received.animation || 'neige'} />
          <section className="received-card">
            <p className="from">
              Un vœu de{' '}
              <strong>
                {received.prenom} {received.nom} {received.postnom}
              </strong>
            </p>
            <CardStudio wish={received} template={tpl} onTemplateChange={setTpl} reveal />
            {received.is_reply ? (
              <p className="reply-note">Ceci est la réponse à votre vœu</p>
            ) : (
              <button type="button" className="btn btn-primary reply" onClick={reply}>
                Répondre avec un vœu
              </button>
            )}
            <Voice music={music} />
          </section>
        </main>
      )}
    </>
  )
}
