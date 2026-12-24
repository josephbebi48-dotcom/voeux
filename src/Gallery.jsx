import { useState } from 'react'
import { SCENES } from './illustrations.js'

// Exemples 100 % fictifs : aucun vœu d'utilisateur n'est affiché ici
const EXAMPLES = [
  { scene: 0, title: 'Pour Léa', text: 'Que cette année soit douce et lumineuse.', sign: 'Famille Lumière', tilt: -5, accent: '#c1121f' },
  { scene: 1, title: 'Joyeux Noël !', text: 'Pleins de cadeaux et de rires.', sign: 'Les Amis du Nord', tilt: 4, accent: '#0b6e4f' },
  { scene: 2, title: 'Bonne année', text: 'Santé, amour et belles surprises.', sign: 'M. et Mme Étoile', tilt: -3, accent: '#b8860b' },
  { scene: 3, title: 'Pour Hugo', text: 'Un Noël plein de magie et de neige.', sign: 'Tata Claire', tilt: 5, accent: '#6d28d9' },
  { scene: 4, title: 'Chaleureuses fêtes', text: 'Que la chaleur reste à la maison.', sign: 'Voisins du 12', tilt: -4, accent: '#c2410c' },
  { scene: 5, title: 'Meilleurs vœux', text: 'Une nouvelle année étincelante !', sign: 'Les Copains', tilt: 3, accent: '#1d4ed8' },
]

function GalleryCard({ item, index }) {
  const [hot, setHot] = useState(false)
  return (
    <article
      className={`gcard ${hot ? 'is-hot' : ''}`}
      style={{ '--tilt': `${item.tilt}deg`, '--accent': item.accent, '--d': `${index * 70}ms` }}
      tabIndex={0}
      aria-label={`Exemple fictif de carte : ${item.title}. ${item.text} Signé ${item.sign}.`}
      onPointerEnter={e => {
        if (e.pointerType === 'mouse') setHot(true)
      }}
      onPointerLeave={() => setHot(false)}
      onPointerDown={() => setHot(true)}
      onPointerUp={e => {
        if (e.pointerType !== 'mouse') setHot(false)
      }}
      onPointerCancel={() => setHot(false)}
      onFocus={() => setHot(true)}
      onBlur={() => setHot(false)}
    >
      <img src={SCENES[item.scene]} alt="" draggable="false" />
      <p className="gt">{item.title}</p>
      <p className="gm">{item.text}</p>
    </article>
  )
}

export default function Gallery({ part = 'top' }) {
  const items = part === 'top' ? EXAMPLES.slice(0, 3) : EXAMPLES.slice(3)
  return (
    <div className={`gallery gallery-${part}`}>
      {items.map((item, i) => (
        <GalleryCard key={item.title} item={item} index={i} />
      ))}
    </div>
  )
}
