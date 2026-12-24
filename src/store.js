import { getSupabase, isSupabaseConfigured } from './lib/supabaseClient.js'

// Avec Supabase : les photos sont stockées dans le bucket public "wish-media".
// Sans configuration Supabase : mode local de secours, tout voyage dans le lien #d=...
export const photosEnabled = isSupabaseConfigured

const BUCKET = 'wish-media'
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

function dataUrlToBlob(dataUrl) {
  const match = /^data:([^;,]+)?(?:;base64)?,(.*)$/s.exec(dataUrl)
  if (!match) throw new Error('photo-invalide')
  const mime = match[1] || 'image/jpeg'
  const body = match[2]
  let bytes
  if (dataUrl.includes(';base64,')) {
    const s = atob(body)
    bytes = new Uint8Array(s.length)
    for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i)
  } else {
    bytes = new TextEncoder().encode(decodeURIComponent(body))
  }
  return new Blob([bytes], { type: mime })
}

const baseUrl = () => `${location.origin}${location.pathname}`

// ---------------------------------------------------------------------------
// Session anonyme : obligatoire avant toute insertion (RLS + storage)
// ---------------------------------------------------------------------------
async function ensureAnonymousSession(sb) {
  const { data: sessionData, error: sessionError } = await sb.auth.getSession()
  if (sessionError) {
    console.error('Supabase auth.getSession :', sessionError)
    throw new Error('Connexion au service impossible. Réessayez.')
  }
  if (sessionData?.session) return sessionData.session

  const { data, error } = await sb.auth.signInAnonymously()
  if (error) {
    console.error('Supabase auth.signInAnonymously :', error)
    throw new Error('Création de la session anonyme impossible. Vérifiez que les connexions anonymes sont activées dans Supabase.')
  }
  if (!data?.session) {
    console.error('Supabase auth.signInAnonymously : aucune session retournée', data)
    throw new Error('Création de la session anonyme impossible.')
  }
  return data.session
}

// ---------------------------------------------------------------------------
// Photos : data URL (Formulaire) -> bucket wish-media -> chemins stockés
// ---------------------------------------------------------------------------
async function uploadPhotos(sb, userId, photos) {
  const paths = []
  for (let i = 0; i < (photos || []).length; i++) {
    const src = photos[i]
    if (!src) continue
    if (!src.startsWith('data:')) {
      paths.push(src)
      continue
    }
    const blob = dataUrlToBlob(src)
    const ext = blob.type === 'image/png' ? 'png' : 'jpg'
    const path = `${userId}/${crypto.randomUUID()}-${i}.${ext}`
    const { error } = await sb.storage.from(BUCKET).upload(path, blob, {
      contentType: blob.type || 'image/jpeg',
      upsert: false,
    })
    if (error) {
      console.error('Supabase storage.upload :', error)
      throw new Error('Envoi de la photo impossible. Réessayez.')
    }
    paths.push(path)
  }
  return paths
}

function publicPhotoUrls(sb, paths) {
  return (paths || []).map(path => {
    if (!path) return path
    if (/^https?:\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) return path
    const { data } = sb.storage.from(BUCKET).getPublicUrl(path)
    return data?.publicUrl || ''
  }).filter(Boolean)
}

// ---------------------------------------------------------------------------
// Enregistrement
// ---------------------------------------------------------------------------
async function saveWishLocal(wish) {
  const bytes = new TextEncoder().encode(JSON.stringify({ ...wish, photos: wish.photos || [] }))
  const encoded = bytesToBase64(bytes)
  if (encoded.length > LOCAL_LIMIT) throw new Error('too-large')
  return `${baseUrl()}#d=${encoded}`
}

export async function saveWish(wish) {
  if (!isSupabaseConfigured) return saveWishLocal(wish)

  const sb = getSupabase()
  const session = await ensureAnonymousSession(sb)

  const photo_paths = await uploadPhotos(sb, session.user?.id || 'anonyme', wish.photos)

  // L'insertion passe par une fonction RPC "security definer" : la table wishes
  // n'accorde ni SELECT ni le droit d'écrire share_token au rôle authenticated.
  // Une réponse passe par send_reply, qui refuse de répondre à une réponse.
  const replyTo = wish.reply_to || null
  const wantsReply = wish.is_reply === true || Boolean(replyTo)

  if (wantsReply && !replyTo) {
    if (!isSupabaseConfigured) {
      // Mode local : pas d'identifiant serveur, on garde le lien autonome.
    } else {
      throw new Error('Impossible de répondre à ce vœu (identifiant du vœu reçu manquant).')
    }
  }

  const params = {
    p_recipient: (wish.pour ?? wish.recipient ?? '').trim(),
    p_message: (wish.texte ?? wish.message ?? '').trim(),
    p_animation: wish.anim ?? wish.animation ?? 'neige',
    p_prenom: (wish.prenom ?? '').trim(),
    p_nom: (wish.nom ?? '').trim(),
    p_postnom: (wish.postnom ?? '').trim(),
    p_photo_paths: photo_paths,
  }

  const isReplyCall = wantsReply && Boolean(replyTo)
  const { data: token, error } = isReplyCall
    ? await sb.rpc('send_reply', { p_reply_to: replyTo, ...params })
    : await sb.rpc('create_wish', params)

  if (error) {
    console.error(`Supabase rpc("${isReplyCall ? 'send_reply' : 'create_wish'}") :`, error)
    if (error.code === 'PGRST202') {
      throw new Error(
        isReplyCall
          ? 'Service de réponse non installé (fonction send_reply manquante dans Supabase).'
          : 'Service d’enregistrement non installé (fonction create_wish manquante dans Supabase).',
      )
    }
    if (isReplyCall && /réponse à une réponse/i.test(error.message || '')) {
      throw new Error('Impossible de répondre à une réponse.')
    }
    throw new Error('Enregistrement du vœu impossible. Vérifiez votre connexion.')
  }
  if (!token || typeof token !== 'string') {
    console.error(`Supabase rpc("${isReplyCall ? 'send_reply' : 'create_wish'}") : share_token absent de la réponse`, token)
    throw new Error('Enregistrement du vœu impossible (lien non généré).')
  }

  return `${baseUrl()}#v=${encodeURIComponent(token)}`
}

// ---------------------------------------------------------------------------
// Lecture
// ---------------------------------------------------------------------------
function loadLocal(value) {
  try {
    return JSON.parse(new TextDecoder().decode(base64ToBytes(value)))
  } catch (err) {
    console.error('Lecture du lien local #d= impossible :', err)
    throw new Error('Ce lien est introuvable ou incomplet.')
  }
}

export async function loadWish() {
  const [type, value] = location.hash.slice(1).split(/=(.*)/s)
  if (!type) return null

  if (type === 'd' && value) return loadLocal(value)

  if (type !== 'v' || !value) {
    throw new Error('Ce lien est invalide ou incomplet.')
  }

  if (!isSupabaseConfigured) {
    throw new Error('Service de lecture non configuré (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).')
  }

  const sb = getSupabase()
  const token = decodeURIComponent(value)

  const { data, error } = await sb.rpc('get_wish', { p_token: token })
  if (error) {
    console.error('Supabase rpc("get_wish") :', error)
    throw new Error('Connexion impossible. Vérifiez votre réseau puis réessayez.')
  }
  if (!data) {
    console.warn('Supabase rpc("get_wish") : aucun vœu pour ce token', token)
    throw new Error('Ce lien est invalide ou expiré.')
  }

  return {
    ...data,
    photo_paths: data.photo_paths || [],
    photos: publicPhotoUrls(sb, data.photo_paths),
  }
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
