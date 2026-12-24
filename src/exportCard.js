// Les bibliothèques d'export sont chargées à la demande (au clic) pour alléger le chargement mobile.
function saveDataUrl(dataUrl, filename) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
}

// Rend la carte hors écran en PNG haute définition.
// Le ratio est plafonné pour ne pas dépasser la taille de canvas des téléphones modestes.
async function renderPng(node) {
  const { toPng } = await import('html-to-image')
  const w = node.offsetWidth || 720
  const h = node.offsetHeight || 1000
  const ratio = Math.max(1, Math.min(2, Math.sqrt(12_000_000 / Math.max(1, w * h))))
  const base = { pixelRatio: ratio, cacheBust: true, timeout: 60000 }
  try {
    return await toPng(node, { ...base, waitForFonts: true })
  } catch {
    // Si les polices web ne peuvent pas être intégrées (hors-ligne), on exporte sans elles
    return await toPng(node, { ...base, skipFonts: true })
  }
}

export async function exportPng(node, filename) {
  const dataUrl = await renderPng(node)
  saveDataUrl(dataUrl, filename)
}

export async function renderPngDataUrl(node) {
  return renderPng(node)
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
  pdf.save(filename)
}
