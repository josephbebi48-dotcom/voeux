import Effects from './Effects.jsx'
import Envelope from './Envelope.jsx'
import Gallery from './Gallery.jsx'

export default function Home({ opened, onOpen, onStart, error }) {
  return (
    <main className="home">
      <Effects type="neige" />
      <header className="brand">
        <p className="brand-kicker">Cartes de vœux animées</p>
        <h1>Un vœu qui s’ouvre comme un cadeau</h1>
        <p className="brand-sub">Créez votre carte, ajoutez vos photos et partagez-la sur WhatsApp.</p>
      </header>
      {error && (
        <p className="link-error" role="alert">
          {error}
        </p>
      )}
      <section className={`hero ${opened ? 'is-open' : ''}`} aria-label="Galerie d’exemples et enveloppe">
        <Gallery part="top" />
        <div className="hero-center">
          <Envelope
            variant="home"
            kicker="Une surprise pour vous"
            label="Ouvrez l’enveloppe"
            hint="Tirez le nœud ou touchez-le pour ouvrir"
            open={opened}
            onOpen={onOpen}
          />
          <div className={`cta-wrap ${opened ? 'show' : ''}`}>
            <button type="button" className="cta" onClick={onStart} disabled={!opened}>
              Créer mon vœu
            </button>
            <p className="cta-note">Gratuit, sans compte · Lien WhatsApp inclus</p>
          </div>
        </div>
        <Gallery part="bottom" />
      </section>
      <p className="fictif">Exemples fictifs — vos vœux privés ne sont jamais affichés ici.</p>
    </main>
  )
}
