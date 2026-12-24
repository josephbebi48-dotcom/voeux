// Mode local : le vœu (texte + photos compressées) voyage dans le lien #d=...
// La nouvelle base Supabase n'accorde pas d'accès direct aux tables (tout passe par des RPC
// et une session authentifiée) : l'intégration Supabase sera branchée ici avec le nouveau schéma.
export const photosEnabled = false

// Limite de sécurité pour éviter des URL démesurées sur téléphone
const LOCAL_LIMIT = 600_000

function bytesToBase64(bytes) {
  let s = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk))
  }
  return btoa(s)
}

function base64ToBytes(value) {
  const s = atob(value)
  const out = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
  return out
}

const baseUrl = () => `${location.origin}${location.pathname}`

export async function saveWish(wish) {
  const bytes = new TextEncoder().encode(JSON.stringify({ ...wish, photos: wish.photos || [] }))
  const encoded = bytesToBase64(bytes)
  if (encoded.length > LOCAL_LIMIT) throw new Error('too-large')
  return `${baseUrl()}#d=${encoded}`
}

export async function loadWish() {
  const [type, value] = location.hash.slice(1).split(/=(.*)/s)
  if (type === 'd' && value) {
    return JSON.parse(new TextDecoder().decode(base64ToBytes(value)))
  }
  // Les liens Supabase (#v=..., #s=..., #w=...) ne sont pas encore gérés ici
  if (type) throw new Error('introuvable')
  return null
}

// Réduit la photo avant envoi (données mobiles)
export async function compress(file, max = 900, quality = 0.7) {
  let img
  if (typeof createImageBitmap === 'function') {
    img = await createImageBitmap(file)
  } else {
    img = await new Promise((resolve, reject) => {
      const el = new Image()
      const objectUrl = URL.createObjectURL(file)
      el.onload = () => {
        URL.revokeObjectURL(objectUrl)
        resolve(el)
      }
      el.onerror = () => {
        URL.revokeObjectURL(objectUrl)
        reject(new Error('image'))
      }
      el.src = objectUrl
    })
  }
  const w = img.width || img.naturalWidth
  const h = img.height || img.naturalHeight
  const k = Math.min(1, max / Math.max(w, h))
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w * k))
  c.height = Math.max(1, Math.round(h * k))
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(img, 0, 0, c.width, c.height)
  if (img.close) img.close()
  return c.toDataURL('image/jpeg', quality)
}
