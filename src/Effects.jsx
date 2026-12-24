import { useEffect, useRef } from 'react'

export const ANIMATIONS = {
  neige: '❄️ Neige',
  feu: '🎆 Feux d’artifice',
  confettis: '🎊 Confettis',
  coeurs: '💖 Cœurs',
}

const COLORS = ['#ffd166', '#ef476f', '#06d6a0', '#8ecae6', '#ffffff', '#f4a261']
const rnd = (a, b) => a + Math.random() * (b - a)
const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export const burst = (type, x, y) =>
  window.dispatchEvent(new CustomEvent('burst', { detail: { type, x, y } }))

export default function Effects({ type = 'neige' }) {
  const ref = useRef(null)

  useEffect(() => {
    if (reduced()) return
    const canvas = ref.current
    if (!canvas) return
    const g = canvas.getContext('2d')
    if (!g) return

    let parts = []
    let frame = 0
    let n = 0
    const small = () => innerWidth < 520

    const resize = () => {
      canvas.width = innerWidth
      canvas.height = innerHeight
    }

    const add = (kind, x, y, vx, vy, life, size, color) =>
      parts.push({
        kind,
        x,
        y,
        vx,
        vy,
        life,
        size: size ?? rnd(3, 9),
        color: color ?? COLORS[(Math.random() * COLORS.length) | 0],
        rot: rnd(0, 6.28),
        vr: rnd(-0.22, 0.22),
      })

    const snowFlurry = (
      x = rnd(0, innerWidth),
      y = rnd(-20, innerHeight * 0.25),
      count = small() ? 6 : 9,
    ) => {
      for (let i = 0; i < count; i++)
        add(
          'neige',
          x + rnd(-70, 70),
          y + rnd(-14, 14),
          rnd(-0.5, 0.5),
          rnd(1, 2.4),
          rnd(220, 420),
          rnd(2.5, 6),
          i % 3 ? '#ffffff' : '#bfe3ff',
        )
    }

    const explode = (
      kind,
      x = rnd(0.2, 0.8) * innerWidth,
      y = rnd(0.15, 0.45) * innerHeight,
      count = small() ? 38 : 56,
    ) => {
      for (let i = 0; i < count; i++) {
        const a = rnd(0, Math.PI * 2)
        const s = rnd(1, 6.5)
        add(kind, x, y, Math.cos(a) * s, Math.sin(a) * s, rnd(55, 110), rnd(2.5, 5.5), COLORS[i % COLORS.length])
      }
    }

    const confetti = (x = innerWidth / 2, y = innerHeight * 0.45, count = small() ? 36 : 60) => {
      for (let i = 0; i < count; i++) {
        const a = rnd(-Math.PI, 0)
        const s = rnd(3, 10)
        add(
          'confettis',
          x + rnd(-20, 20),
          y + rnd(-10, 10),
          Math.cos(a) * s,
          Math.sin(a) * s - 1.5,
          rnd(110, 190),
          rnd(5, 10),
          COLORS[i % COLORS.length],
        )
      }
    }

    const hearts = (x = rnd(0, innerWidth), y = innerHeight * 0.7, count = 10) => {
      for (let i = 0; i < count; i++)
        add('coeurs', x + rnd(-60, 60), y + rnd(-10, 10), rnd(-0.7, 0.7), rnd(-3.2, -1.4), rnd(120, 220), rnd(12, 20), '#ff8fab')
    }

    const loop = () => {
      n++
      const w = canvas.width
      const h = canvas.height
      if (type === 'neige' && n % 5 === 0)
        add('neige', rnd(0, w), -8, rnd(-0.4, 0.4), rnd(0.9, 2.1), 700, rnd(2, 5), n % 15 ? '#ffffff' : '#bfe3ff')
      if (type === 'confettis' && n % 4 === 0)
        add('confettis', rnd(0, w), -12, rnd(-1, 1), rnd(1.6, 3.4), 380, rnd(5, 9), COLORS[n % COLORS.length])
      if (type === 'coeurs' && n % 14 === 0)
        add('coeurs', rnd(0, w), h + 16, rnd(-0.5, 0.5), rnd(-2.4, -1), 560, rnd(14, 24), '#ff8fab')
      if (type === 'feu' && n % 62 === 0) explode('feu')

      g.clearRect(0, 0, w, h)
      for (const p of parts) {
        p.x += p.vx
        p.y += p.vy
        p.life--
        if (p.kind === 'feu') {
          p.vy += 0.045
          p.vx *= 0.985
          p.vy *= 0.985
        }
        if (p.kind === 'confettis') {
          p.vy += 0.09
          p.vx *= 0.99
          p.rot += p.vr + 0.08
        }
        if (p.kind === 'coeurs') p.x += Math.sin((n + p.size) / 22) * 0.5

        g.globalAlpha = Math.max(0, Math.min(1, p.life / 45))
        if (p.kind === 'coeurs') {
          g.font = `${p.size}px serif`
          g.textAlign = 'center'
          g.fillStyle = p.color
          g.fillText('💖', p.x, p.y)
        } else if (p.kind === 'confettis') {
          g.save()
          g.translate(p.x, p.y)
          g.rotate(p.rot)
          g.fillStyle = p.color
          g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
          g.restore()
        } else {
          g.fillStyle = p.color
          g.beginPath()
          g.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2)
          g.fill()
        }
      }
      g.globalAlpha = 1
      if (parts.length > 700) parts.splice(0, parts.length - 700)
      parts = parts.filter(p => p.life > 0 && p.y < h + 80 && p.y > -160)
      frame = requestAnimationFrame(loop)
    }

    const onBurst = e => {
      const { type: t, x, y } = e.detail || {}
      if (t === 'neige') snowFlurry(x, y, x == null ? undefined : 10)
      else if (t === 'feu') explode('feu', x, y)
      else if (t === 'coeurs') hearts(x, y)
      else confetti(x, y)
    }

    resize()
    loop()
    addEventListener('resize', resize)
    addEventListener('burst', onBurst)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('resize', resize)
      removeEventListener('burst', onBurst)
    }
  }, [type])

  return <canvas ref={ref} className="fx" aria-hidden="true" />
}
