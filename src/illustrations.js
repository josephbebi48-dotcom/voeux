// Illustrations fictives (SVG intégrés, aucune image externe) pour la galerie
const uri = svg => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`

const scene = (c1, c2, c3, body) => uri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${c1}"/><stop offset=".6" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/>
</linearGradient>
</defs>
<rect width="320" height="220" fill="url(#g)"/>
${body}
</svg>`)

export const SCENES = [
  // 0 — Sapin sous la neige
  scene('#071a2f', '#12355b', '#274c77', `
<circle cx="258" cy="42" r="20" fill="#ffe9a8" opacity=".95"/>
<circle cx="258" cy="42" r="32" fill="#ffe9a8" opacity=".15"/>
<g fill="#fff" opacity=".85"><circle cx="36" cy="34" r="2"/><circle cx="84" cy="22" r="1.5"/><circle cx="140" cy="40" r="1.8"/><circle cx="196" cy="26" r="1.4"/><circle cx="300" cy="70" r="1.8"/><circle cx="24" cy="86" r="1.3"/><circle cx="70" cy="70" r="1.2"/></g>
<path d="M0 182 Q70 164 140 178 T320 172 V220 H0Z" fill="#eaf4ff"/>
<polygon points="160,54 122,116 198,116" fill="#0f766e"/>
<polygon points="160,88 106,152 214,152" fill="#0b6e4f"/>
<polygon points="160,122 92,190 228,190" fill="#0a5c42"/>
<rect x="153" y="188" width="14" height="20" rx="2" fill="#6b3e26"/>
<polygon points="160,36 164,48 177,48 166,56 170,69 160,61 150,69 154,56 143,48 156,48" fill="#ffd166"/>
<polygon points="62,96 38,140 86,140" fill="#0f766e"/><polygon points="62,124 30,172 94,172" fill="#0b6e4f"/><rect x="57" y="170" width="10" height="14" fill="#6b3e26"/>
<polygon points="268,104 246,144 290,144" fill="#0f766e"/><polygon points="268,130 238,174 298,174" fill="#0b6e4f"/><rect x="263" y="172" width="10" height="14" fill="#6b3e26"/>
<g fill="#fff" opacity=".9"><circle cx="44" cy="128" r="2.4"/><circle cx="104" cy="80" r="2"/><circle cx="220" cy="96" r="2.2"/><circle cx="284" cy="60" r="2"/><circle cx="130" cy="150" r="1.8"/><circle cx="250" cy="154" r="2"/></g>
`),
  // 1 — Cadeaux
  scene('#4a0a12', '#8d0801', '#c1121f', `
<g fill="#ffd166" opacity=".22"><circle cx="44" cy="46" r="16"/><circle cx="96" cy="28" r="8"/><circle cx="272" cy="50" r="20"/><circle cx="232" cy="24" r="7"/><circle cx="300" cy="96" r="9"/></g>
<ellipse cx="160" cy="196" rx="140" ry="18" fill="#2b0508" opacity=".45"/>
<rect x="58" y="128" width="86" height="70" rx="4" fill="#0b6e4f"/>
<rect x="54" y="120" width="94" height="16" rx="4" fill="#0f8a64"/>
<rect x="94" y="120" width="14" height="78" fill="#ffd166"/>
<path d="M101 118 C84 96 68 104 78 116 C84 122 94 120 101 118Z" fill="#ffd166"/>
<path d="M101 118 C118 96 134 104 124 116 C118 122 108 120 101 118Z" fill="#ffd166"/>
<circle cx="101" cy="119" r="6" fill="#f4a900"/>
<rect x="148" y="96" width="104" height="102" rx="4" fill="#1d3557"/>
<rect x="143" y="86" width="114" height="18" rx="4" fill="#274c77"/>
<rect x="193" y="86" width="16" height="112" fill="#ffd166"/>
<rect x="143" y="130" width="114" height="12" fill="#ffd166"/>
<path d="M201 84 C182 58 162 68 174 82 C182 89 192 86 201 84Z" fill="#ffd166"/>
<path d="M201 84 C220 58 240 68 228 82 C220 89 210 86 201 84Z" fill="#ffd166"/>
<circle cx="201" cy="85" r="7" fill="#f4a900"/>
<rect x="222" y="146" width="62" height="52" rx="4" fill="#f4a261"/>
<rect x="218" y="139" width="70" height="13" rx="3" fill="#ffbe7a"/>
<rect x="247" y="139" width="12" height="59" fill="#c1121f"/>
<path d="M253 137 C241 122 230 128 238 136 C243 140 249 138 253 137Z" fill="#c1121f"/>
<path d="M253 137 C265 122 276 128 268 136 C263 140 257 138 253 137Z" fill="#c1121f"/>
<circle cx="253" cy="137" r="5" fill="#ffd166"/>
<g fill="#fff" opacity=".7"><circle cx="30" cy="150" r="2"/><circle cx="146" cy="56" r="2"/><circle cx="292" cy="140" r="2.2"/><circle cx="20" cy="90" r="1.6"/><circle cx="160" cy="30" r="1.6"/></g>
`),
  // 2 — Bougies de Noël
  scene('#06281f', '#0b3d2e', '#14532d', `
<g fill="#fff" opacity=".7"><circle cx="40" cy="30" r="1.8"/><circle cx="96" cy="52" r="1.4"/><circle cx="220" cy="28" r="1.8"/><circle cx="280" cy="58" r="1.5"/><circle cx="150" cy="22" r="1.2"/></g>
<rect x="0" y="170" width="320" height="50" fill="#3b1f14"/>
<rect x="0" y="164" width="320" height="10" fill="#5c3220"/>
<g opacity=".28" fill="#ffb703"><circle cx="126" cy="96" r="30"/><circle cx="170" cy="80" r="36"/><circle cx="212" cy="104" r="28"/></g>
<rect x="116" y="116" width="20" height="52" rx="4" fill="#fff3d6"/><rect x="116" y="116" width="20" height="10" rx="4" fill="#f6e2b8"/>
<path d="M126 92 Q136 106 126 114 Q116 106 126 92Z" fill="#ffb703"/><path d="M126 100 Q131 108 126 112 Q121 108 126 100Z" fill="#fff3c4"/>
<rect x="160" y="92" width="22" height="76" rx="4" fill="#ffe9c2"/><rect x="160" y="92" width="22" height="10" rx="4" fill="#f6d7a3"/>
<path d="M171 64 Q182 80 171 90 Q160 80 171 64Z" fill="#ff9f1c"/><path d="M171 74 Q176 82 171 87 Q166 82 171 74Z" fill="#fff3c4"/>
<rect x="204" y="124" width="18" height="44" rx="4" fill="#fff3d6"/><rect x="204" y="124" width="18" height="9" rx="4" fill="#f6e2b8"/>
<path d="M213 102 Q222 114 213 122 Q204 114 213 102Z" fill="#ffb703"/><path d="M213 109 Q217 116 213 120 Q209 116 213 109Z" fill="#fff3c4"/>
<g transform="translate(36 156)"><ellipse cx="0" cy="0" rx="26" ry="10" transform="rotate(-24)" fill="#0f8a64"/><ellipse cx="34" cy="6" rx="26" ry="10" transform="rotate(22)" fill="#0b6e4f"/><circle cx="18" cy="-4" r="6" fill="#d90429"/><circle cx="28" cy="10" r="6" fill="#ef233c"/><circle cx="8" cy="12" r="5" fill="#d90429"/></g>
<g transform="translate(262 160)"><ellipse cx="0" cy="0" rx="22" ry="9" transform="rotate(20)" fill="#0f8a64"/><ellipse cx="-26" cy="6" rx="22" ry="9" transform="rotate(-22)" fill="#0b6e4f"/><circle cx="-14" cy="-4" r="5" fill="#ef233c"/><circle cx="-24" cy="10" r="5" fill="#d90429"/></g>
`),
  // 3 — Traîneau sous la lune
  scene('#141033', '#2b1e5c', '#4c2f86', `
<circle cx="248" cy="52" r="30" fill="#ffe9a8"/>
<circle cx="248" cy="52" r="48" fill="#ffe9a8" opacity=".12"/>
<g fill="#fff" opacity=".85"><circle cx="40" cy="34" r="2"/><circle cx="90" cy="62" r="1.5"/><circle cx="150" cy="28" r="1.8"/><circle cx="196" cy="70" r="1.4"/><circle cx="292" cy="98" r="1.8"/><circle cx="60" cy="96" r="1.2"/></g>
<path d="M0 176 Q70 140 150 168 T320 158 V220 H0Z" fill="#dbe7ff" opacity=".92"/>
<path d="M0 196 Q90 168 190 190 T320 182 V220 H0Z" fill="#f4f9ff"/>
<g transform="translate(92 118)">
<path d="M0 34 Q60 64 150 40 L142 60 Q62 84 -4 58 Z" fill="#c1121f"/>
<path d="M-8 58 Q60 88 146 62" fill="none" stroke="#ffd166" stroke-width="5" stroke-linecap="round"/>
<path d="M0 34 L8 4 Q14 -4 22 2 L16 34 Z" fill="#8d0801"/>
<rect x="26" y="2" width="30" height="26" rx="3" fill="#0b6e4f"/><rect x="40" y="2" width="6" height="26" fill="#ffd166"/>
<rect x="62" y="12" width="24" height="20" rx="3" fill="#1d3557"/><rect x="72" y="12" width="5" height="20" fill="#ffd166"/>
<rect x="92" y="18" width="20" height="16" rx="3" fill="#f4a261"/>
<circle cx="46" cy="-6" r="7" fill="#ffd166"/><circle cx="78" cy="0" r="6" fill="#ff8fab"/>
</g>
<g fill="#fff" opacity=".9"><circle cx="36" cy="120" r="2.4"/><circle cx="130" cy="92" r="2"/><circle cx="212" cy="118" r="2.2"/><circle cx="288" cy="140" r="2"/><circle cx="180" cy="146" r="1.8"/><circle cx="70" cy="150" r="1.8"/></g>
`),
  // 4 — Cheminée chaleureuse
  scene('#2b120c', '#3a1a12', '#4a1a10', `
<g stroke="#2a110b" stroke-width="2" opacity=".45"><path d="M0 34H320M0 68H320M0 102H320M0 136H320M0 170H320"/><path d="M60 0V34M180 0V34M280 0V34M30 34V68M140 34V68M240 34V68M80 68V102M200 68V102M300 68V102M40 102V136M160 102V136M260 102V136"/></g>
<rect x="40" y="44" width="240" height="18" rx="4" fill="#6b3e26"/>
<rect x="52" y="62" width="216" height="14" rx="3" fill="#4a2818"/>
<path d="M74 46 L74 92 Q74 104 86 104 L92 104 Q104 104 104 92 L104 46 Z" fill="#c1121f"/>
<rect x="72" y="42" width="34" height="12" rx="4" fill="#fff"/>
<rect x="144" y="46" width="34" height="12" rx="4" fill="#fff"/><path d="M146 46 L146 88 Q146 100 158 100 L164 100 Q176 100 176 88 L176 46 Z" fill="#0b6e4f"/>
<rect x="214" y="42" width="34" height="12" rx="4" fill="#fff"/><path d="M216 46 L216 92 Q216 104 228 104 L234 104 Q246 104 246 92 L246 46 Z" fill="#c1121f"/>
<rect x="86" y="112" width="148" height="108" rx="8" fill="#1c0c08"/>
<path d="M86 112 Q160 84 234 112 L234 126 Q160 98 86 126 Z" fill="#5c3220"/>
<ellipse cx="160" cy="204" rx="56" ry="12" fill="#3a1f14"/>
<rect x="120" y="196" width="80" height="12" rx="6" fill="#6b3e26" transform="rotate(-6 160 202)"/>
<rect x="120" y="196" width="80" height="12" rx="6" fill="#5c3220" transform="rotate(6 160 202)"/>
<path d="M126 198 Q116 164 140 142 Q138 164 152 170 Q152 138 172 120 Q174 152 190 164 Q190 146 198 138 Q208 170 190 198 Z" fill="#ff7b00"/>
<path d="M140 198 Q134 174 152 158 Q152 176 164 178 Q166 152 178 142 Q182 168 188 178 Q194 186 184 198 Z" fill="#ffd166"/>
<path d="M152 198 Q150 182 160 172 Q162 184 170 186 Q174 192 168 198 Z" fill="#fff3c4"/>
<g fill="#ffd166" opacity=".8"><circle cx="110" cy="128" r="2"/><circle cx="214" cy="122" r="1.8"/><circle cx="250" cy="140" r="1.6"/><circle cx="66" cy="120" r="1.6"/><circle cx="160" cy="98" r="1.8"/></g>
`),
  // 5 — Feux d'artifice du Nouvel An
  scene('#0a1030', '#1b1f5e', '#5b2a86', `
<g opacity=".9">
<g transform="translate(84 70)"><circle r="34" fill="none" stroke="#ffd166" stroke-width="2" opacity=".35"/><g fill="#ffd166"><circle cx="0" cy="-30" r="2.6"/><circle cx="21" cy="-21" r="2.2"/><circle cx="30" cy="0" r="2.6"/><circle cx="21" cy="21" r="2.2"/><circle cx="0" cy="30" r="2.6"/><circle cx="-21" cy="21" r="2.2"/><circle cx="-30" cy="0" r="2.6"/><circle cx="-21" cy="-21" r="2.2"/></g></g>
<g transform="translate(238 58)"><circle r="40" fill="none" stroke="#ff8fab" stroke-width="2" opacity=".3"/><g fill="#ff8fab"><circle cx="0" cy="-36" r="2.8"/><circle cx="26" cy="-25" r="2.4"/><circle cx="36" cy="0" r="2.8"/><circle cx="26" cy="25" r="2.4"/><circle cx="0" cy="36" r="2.8"/><circle cx="-26" cy="25" r="2.4"/><circle cx="-36" cy="0" r="2.8"/><circle cx="-26" cy="-25" r="2.4"/></g></g>
<g transform="translate(166 104)"><circle r="24" fill="none" stroke="#8ecae6" stroke-width="2" opacity=".35"/><g fill="#8ecae6"><circle cx="0" cy="-22" r="2"/><circle cx="16" cy="-16" r="1.8"/><circle cx="22" cy="0" r="2"/><circle cx="16" cy="16" r="1.8"/><circle cx="0" cy="22" r="2"/><circle cx="-16" cy="16" r="1.8"/><circle cx="-22" cy="0" r="2"/><circle cx="-16" cy="-16" r="1.8"/></g></g>
</g>
<g fill="#fff" opacity=".8"><circle cx="30" cy="30" r="1.8"/><circle cx="140" cy="26" r="1.5"/><circle cx="300" cy="40" r="1.8"/><circle cx="56" cy="112" r="1.4"/><circle cx="290" cy="112" r="1.6"/><circle cx="120" cy="140" r="1.4"/></g>
<g fill="#0a0f2a"><rect x="0" y="172" width="320" height="48"/><rect x="18" y="146" width="30" height="74"/><rect x="56" y="160" width="24" height="60"/><rect x="90" y="132" width="34" height="88"/><rect x="134" y="154" width="26" height="66"/><rect x="170" y="140" width="30" height="80"/><rect x="208" y="164" width="22" height="56"/><rect x="240" y="136" width="36" height="84"/><rect x="286" y="156" width="26" height="64"/></g>
<g fill="#ffd166" opacity=".9"><rect x="28" y="158" width="5" height="7"/><rect x="38" y="170" width="5" height="7"/><rect x="100" y="146" width="5" height="7"/><rect x="112" y="164" width="5" height="7"/><rect x="180" y="152" width="5" height="7"/><rect x="252" y="150" width="5" height="7"/><rect x="264" y="170" width="5" height="7"/><rect x="296" y="168" width="5" height="7"/></g>
<g><rect x="142" y="198" width="10" height="22" rx="2" fill="#ff8fab"/><rect x="156" y="198" width="10" height="22" rx="2" fill="#ffd166"/><rect x="170" y="198" width="10" height="22" rx="2" fill="#8ecae6"/></g>
`),
]
