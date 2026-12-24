import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { exportPng, exportPdf, renderPngDataUrl } from './exportCard.js'

export const TEMPLATES = [
  { id: 'nuit', label: 'Nuit étoilée' },
  { id: 'rouge', label: 'Noël classique' },
  { id: 'aube', label: 'Aube dorée' },
]

const VALID = TEMPLATES.map(t => t.id)

function slug(value) {
  return (
    String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase() || 'carte'
  )
}

export function WishCard({ wish, template = 'nuit', exportMode = false }) {
  const tpl = VALID.includes(template) ? template : 'nuit'
  const name = [wish.prenom, wish.nom, wish.postnom].filter(Boolean).join(' ')
  const photos = wish.photos || []
  const text = wish.message ?? wish.texte ?? ''
  const recipient = wish.recipient ?? wish.pour ?? ''

  return (
    <article className={`wishcard tpl-${tpl} ${exportMode ? 'export' : ''}`}>
      <span className="wc-star s1" aria-hidden="true">✦</span>
      <span className="wc-star s2" aria-hidden="true">✦</span>
      <span className="wc-star s3" aria-hidden="true">✧</span>
      <span className="wc-star s4" aria-hidden="true">✧</span>
      <div className="wc-inner">
        <p className="wc-kicker">Joyeux Noël · Bonne Année</p>
        <h2 className="wc-title">{recipient ? `Pour ${recipient}` : 'Meilleurs vœux'}</h2>
        <p className={`wc-text ${text.length > 160 ? 'long' : ''}`}>{text}</p>
        {photos.length > 0 && (
          <div className="wc-photos">
            {photos.map((src, i) => (
              <figure key={i} className="wc-photo" style={{ '--pr': `${[-2.5, 2, -1.5][i % 3]}deg` }}>
                <img src={src} alt={`Photo ${i + 1}`} />
              </figure>
            ))}
          </div>
        )}
        {name && <p className="wc-sign">— {name}</p>}
      </div>
    </article>
  )
}

export function TemplatePicker({ value, onChange }) {
  return (
    <div className="tpl-picker" role="group" aria-label="Modèle de carte">
      {TEMPLATES.map(t => (
        <button
          type="button"
          key={t.id}
          className={`tpl-opt ${value === t.id ? 'sel' : ''}`}
          onClick={() => onChange(t.id)}
          aria-pressed={value === t.id}
        >
          <span className={`tpl-swatch sw-${t.id}`} aria-hidden="true">✦</span>
          <span>{t.label}</span>
        </button>
      ))}
    </div>
  )
}

// Carte visible + choix du modèle + boutons PNG/PDF + copie hors écran dédiée à l'export
const CardStudio = forwardRef(function CardStudio({ wish, template, onTemplateChange, reveal = false }, ref) {
  const nodeRef = useRef(null)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')

  useImperativeHandle(ref, () => ({
    async renderPng() {
      const node = nodeRef.current
      if (!node) throw new Error('no node')
      return renderPngDataUrl(node)
    },
  }))

  async function download(kind) {
    if (busy) return
    setBusy(kind)
    setErr('')
    try {
      const node = nodeRef.current
      if (!node) throw new Error('no node')
      const base = `voeu-${slug(wish.recipient || wish.pour || wish.prenom || 'carte')}`
      if (kind === 'png') await exportPng(node, `${base}.png`)
      else await exportPdf(node, `${base}.pdf`)
    } catch {
      setErr('Téléchargement impossible sur cet appareil. Réessayez ou faites une capture d’écran.')
    } finally {
      setBusy('')
    }
  }

  return (
    <div className={`studio ${reveal ? 'reveal' : ''}`}>
      <WishCard wish={wish} template={template} />

      {onTemplateChange && (
        <>
          <p className="studio-label">Modèle de carte</p>
          <TemplatePicker value={template} onChange={onTemplateChange} />
        </>
      )}

      <div className="dl-row">
        <button type="button" className="btn btn-dl" onClick={() => download('png')} disabled={!!busy}>
          {busy === 'png' ? 'Création de l’image…' : 'Télécharger en image (PNG)'}
        </button>
        <button type="button" className="btn btn-dl" onClick={() => download('pdf')} disabled={!!busy}>
          {busy === 'pdf' ? 'Création du PDF…' : 'Télécharger en PDF'}
        </button>
      </div>
      {err && (
        <p className="dl-err" role="alert">
          {err}
        </p>
      )}

      {/* Copie dédiée à l'export : sans boutons ni particules, largeur fixe, hauteur automatique */}
      <div className="export-stage" aria-hidden="true">
        <div ref={nodeRef} className="export-node">
          <WishCard wish={wish} template={template} exportMode />
        </div>
      </div>
    </div>
  )
})

export default CardStudio
