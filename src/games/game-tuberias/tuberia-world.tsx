const INK = '#1b2a38';

/** Montañas y el nacimiento entre las piedras, en (x, 0). */
export const Spring: React.FC<{ x: number; width: number }> = ({ x, width }) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <rect width={width} height="64" fill="#bfe8fb" />
    <path
      d={`M0 50 ${width * 0.14} 16 ${width * 0.28} 44 ${width * 0.46} 10 ${width * 0.66} 46 ${width * 0.84} 20 ${width} 48V64H0Z`}
      fill="#5f9a6c"
    />
    <path d={`M0 52q${width / 4}-16 ${width / 2}-4t${width / 2}-6v22H0Z`} fill="#4f8a4a" />
    <g stroke={INK} strokeWidth="2">
      <path d={`M${x - 34} 56q-4-24 14-22 4-16 20-14 18-2 20 14 18-2 14 22Z`} fill="#a9b6c2" />
      <ellipse cx={x} cy="50" rx="21" ry="10" fill="#35c4f0" />
      <path d={`M${x} 24v18M${x - 8} 28q4 8 6 14M${x + 9} 28q-4 8-6 14`} fill="none" stroke="#35c4f0" strokeWidth="3" />
      <path d={`M${x - 13} 52q6-4 12 0t12 0`} fill="none" stroke="#e5f8ff" />
    </g>
  </g>
);

/** Adornos de una casilla sin tubería, centrados en (0, 0). */
export const Decor: React.FC<{ kind: number }> = ({ kind }) => {
  if (kind === 0) {
    // Mata de café
    return (
      <g stroke={INK} strokeWidth="1.500">
        <circle cx="-10" cy="4" r="14" fill="#2f7d46" />
        <circle cx="12" cy="2" r="13" fill="#3a8f52" />
        <circle cy="-10" r="13" fill="#47a05e" />
        {[
          [-12, 6],
          [6, -8],
          [14, 6],
          [-2, 12]
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3.200" fill="#d6402f" stroke="none" />
        ))}
      </g>
    );
  }

  if (kind === 1) {
    return (
      <g stroke={INK} strokeWidth="1.800" strokeLinejoin="round">
        <path d="M-22 16q-2-22 14-24 8-14 22-6 14 4 10 30Z" fill="#9aa8b5" />
        <path d="M-14 4q4-9 12-8" fill="none" stroke="#d3dce6" />
      </g>
    );
  }

  if (kind === 2) {
    return (
      <g>
        {[
          [-16, -10],
          [14, -2],
          [-4, 16]
        ].map(([x, y], i) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((angle) => (
              <circle
                key={angle}
                cy="-4.500"
                r="3.800"
                fill={i % 2 ? '#ffd34d' : '#ffffff'}
                transform={`rotate(${angle})`}
              />
            ))}
            <circle r="3" fill="#e8590c" />
          </g>
        ))}
      </g>
    );
  }

  return (
    <path
      d="M-22 6q2-12 6 0 2-18 6 0 4-12 6 0M4-8q2-12 6 0 2-18 6 0 4-12 6 0M-8 22q2-10 5 0 2-14 5 0"
      fill="none"
      stroke="#3f7d36"
      strokeWidth="2.500"
      strokeLinecap="round"
    />
  );
};

/** La casa de la finca, apoyada en (0, 0). */
export const House: React.FC = () => (
  <g stroke={INK} strokeWidth="2.200" strokeLinejoin="round">
    <path d="M-38-40h76V0h-76Z" fill="#fdf3dc" />
    <path d="M-48-38-30-66h60l18 28Z" fill="#c2573a" />
    <path d="M-38-14h76V0h-76Z" fill="#2f6fb0" />
    <path d="M-8-28h16V0H-8Z" fill="#2f7a5b" />
    <path d="M-30-32h15v13h-15ZM16-32h15v13H16Z" fill="#8fd8f2" />
  </g>
);

/** Una mata de la huerta: seca mientras no llega el agua y florecida cuando llega. */
export const Plant: React.FC<{ flower: string }> = ({ flower }) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <g data-dry="" fill="none" stroke="#8a6a35" strokeWidth="3">
      <path d="M0 0q-1-10 5-14t4 4M0-4q-8-2-10 4M1-8q-7-8-11-3" />
    </g>
    {/* Oculta de entrada: aparece con el agua */}
    <g data-bloom="" opacity="0" transform="scale(1)">
      <path d="M0 0v-18" stroke="#2f7d46" strokeWidth="3.500" />
      <path
        d="M0-7q-12 0-13-9 11-1 13 9ZM0-10q12 0 13-9-11-1-13 9Z"
        fill="#47a05e"
        stroke="#1f5a30"
        strokeWidth="1.500"
      />
      <circle cy="-23" r="7" fill={flower} stroke={INK} strokeWidth="1.500" />
      <circle cy="-23" r="2.500" fill="#ffd34d" />
    </g>
  </g>
);
