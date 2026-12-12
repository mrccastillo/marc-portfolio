// Each floor is drawn from back to front in the same oblique projection.
function Block({ x, y, z, width, depth, height, blue = false, delay, onPlaced }: {
  x: number; y: number; z: number
  width: number; depth: number; height: number; blue?: boolean
  delay: number; onPlaced?: () => void
}) {
  const w = width
  const d = depth
  const h = height
  return (
    <g
      className="splash-block"
      style={{ animationDelay: delay + "ms" }}
      onAnimationEnd={onPlaced}
      transform={`translate(${x + y} ${(x - y) * 0.45 - z})`}
    >
      <path transform="matrix(1 .45 0 1 0 0)" fill={blue ? 'currentColor' : '#d5dbe5'} d={`M0 0h${w}v-${h}H0Z`} />
      <path transform={`matrix(1 -.45 0 1 ${w} ${w * 0.45})`} fill={blue ? '#143eaa' : 'url(#section-hatch)'} d={`M0 0h${d}v-${h}H0Z`} />
      <path transform={`translate(0 -${h}) matrix(1 .45 1 -.45 0 0)`} fill={blue ? '#679aff' : '#f8faff'} d={`M0 0H${w}V${d}H0Z`} />
    </g>
  )
}

export default function SplashModel({ onAssembled }: { onAssembled: () => void }) {
  return (
    <svg className="splash-model" viewBox="-60 -435 640 630" fill="none" stroke="#18181b" strokeWidth="1.15" strokeLinejoin="round" aria-hidden="true">
      <defs>
        <pattern id="section-hatch" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="#8993a4" stroke="none" />
          <path d="M2 0V4" strokeWidth="2" />
        </pattern>
      </defs>
      <g stroke="#8290a7" strokeWidth=".7">
        <path d="M-50 -22.5 390 175.5M180 189 575 11.25M-50 -322.5 390 -124.5M120 -435 575 -230.25M-45 -279.75 285 -428.25M210 -124.5 575 -288.75"/>
        <path strokeDasharray="5 5" d="M0 38V-360M300 175V-375M510 85V-315M210 -435V-65"/>
      </g>
      <Block delay={0} x={20} y={10} z={0} width={260} depth={190} height={12} />
      <Block delay={85} x={50} y={65} z={12} width={210} depth={115} height={68} />
      <Block delay={120} x={35} y={15} z={12} width={22} depth={45} height={68} />
      <Block delay={155} x={240} y={15} z={12} width={22} depth={45} height={68} />
      <Block delay={245} x={0} y={0} z={80} width={300} depth={210} height={22} />
      <Block delay={345} x={20} y={55} z={102} width={255} depth={140} height={80} blue />
      {Array.from({ length: 12 }, (_, i) => (
        <Block delay={400 + i * 21} key={i} x={20 + i * 14} y={12} z={102} width={6} depth={43} height={80} />
      ))}
      <Block delay={465} x={245} y={0} z={102} width={55} depth={198} height={80} />
      {/* Each nested tier adds the same gap to the exploded view. */}
      <g className="splash-tier">
        <Block delay={690} x={0} y={0} z={182} width={300} depth={210} height={42} />
        <Block delay={795} x={20} y={40} z={224} width={250} depth={150} height={44} />
        <g className="splash-tier">
          <Block delay={910} x={0} y={0} z={268} width={300} depth={210} height={32} />
          <g className="splash-tier">
            <Block delay={1030} onPlaced={onAssembled} x={42} y={96} z={300} width={60} depth={76} height={65} />
          </g>
        </g>
      </g>
      {Array.from({ length: 15 }, (_, i) => (
        <Block delay={300 + (14 - i) * 23} key={i} x={155} y={-8 * (i + 1)} z={0} width={77} depth={8} height={(15 - i) * 6.8} blue />
      ))}
    </svg>
  )
}
