// Aperçu animé en CSS de chaque ambiance (utilisé dans le formulaire)
const COLORS = ['#ffd166', '#ef476f', '#06d6a0', '#8ecae6', '#ffffff']

export default function MiniAnim({ type }) {
  if (type === 'neige') {
    return (
      <span className="mini mini-neige" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${6 + i * 10.5}%`,
              animationDelay: `${-((i * 0.37) % 2.4)}s`,
              animationDuration: `${1.8 + (i % 3) * 0.45}s`,
            }}
          />
        ))}
      </span>
    )
  }
  if (type === 'confettis') {
    return (
      <span className="mini mini-confettis" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${5 + i * 9.5}%`,
              background: COLORS[i % COLORS.length],
              animationDelay: `${-((i * 0.29) % 1.8)}s`,
              animationDuration: `${1.4 + (i % 3) * 0.35}s`,
            }}
          />
        ))}
      </span>
    )
  }
  if (type === 'coeurs') {
    return (
      <span className="mini mini-coeurs" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${10 + i * 15}%`,
              animationDelay: `${-((i * 0.5) % 2.4)}s`,
              animationDuration: `${2.2 + (i % 2) * 0.6}s`,
              fontSize: `${10 + (i % 3) * 3}px`,
            }}
          >
            💖
          </i>
        ))}
      </span>
    )
  }
  return (
    <span className="mini mini-feu" aria-hidden="true">
      {[0, 1].map(b => (
        <span key={b} className="burst" style={{ left: `${b ? 68 : 32}%`, top: `${b ? 38 : 52}%` }}>
          {Array.from({ length: 8 }, (_, i) => (
            <i
              key={i}
              style={{
                '--a': `${i * 45}deg`,
                '--c': COLORS[(i + b) % COLORS.length],
                animationDelay: `${-((b * 0.6 + i * 0.03) % 1.3)}s`,
              }}
            />
          ))}
        </span>
      ))}
    </span>
  )
}
