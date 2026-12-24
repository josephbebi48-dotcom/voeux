import { useEffect, useRef, useState } from 'react'
import Effects, { ANIMATIONS, burst } from './Effects.jsx'
import MiniAnim from './MiniAnim.jsx'
import Voice from './Voice.jsx'
import CardStudio from './WishCard.jsx'
import { saveWish, compress, photosEnabled } from './store.js'

const EMPTY = { nom: '', postnom: '', prenom: '', pour: '', texte: '', anim: 'neige', photos: [], modele: 'nuit' }

const STEPS = [
  { id: 'identite', label: 'Identité' },
  { id: 'message', label: 'Message' },
  { id: 'photos', label: 'Photos' },
  { id: 'animation', label: 'Animation' },
  { id: 'apercu', label: 'Aperçu' },
]

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function Form({ initial, onHome, music }) {
  const [form, setForm] = useState(() => ({ ...EMPTY, ...(initial || {}) }))
  const [step, setStep] = useState(0)
  const [link, setLink] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [shaking, setShaking] = useState(false)
  const [photoBusy, setPhotoBusy] = useState(false)
  const [statusBusy, setStatusBusy] = useState(false)
  const [statusError, setStatusError] = useState('')

  const lastSnow = useRef(0)
  const shakeTimer = useRef()
  const mounted = useRef(false)
  const studioRef = useRef(null)

  useEffect(() => {
    return () => clearTimeout(shakeTimer.current)
  }, [])

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' })
  }, [step, sent])

  const fxType = sent || step >= 3 ? form.anim : 'neige'

  function update(key, value) {
    setForm(f => ({ ...f, [key]: value }))
    if (link) setLink('')
    setError('')
  }

  function onType(key) {
    return e => {
      update(key, e.target.value)
      const now = performance.now()
      if (now - lastSnow.current > 110) {
        lastSnow.current = now
        burst('neige')
      }
    }
  }

  function shake(msg) {
    setError(msg)
    setShaking(false)
    clearTimeout(shakeTimer.current)
    requestAnimationFrame(() => {
      setShaking(true)
      shakeTimer.current = setTimeout(() => setShaking(false), 520)
    })
  }

  function validate(index) {
    if (index === 0 && (!form.nom.trim() || !form.postnom.trim() || !form.prenom.trim())) {
      return 'Indiquez votre nom, votre post-nom et votre prénom.'
    }
    if (index === 1 && !form.texte.trim()) {
      return 'Écrivez votre message de vœux.'
    }
    return ''
  }

  function next() {
    const msg = validate(step)
    if (msg) return shake(msg)
    setError('')
    setStep(s => Math.min(STEPS.length - 1, s + 1))
    if (!reduced()) burst('neige')
  }

  function prev() {
    setError('')
    setStep(s => Math.max(0, s - 1))
  }

  async function addPhotos(e) {
    const files = [...(e.target.files || [])].slice(0, Math.max(0, 3 - form.photos.length))
    e.target.value = ''
    if (!files.length) return
    setPhotoBusy(true)
    setError('')
    try {
      const photos = await Promise.all(
        files.map(file => compress(file, photosEnabled ? 900 : 560, photosEnabled ? 0.7 : 0.55)),
      )
      setForm(f => ({ ...f, photos: [...f.photos, ...photos].slice(0, 3) }))
      if (link) setLink('')
    } catch {
      shake('Image illisible. Choisissez une photo JPG ou PNG.')
    } finally {
      setPhotoBusy(false)
    }
  }

  function removePhoto(index) {
    setForm(f => ({ ...f, photos: f.photos.filter((_, i) => i !== index) }))
    if (link) setLink('')
  }

  async function submit(e) {
    if (e) e.preventDefault()
    if (sent || busy) return
    const msg = validate(step)
    if (msg) return shake(msg)
    if (step < STEPS.length - 1) return next()

    setBusy(true)
    setError('')
    try {
      const wish = {
        ...form,
        nom: form.nom.trim(),
        postnom: form.postnom.trim(),
        prenom: form.prenom.trim(),
        pour: form.pour.trim(),
        texte: form.texte.trim(),
      }
      const url = await saveWish(wish)
      setForm(wish)
      setLink(url)
      setSent(true)
      if (!reduced()) {
        const w = window.innerWidth
        const h = window.innerHeight
        ;[
          [w * 0.5, h * 0.32],
          [w * 0.25, h * 0.48],
          [w * 0.75, h * 0.48],
          [w * 0.5, h * 0.6],
        ].forEach(([x, y], i) => setTimeout(() => burst('confettis', x, y), i * 170))
      }
    } catch (err) {
      console.error('Création du vœu impossible :', err)
      if (err?.message === 'too-large') {
        shake('Photos trop lourdes pour un lien. Retirez-en une ou configurez Supabase.')
      } else if (err?.message) {
        shake(err.message)
      } else {
        shake('Envoi impossible. Vérifiez votre connexion.')
      }
    } finally {
      setBusy(false)
    }
  }

  function reset() {
    setForm({ ...EMPTY })
    setStep(0)
    setLink('')
    setSent(false)
    setError('')
    setStatusError('')
    if (!reduced()) burst('neige')
  }

  async function postStatus() {
    if (statusBusy || !link) return
    setStatusBusy(true)
    setStatusError('')
    try {
      const dataUrl = await studioRef.current?.renderPng()
      if (!dataUrl) throw new Error('no-card')
      const blob = await (await fetch(dataUrl)).blob()
      const file = new File([blob], 'voeu.png', { type: 'image/png' })
      const shareData = { files: [file], title: 'Mon vœu', text: `J’ai un vœu pour toi : ${link}` }
      if (navigator.canShare?.(shareData) && typeof navigator.share === 'function') {
        await navigator.share(shareData)
        return
      }
      const a = document.createElement('a')
      a.href = dataUrl
      a.download = 'voeu.png'
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.location.href = 'https://wa.me/status'
    } catch (err) {
      if (err?.name === 'AbortError') return
      console.error('Publication sur le statut WhatsApp impossible :', err)
      setStatusError(
        'Impossible de préparer la carte pour le statut. Téléchargez d’abord la carte puis publiez-la sur votre statut WhatsApp ou votre story Instagram.',
      )
    } finally {
      setStatusBusy(false)
    }
  }

  return (
    <>
      <Effects type={fxType} />
      <main className="form-page">
        <div className="form-top">
          <button type="button" className="back" onClick={onHome}>
            ← Accueil
          </button>
        </div>

        {sent ? (
          <section className="panel success" aria-live="polite">
            <h1 className="form-title">Votre vœu est prêt !</h1>
            <p className="form-sub">Partagez-le sur WhatsApp ou téléchargez votre carte.</p>

            <CardStudio
              ref={studioRef}
              wish={form}
              template={form.modele}
              onTemplateChange={v => setForm(f => ({ ...f, modele: v }))}
            />

            <div className="share-box">
              <a
                className="share"
                target="_blank"
                rel="noreferrer"
                href={`https://wa.me/?text=${encodeURIComponent('🎄 J’ai un vœu pour toi : ' + link)}`}
              >
                Partager sur WhatsApp
              </a>
              <input readOnly value={link} onFocus={e => e.target.select()} aria-label="Lien du vœu" />
            </div>

            <p className="share-tip">
              Partagez ce lien depuis vos contacts WhatsApp avec la personne à qui vous souhaitez adresser vos vœux.
              Vous pouvez aussi télécharger la carte et la publier sur votre statut WhatsApp ou votre story Instagram.
              Pour publier sur votre statut WhatsApp, utilisez le bouton ci-dessous.
            </p>
            <button type="button" className="share share-status" onClick={postStatus} disabled={statusBusy}>
              {statusBusy ? 'Préparation de la carte…' : 'Poster dans mon statut WhatsApp'}
            </button>
            {statusError && (
              <p className="dl-err" role="alert">
                {statusError}
              </p>
            )}

            <div className="btn-row">
              <button type="button" className="btn btn-ghost grow" onClick={reset}>
                Écrire un nouveau vœu
              </button>
            </div>
            <Voice music={music} />
          </section>
        ) : (
          <form className={`panel ${shaking ? 'shake' : ''}`} onSubmit={submit} noValidate>
            <h1 className="form-title">Mon vœu</h1>
            <p className="form-sub">Quelques étapes pour une carte inoubliable.</p>

            <div className="progress" aria-hidden="true">
              <div className="progress-track">
                <span style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }} />
              </div>
              {STEPS.map((s, i) => (
                <span key={s.id} className={`p-dot ${i < step ? 'done' : ''} ${i === step ? 'cur' : ''}`}>
                  {i < step ? '✓' : i + 1}
                </span>
              ))}
            </div>
            <p className="step-label" aria-live="polite">
              Étape {step + 1} sur {STEPS.length} · <strong>{STEPS[step].label}</strong>
            </p>

            <div className="step-body" key={step}>
              {step === 0 && (
                <>
                  <div className="field">
                    <label htmlFor="f-nom">Nom</label>
                    <input
                      id="f-nom"
                      autoComplete="family-name"
                      placeholder="Ex. Lumière"
                      value={form.nom}
                      onChange={onType('nom')}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="f-postnom">Post-nom</label>
                    <input
                      id="f-postnom"
                      autoComplete="additional-name"
                      placeholder="Ex. Noël"
                      value={form.postnom}
                      onChange={onType('postnom')}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="f-prenom">Prénom</label>
                    <input
                      id="f-prenom"
                      autoComplete="given-name"
                      placeholder="Ex. Marie"
                      value={form.prenom}
                      onChange={onType('prenom')}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="f-pour">Pour qui ? (prénom du destinataire)</label>
                    <input
                      id="f-pour"
                      autoComplete="off"
                      placeholder="Ex. Léa"
                      value={form.pour}
                      onChange={onType('pour')}
                    />
                    <span className="field-hint">Laissez vide pour afficher « Meilleurs vœux ».</span>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <div className="field">
                    <label htmlFor="f-texte">Votre message</label>
                    <textarea
                      id="f-texte"
                      rows="7"
                      maxLength="600"
                      placeholder="Écrivez vos vœux les plus chaleureux…"
                      value={form.texte}
                      onChange={onType('texte')}
                    />
                    <span className="counter">{form.texte.length}/600</span>
                  </div>
                  <p className="field-hint">✍️ Les flocons tombent pendant que vous écrivez.</p>
                </>
              )}

              {step === 2 && (
                <>
                  <p className="field-hint">
                    {photosEnabled
                      ? 'Ajoutez jusqu’à 3 photos : elles apparaîtront comme des polaroïds.'
                      : 'Ajoutez jusqu’à 3 photos : sans Supabase, elles sont compressées et voyagent dans le lien.'}
                  </p>
                  <label className={`upload ${photoBusy ? 'busy' : ''}`}>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={addPhotos}
                      disabled={photoBusy || form.photos.length >= 3}
                      aria-label="Ajouter des photos"
                    />
                    <span className="upload-ico" aria-hidden="true">📷</span>
                    <span>
                      {photoBusy
                        ? 'Préparation des photos…'
                        : form.photos.length >= 3
                          ? '3 photos ajoutées'
                          : `Ajouter des photos (${form.photos.length}/3)`}
                    </span>
                  </label>
                  {form.photos.length > 0 && (
                    <div className="polaroids">
                      {form.photos.map((src, i) => (
                        <figure
                          key={i}
                          className="polaroid"
                          style={{ '--r': `${[-4, 3, -2][i % 3]}deg`, '--d': `${i * 90}ms` }}
                        >
                          <img src={src} alt={`Photo ${i + 1}`} />
                          <figcaption className="cap">Photo {i + 1}</figcaption>
                          <button
                            type="button"
                            className="rm"
                            onClick={() => removePhoto(i)}
                            aria-label={`Retirer la photo ${i + 1}`}
                          >
                            ✕
                          </button>
                        </figure>
                      ))}
                    </div>
                  )}
                </>
              )}

              {step === 3 && (
                <>
                  <p className="field-hint">Choisissez l’ambiance qui accompagnera votre carte.</p>
                  <div className="anim-grid">
                    {Object.entries(ANIMATIONS).map(([k, label]) => (
                      <button
                        type="button"
                        key={k}
                        className={`anim-opt ${form.anim === k ? 'sel' : ''}`}
                        onClick={() => update('anim', k)}
                        aria-pressed={form.anim === k}
                      >
                        <MiniAnim type={k} />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                  <p className="field-hint center">L’animation choisie s’affiche autour du formulaire et chez le destinataire.</p>
                </>
              )}

              {step === 4 && (
                <>
                  <p className="field-hint">
                    Voici votre carte. Choisissez un modèle et vérifiez le rendu avant de créer le lien.
                  </p>
                  <CardStudio
                    wish={form}
                    template={form.modele}
                    onTemplateChange={v => setForm(f => ({ ...f, modele: v }))}
                  />
                  <p className="field-hint center">
                    ✨ Animation choisie : {ANIMATIONS[form.anim]} — visible autour de la carte et chez le destinataire.
                  </p>
                </>
              )}
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <div className="btn-row">
              {step > 0 && (
                <button type="button" className="btn btn-ghost" onClick={prev}>
                  ← Précédent
                </button>
              )}
              {step < STEPS.length - 1 ? (
                <button type="button" className="btn btn-primary grow" onClick={next}>
                  Suivant →
                </button>
              ) : (
                <button type="submit" className="btn btn-primary grow" disabled={busy}>
                  {busy ? 'Création…' : 'Créer mon lien'}
                </button>
              )}
            </div>

            <Voice music={music} />
          </form>
        )}
      </main>
    </>
  )
}
