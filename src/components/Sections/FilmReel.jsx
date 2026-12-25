/* Film makarası — iki flanşlı metal makara (SVG).
   .freel__spin döner; ışık (.freel__light) sabit kalır. */
const HOLES = [0, 72, 144, 216, 288]
const at = (deg, r) => {
  const a = ((deg - 90) * Math.PI) / 180
  return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]
}

function Flange({ fill }) {
  return (
    <>
      <circle cx="200" cy="200" r="196" fill={fill} mask="url(#freel-holes)" />
      {HOLES.map((deg) => {
        const [cx, cy] = at(deg, 118)
        return <circle key={deg} cx={cx} cy={cy} r="50" fill="none" stroke="#0b0f0d" strokeOpacity=".45" strokeWidth="2.5" />
      })}
    </>
  )
}

export default function FilmReel() {
  return (
    <div className="freel">
      <svg viewBox="0 0 400 400" className="freel__svg">
        <defs>
          <radialGradient id="freel-wound" gradientUnits="userSpaceOnUse" cx="200" cy="200" r="168">
            <stop offset=".4" stopColor="#0c0d0c" />
            <stop offset=".85" stopColor="#131412" />
            <stop offset="1" stopColor="#20211d" />
          </radialGradient>
          <mask id="freel-holes">
            <rect width="400" height="400" fill="#fff" />
            {HOLES.map((deg) => {
              const [cx, cy] = at(deg, 118)
              return <circle key={deg} cx={cx} cy={cy} r="50" fill="#000" />
            })}
            {HOLES.map((deg) => {
              const [cx, cy] = at(deg + 36, 46)
              return <circle key={deg} cx={cx} cy={cy} r="8" fill="#000" />
            })}
            <circle cx="200" cy="200" r="15" fill="#000" />
          </mask>
        </defs>
        <g className="freel__spin">
          {/* sarılı film: düz, mat siyah; yalnızca dış kenarı hafif ışık alır */}
          <circle cx="200" cy="200" r="168" fill="url(#freel-wound)" />
          <circle cx="200" cy="200" r="64" fill="#3a3229" />
          {/* ön flanş */}
          <Flange fill="#a79f8e" />
          <circle cx="200" cy="200" r="193" fill="none" stroke="#d9d4c6" strokeOpacity=".7" strokeWidth="2" />
          <circle cx="200" cy="200" r="183" fill="none" stroke="#0b0f0d" strokeOpacity=".28" strokeWidth="1.5" />
          <circle cx="200" cy="200" r="64" fill="none" stroke="#0b0f0d" strokeOpacity=".3" strokeWidth="1.5" />
          <circle cx="200" cy="200" r="26" fill="none" stroke="#0b0f0d" strokeOpacity=".4" strokeWidth="1.5" />
        </g>
      </svg>
    </div>
  )
}
