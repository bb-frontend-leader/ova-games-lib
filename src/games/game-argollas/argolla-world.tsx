import { BEAM, HEIGHT } from './lib/layout';

const INK = '#24160c';
const SHIRTS = ['#c22536', '#ffd23f', '#1668a8', '#fdfbf4', '#7b3fa8', '#2f7d46'];
const FLAGS = ['#c22536', '#ffd23f', '#2f7d46', '#fdfbf4', '#1668a8'];

/** La plaza del pueblo en fiestas: cielo, montañas, iglesia, casas, público tras la cerca y la pista. */
export const Plaza: React.FC<{ width: number }> = ({ width }) => {
  const people = Array.from({ length: Math.ceil(width / 30) }, (_, i) => i);
  const posts = Array.from({ length: Math.ceil(width / 60) + 1 }, (_, i) => i * 60);

  return (
    <g>
      <rect width={width} height={HEIGHT} fill="#a9dcf5" />
      <circle cx={width - 44} cy="34" r="19" fill="#ffd23f" />
      <path
        d={`M0 196 ${width * 0.16} 118l${width * 0.14} 52 ${width * 0.2}-76 ${width * 0.19} 72 ${width * 0.15}-42 ${width * 0.16} 50v100H0Z`}
        fill="#6fae7d"
      />
      <path d={`M0 214q${width * 0.3}-44 ${width * 0.6}-6t${width * 0.4}-14v80H0Z`} fill="#4f9460" />

      {/* Casas y la torre de la iglesia */}
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        {[0.04, 0.3, 0.74, 0.9].map((at, i) => (
          <g key={at} transform={`translate(${width * at} ${200 + (i % 2) * 8})`}>
            <path d={`M0 14h46v${46 - (i % 2) * 8}H0Z`} fill={i % 2 ? '#ffe9c4' : '#fdfbf4'} />
            <path d="M-5 16 23-4l28 20Z" fill="#c4562f" />
            <path d="M9 28h10v12H9ZM29 28h10v12H29Z" fill={i % 2 ? '#2f7d46' : '#1668a8'} />
          </g>
        ))}
        <g transform={`translate(${width * 0.55} 128)`}>
          <path d="M0 40h40v96H0Z" fill="#fdfbf4" />
          <path d="M-4 42 20 8l24 34Z" fill="#c4562f" />
          <path d="M20 8V-8M13-2h14" />
          <path d="M12 66v-8a8 8 0 0 1 16 0v8Z" fill="#7a4a24" />
        </g>
      </g>

      {/* El público */}
      <g>
        {people.map((i) => (
          <g key={i} data-fan="" transform={`translate(${12 + i * 30} ${262 + ((i * 7) % 11)})`}>
            <g stroke={INK} strokeWidth="1.500">
              <path d="M-13 30q0-24 13-24t13 24Z" fill={SHIRTS[i % SHIRTS.length]} />
              <circle r="8" fill={i % 3 ? '#c98a5c' : '#8d5a37'} />
              {i % 2 === 0 && <path d="M-13-5h26M-7-5q0-9 7-9t7 9" fill="#eccb73" />}
            </g>
          </g>
        ))}
      </g>

      {/* La cerca de guadua y la pista */}
      <path d={`M0 292h${width}v${HEIGHT - 292}H0Z`} fill="#d6a566" />
      <g stroke="#8a6a2c" strokeLinecap="round">
        <path d={`M0 280h${width}M0 298h${width}`} strokeWidth="7" />
        {posts.map((x) => (
          <path key={x} d={`M${x} 270v38`} strokeWidth="8" />
        ))}
      </g>
      <path
        d={`M${width * 0.08} 330h34M${width * 0.34} 384h46M${width * 0.62} 322h28M${width * 0.84} 386h40M20 394h22`}
        stroke="#a8773c"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );
};

/** Dos guaduas, el travesaño y el festón del que cuelgan las argollas. */
export const Arch: React.FC<{ from: number; to: number; width: number }> = ({ from, to, width }) => {
  const left = from;
  const right = Math.min(to, width - 7);
  const flags = Array.from({ length: Math.floor((right - left) / 24) }, (_, i) => left + 12 + i * 24);

  return (
    <g strokeLinejoin="round">
      <g stroke={INK} strokeWidth="13" strokeLinecap="round">
        <path d={`M${left} 322V${BEAM - 22}M${right} 322V${BEAM - 22}M${left - 6} ${BEAM}H${right + 6}`} />
      </g>
      <g stroke="#c8a24a" strokeWidth="8" strokeLinecap="round">
        <path d={`M${left} 322V${BEAM - 22}M${right} 322V${BEAM - 22}M${left - 6} ${BEAM}H${right + 6}`} />
      </g>
      <path
        d={[110, 176, 242].map((y) => `M${left - 5} ${y}h10M${right - 5} ${y}h10`).join('')}
        stroke="#7d6120"
        strokeWidth="2.500"
      />
      <path
        d={`M${left} ${BEAM - 22}Q${(left + right) / 2} ${BEAM - 2} ${right} ${BEAM - 22}`}
        fill="none"
        stroke={INK}
      />
      {flags.map((x, i) => {
        const t = (x - left) / (right - left);
        // La altura de la cuerda en esa posición (curva cuadrática)
        const y = BEAM - 22 + 40 * t * (1 - t);

        return (
          <path
            key={x}
            d={`M${x - 8} ${y - 1}h16l-8 15Z`}
            fill={FLAGS[i % FLAGS.length]}
            stroke={INK}
            strokeWidth="1.200"
          />
        );
      })}
    </g>
  );
};
