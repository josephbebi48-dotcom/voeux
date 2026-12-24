// Les bibliothèques d'export sont chargées à la demande (au clic) pour alléger le chargement mobile.
const PLACEHOLDER = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='

function dataUrlToBlob(dataUrl) {
  const [head, body] = dataUrl.split(',')
  const mime = (head.match(/data:([^;]+)/) || [])[1] || 'image/png'
  if (/;base64/i.test(head)) {
    const bin = atob(body)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    return new Blob([bytes], { type: mime })
  }
  return new Blob([decodeURIComponent(body)], { type: mime })
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}

// Rend la carte hors écran en PNG haute définition.
// Le ratio est plafonné pour ne pas dépasser la taille de canvas des téléphones modestes.
async function renderPng(node) {
  const { toPng } = await import('html-to-image')
  const w = node.offsetWidth || 720
  const h = node.offsetHeight || 1000
  const ratio = Math.max(1, Math.min(2, Math.sqrt(8_000_000 / Math.max(1, w * h))))
  const base = {
    pixelRatio: ratio,
    cacheBust: true,
    timeout: 60000,
    imagePlaceholder: PLACEHOLDER,
  }
  try {
    return await toPng(node, { ...base, waitForFonts: true })
  } catch {
    try {
      // Si les polices web ne peuvent pas être intégrées (hors-ligne), on exporte sans elles
      return await toPng(node, { ...base, skipFonts: true })
    } catch {
      return await toPng(node, { ...base, skipFonts: true, cacheBust: false })
    }
  }
}

export async function exportPng(node, filename) {
  const dataUrl = await renderPng(node)
  saveBlob(dataUrlToBlob(dataUrl), filename)
}

export async function exportPdf(node, filename) {
  const dataUrl = await renderPng(node)
  const { jsPDF } = await import('jspdf')
  const w = node.offsetWidth || 720
  const h = node.offsetHeight || 1000

  // Page PDF unique calée sur les proportions de la carte : tout le message tient, même long
  const pageW = 595.28
  const pageH = Math.max(pageW * 0.5, pageW * (h / w))
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: [pageW, pageH],
    compress: true,
  })
  const pw = pdf.internal.pageSize.getWidth()
  const ph = pdf.internal.pageSize.getHeight()
  const scale = Math.min(pw / w, ph / h)
  const iw = w * scale
  const ih = h * scale
  pdf.addImage(dataUrl, 'PNG', (pw - iw) / 2, (ph - ih) / 2, iw, ih, undefined, 'FAST')
  saveBlob(pdf.output('blob'), filename)
}
