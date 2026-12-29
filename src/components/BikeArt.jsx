/**
 * Bespoke playful pop-art SVG illustrations for each two-wheeler silhouette.
 * Zero broken image URLs, crisp at every size, dynamically colored per bike!
 */

const INK = '#18181B';

const Wheels = ({ cx1 = 78, cy1 = 128, cx2 = 222, cy2 = 128, r = 30, accent = '#FFD60A' }) => (
  <g>
    {/* Rear Wheel */}
    <circle cx={cx1} cy={cy1} r={r} fill={INK} />
    <circle cx={cx1} cy={cy1} r={r * 0.62} fill="#FFF8EC" stroke={INK} strokeWidth="4" />
    <circle cx={cx1} cy={cy1} r={r * 0.34} fill={accent} stroke={INK} strokeWidth="3.5" />
    <line x1={cx1 - r * 0.56} y1={cy1} x2={cx1 + r * 0.56} y2={cy1} stroke={INK} strokeWidth="3" />
    <line x1={cx1} y1={cy1 - r * 0.56} x2={cx1} y2={cy1 + r * 0.56} stroke={INK} strokeWidth="3" />
    {/* Front Wheel */}
    <circle cx={cx2} cy={cy2} r={r} fill={INK} />
    <circle cx={cx2} cy={cy2} r={r * 0.62} fill="#FFF8EC" stroke={INK} strokeWidth="4" />
    <circle cx={cx2} cy={cy2} r={r * 0.34} fill={accent} stroke={INK} strokeWidth="3.5" />
    <line x1={cx2 - r * 0.56} y1={cy2} x2={cx2 + r * 0.56} y2={cy2} stroke={INK} strokeWidth="3" />
    <line x1={cx2} y1={cy2 - r * 0.56} x2={cx2} y2={cy2 + r * 0.56} stroke={INK} strokeWidth="3" />
  </g>
);

const SpeedLines = ({ color = INK }) => (
  <g opacity="0.28" stroke={color} strokeWidth="4" strokeLinecap="round">
    <line x1="16" y1="68" x2="48" y2="68" />
    <line x1="10" y1="84" x2="36" y2="84" />
    <line x1="20" y1="100" x2="54" y2="100" />
  </g>
);

export default function BikeArt({ variant = 'sport', color = '#FF5C35', accent = '#FFD60A', className = 'w-full h-full' }) {
  const isLight = color === '#18181B';
  const bodyColor = isLight ? '#27272A' : color;

  return (
    <svg viewBox="0 0 300 180" fill="none" className={className} aria-hidden="true">
      {/* Ground shadow */}
      <ellipse cx="150" cy="160" rx="108" ry="9" fill={INK} opacity="0.16" />
      <SpeedLines color={isLight ? '#18181B' : INK} />

      {variant === 'ev-scooter' && (
        <g>
          {/* Floating electric sparkle */}
          <path d="M248 26 L254 40 L268 42 L256 50 L258 64 L248 54 L236 60 L242 48 L234 38 L245 38 Z" fill="#FFD60A" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <Wheels cx1={82} cy1={128} cx2={216} cy2={128} r={26} accent={accent} />
          {/* Sleek rear body */}
          <path d="M58 106 C64 78, 102 74, 134 86 L154 114 L182 114 L198 62 L222 66 L216 128 L174 128 L138 128 L76 128 Z" fill={bodyColor} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          {/* Footboard */}
          <rect x="128" y="114" width="66" height="14" rx="6" fill={INK} />
          {/* Seat */}
          <path d="M68 82 Q104 68 138 80 L132 92 L70 92 Z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          {/* Front apron + LED DRL */}
          <path d="M196 62 C214 64, 232 82, 234 106 L212 108 L194 74 Z" fill={accent} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <line x1="224" y1="78" x2="233" y2="96" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
          {/* Handlebar */}
          <path d="M192 60 L182 44 L204 42" stroke={INK} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="204" cy="42" r="7" fill="#FFF8EC" stroke={INK} strokeWidth="3.5" />
          {/* Bolt decal */}
          <path d="M108 96 L98 110 L106 110 L102 122 L116 106 L108 106 Z" fill="#FFFFFF" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        </g>
      )}

      {variant === 'scooter' && (
        <g>
          <Wheels cx1={82} cy1={128} cx2={216} cy2={128} r={25} accent={accent} />
          {/* Classic curvy body */}
          <path d="M56 104 C62 78, 98 76, 130 88 L142 118 L184 118 L198 66 L224 68 L224 112 L192 128 L76 128 Z" fill={bodyColor} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          {/* Exhaust */}
          <path d="M74 128 L52 122 L52 114 L82 118 Z" fill="#71717A" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          {/* Floor mat */}
          <rect x="130" y="116" width="58" height="12" rx="4" fill={INK} />
          {/* Cushy Seat */}
          <path d="M68 82 C88 68, 120 70, 136 84 L132 92 L70 92 Z" fill={INK} />
          {/* Stripe accent */}
          <path d="M74 102 C98 96, 118 98, 134 104" stroke={accent} strokeWidth="6" strokeLinecap="round" />
          {/* Headlight cowl */}
          <path d="M196 64 L188 46 L214 44 L220 62 Z" fill={bodyColor} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <circle cx="218" cy="52" r="8" fill="#FFF8EC" stroke={INK} strokeWidth="3.5" />
        </g>
      )}

      {variant === 'sport' && (
        <g>
          <Wheels cx1={78} cy1={128} cx2={224} cy2={128} r={30} accent={accent} />
          {/* Swingarm + frame */}
          <path d="M78 128 L134 118 L166 78 L206 72 L224 128" stroke={INK} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Exhaust */}
          <path d="M112 126 L56 106 L62 96 L122 118 Z" fill="#52525B" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          {/* Muscular tank & aggressive tail */}
          <path d="M62 72 L112 88 L138 72 C164 56, 194 60, 210 80 L176 98 L128 98 L94 86 Z" fill={bodyColor} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          {/* Sharp front fairing */}
          <path d="M202 68 L238 82 L226 98 L194 88 Z" fill={accent} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M226 80 L238 84" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          {/* Seat */}
          <path d="M84 82 L126 92 L134 80 L94 74 Z" fill={INK} />
          {/* Engine block */}
          <rect x="132" y="96" width="38" height="28" rx="6" fill="#27272A" stroke={INK} strokeWidth="4" />
          {/* Racing stripes */}
          <path d="M148 76 L186 72" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          {/* Clip-on bar */}
          <path d="M196 66 L184 54 L204 52" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {variant === 'commuter' && (
        <g>
          <Wheels cx1={78} cy1={128} cx2={222} cy2={128} r={29} accent={accent} />
          {/* Rear grab rail */}
          <path d="M58 84 L82 84" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          {/* Frame */}
          <path d="M78 128 L134 122 L152 80 L198 76 L222 128" stroke={INK} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          {/* Horizontal exhaust */}
          <path d="M138 126 L56 122 L56 112 L138 118 Z" fill="#A1A1AA" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          {/* Classic flat tank */}
          <path d="M136 74 C158 64, 184 64, 196 80 L186 98 L138 94 Z" fill={bodyColor} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          {/* Long comfy bench seat */}
          <path d="M68 82 L138 82 L138 96 L70 96 Z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          {/* Side panel */}
          <rect x="98" y="96" width="38" height="20" rx="5" fill={accent} stroke={INK} strokeWidth="4" />
          {/* Engine */}
          <rect x="140" y="96" width="34" height="28" rx="6" fill="#52525B" stroke={INK} strokeWidth="3.5" />
          {/* Round headlight + tall handlebar */}
          <path d="M198 76 L190 50 L208 50" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="218" cy="70" r="12" fill="#FFF8EC" stroke={INK} strokeWidth="4.5" />
        </g>
      )}

      {variant === 'cruiser' && (
        <g>
          <Wheels cx1={76} cy1={130} cx2={228} cy2={130} r={29} accent={accent} />
          {/* Low slung chassis */}
          <path d="M76 130 L130 128 L158 84 L196 68 L228 130" stroke={INK} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Fat chrome exhaust */}
          <path d="M132 132 L48 132 L48 120 L132 122 Z" fill="#D4D4D8" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          {/* Teardrop tank */}
          <path d="M130 84 C150 62, 186 58, 200 82 L182 102 L136 98 Z" fill={bodyColor} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M148 76 C164 69, 178 70, 188 78" stroke={accent} strokeWidth="5" strokeLinecap="round" />
          {/* Low saddle */}
          <path d="M62 96 L94 94 L112 102 L136 92 L136 104 L68 106 Z" fill={INK} />
          {/* Big chunky V-block */}
          <rect x="130" y="96" width="44" height="32" rx="7" fill="#3F3F46" stroke={INK} strokeWidth="4.5" />
          <circle cx="152" cy="112" r="9" fill={accent} stroke={INK} strokeWidth="3" />
          {/* Tall retro bars & round headlight */}
          <path d="M196 68 L180 42 L202 38" stroke={INK} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="216" cy="70" r="14" fill="#FFF8EC" stroke={INK} strokeWidth="5" />
          <circle cx="216" cy="70" r="6" fill="#FFD60A" />
        </g>
      )}

      {variant === 'adventure' && (
        <g>
          {/* Mountain badge behind */}
          <path d="M108 62 L132 32 L152 54 L168 38 L194 62 Z" fill={accent} opacity="0.45" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <Wheels cx1={76} cy1={130} cx2={226} cy2={130} r={31} accent={accent} />
          {/* High ground clearance frame */}
          <path d="M76 130 L132 108 L164 72 L204 64 L226 130" stroke={INK} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* High exhaust */}
          <path d="M126 112 L58 88 L64 78 L132 104 Z" fill="#52525B" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          {/* Tall windscreen & beak */}
          <path d="M198 62 L212 30 L226 36 L216 66 Z" fill="#38BDF8" opacity="0.7" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M206 72 L248 80 L216 90 Z" fill={bodyColor} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          {/* Rugged body */}
          <path d="M72 80 L136 82 L162 62 L206 66 L192 94 L132 98 L72 92 Z" fill={bodyColor} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          {/* Seat */}
          <path d="M78 78 L138 82 L132 92 L76 90 Z" fill={INK} />
          {/* Bash plate */}
          <path d="M128 112 L170 112 L176 122 L124 122 Z" fill="#FFD60A" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}
