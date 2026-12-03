/** El arrecife de adorno: corales, esponjas y pastos sobre las repisas de roca. Cada pieza se apoya en y = 0. */
const Branch = () => (
  <path
    d="M0 0V-16M0-8L-9-19L-9-26M0-5L10-17L16-22M-9-19L-15-21M10-17V-25"
    fill="none"
    stroke="#ff7590"
    strokeWidth="5"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

const Brain = () => (
  <>
    <path d="M-17 0C-17-20 17-20 17 0Z" fill="#e0a63c" />
    <path
      d="M-11-3q3-7 7-3t7-3t7 3M-6-10q3-4 6-1t6-2"
      fill="none"
      stroke="#8a5a12"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </>
);

const Fan = () => (
  <>
    <path d="M0 0L-19-18C-14-34 14-34 19-18Z" fill="#a566d6" />
    <path d="M0 0L-12-25M0 0V-30M0 0L12-25" fill="none" stroke="#5d2a86" strokeWidth="2" strokeLinecap="round" />
  </>
);

const Sponges = () => (
  <g fill="#ff9b45">
    <path d="M-15 0V-20h10V0ZM-3 0V-29h11V0ZM10 0V-15h9V0Z" />
    <path d="M-13-20h6M-1-29h7M12-15h5" stroke="#8a3d08" strokeWidth="4" strokeLinecap="round" />
  </g>
);

const Grass = () => (
  <path
    d="M-16 0q-5-14 2-24M-7 0q6-12-1-22M3 0q-5-16 4-28M12 0q6-10 1-20"
    fill="none"
    stroke="#59c27a"
    strokeWidth="4"
    strokeLinecap="round"
  />
);

/** Cada repisa: a qué lado está, dónde queda su borde de arriba y qué crece encima (a la derecha de los rótulos). */
const LEDGES = [
  { side: 'right', y: 150, grow: [<Branch key="a" />, <Brain key="b" />] },
  { side: 'left', y: 212, grow: [<Grass key="a" />, <Brain key="b" />] },
  { side: 'right', y: 274, grow: [<Fan key="a" />, <Sponges key="b" />] },
  { side: 'left', y: 336, grow: [<Sponges key="a" />, <Branch key="b" />] },
  { side: 'right', y: 398, grow: [<Fan key="a" />, <Grass key="b" />] }
];

export const Ledges = () => (
  <>
    {LEDGES.map(({ side, y, grow }) => {
      const left = side === 'left';

      return (
        <g key={y} data-ledge={y}>
          <path
            fill="#173a52"
            stroke="#2f6178"
            strokeWidth="2"
            d={
              left
                ? `M-900 ${y - 6}H78C94 ${y - 8} 106 ${y + 2} 132 ${y}C148 ${y + 4} 132 ${y + 16} 104 ${y + 18}H-900Z`
                : `M1400 ${y - 6}H422C406 ${y - 8} 394 ${y + 2} 368 ${y}C352 ${y + 4} 368 ${y + 16} 396 ${y + 18}H1400Z`
            }
          />
          <g transform={`translate(${left ? 86 : 396} ${y - 1})`}>{grow[0]}</g>
          <g transform={`translate(${left ? 112 : 448} ${y - 5})`}>{grow[1]}</g>
        </g>
      );
    })}
  </>
);

export const Seabed = () => (
  <>
    <path d="M-900 410C-200 398 60 420 220 408S520 396 700 410S1100 406 1400 412V900H-900Z" fill="#6f6b52" />
    {[70, 250, 405].map((x) => (
      <g key={x} transform={`translate(${x} 412) scale(0.7)`}>
        <Grass />
      </g>
    ))}
  </>
);
