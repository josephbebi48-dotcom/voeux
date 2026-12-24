// 🎵 Jingle Bells 🎵 (domaine public) joué par le navigateur : aucun fichier audio
const AC = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null
const F = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 }
const song = 'E E E2 E E E2 E G C D E4 F F F F F E E E E D D E D2 G2'.split(' ')
let ctx, timer

export function startMusic() {
  if (timer || !AC) return
  ctx = ctx || new AC()
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  const play = () => {
    if (!ctx) return
    let t = ctx.currentTime + 0.05
    for (const n of song) {
      const d = (Number(n[1]) || 1) * 0.22
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'triangle'
      o.frequency.value = F[n[0]]
      g.gain.setValueAtTime(0.12, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + d)
      o.connect(g).connect(ctx.destination)
      o.start(t)
      o.stop(t + d)
      t += d
    }
    timer = setTimeout(play, (t - ctx.currentTime) * 1000 + 600)
  }
  play()
}

export function stopMusic() {
  clearTimeout(timer)
  timer = null
  if (ctx) {
    const old = ctx
    ctx = null
    old.close().catch(() => {})
  }
}
