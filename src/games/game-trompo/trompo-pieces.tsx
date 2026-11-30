import { useId } from 'react';

/* Estampa de barrio: casas de colores, andén y patio de tierra con la «troya» pintada en tiza */

const SKIN = '#b9763f';
const SKIN_DARK = '#9c5f2e';
const HAIR = '#2c1a10';

/** La calle: casas, andén, tierra y la troya. */
export const Barrio = () => (
  <g>
    <rect x="-20" y="-20" width="640" height="300" fill="#9ed8f2" />
    <circle cx="540" cy="52" r="26" fill="#ffd24a" />
    <path d="M70 62c6-18 32-20 40-6 12-8 30-2 30 12H62c-2-4 2-6 8-6Z" fill="#ffffff" />

    {/* Casa amarilla */}
    <path d="M-20 96 80 62l100 34v176H-20Z" fill="#f4b740" />
    <path d="M-30 100 80 58l110 42-6 12L80 74-24 112Z" fill="#b8432b" />
    <rect x="22" y="152" width="46" height="52" rx="3" fill="#ffffff" />
    <path d="M26 156h38v44H26ZM45 156v44M26 178h38" fill="none" stroke="#1d6f8a" strokeWidth="4" />
    <rect x="104" y="160" width="48" height="112" rx="3" fill="#1d6f8a" />
    <circle cx="143" cy="218" r="4" fill="#ffd24a" />

    {/* Casa verde */}
    <path d="M180 120h190v152H180Z" fill="#6cbf9b" />
    <path d="M170 112h210v18H170Z" fill="#8c3b28" />
    <rect x="212" y="156" width="52" height="56" rx="26" fill="#ffffff" />
    <path d="M238 158v52M214 184h48" fill="none" stroke="#a0392a" strokeWidth="4" />
    <rect x="296" y="156" width="46" height="116" rx="3" fill="#a0392a" />

    {/* Casa rosada */}
    <path d="M370 90 480 56l140 44v172H370Z" fill="#f08a9b" />
    <path d="M358 94 480 52l150 48-6 12-144-44-116 38Z" fill="#7a3a8a" />
    <rect x="404" y="140" width="60" height="62" rx="3" fill="#fff2cf" />
    <path d="M414 140v62M434 140v62M454 140v62" fill="none" stroke="#7a3a8a" strokeWidth="4" />
    <rect x="506" y="154" width="54" height="118" rx="3" fill="#fff2cf" />
    <path d="M533 154v118" stroke="#7a3a8a" strokeWidth="4" />

    {/* Andén y patio */}
    <rect x="-20" y="272" width="640" height="16" fill="#cfc5b5" />
    <rect x="-20" y="288" width="640" height="132" fill="#c9854c" />
    <path d="M-20 288h640v6H-20Z" fill="#a8672f" />
    <g fill="#a8672f" opacity="0.55">
      <circle cx="36" cy="372" r="4" />
      <circle cx="92" cy="316" r="3" />
      <circle cx="250" cy="382" r="5" />
      <circle cx="508" cy="378" r="3" />
      <circle cx="560" cy="310" r="4" />
    </g>

    {/* La troya */}
    <ellipse cx="385" cy="344" rx="128" ry="36" fill="none" stroke="#fff7e6" strokeWidth="5" strokeDasharray="16 9" />
    <path d="m378 344 14 0M385 340v8" stroke="#fff7e6" strokeWidth="4" strokeLinecap="round" />
  </g>
);

export type KidPose = 'hold' | 'wind' | 'throw' | 'watch' | 'palm' | 'swing' | 'cheer' | 'oops';

/** Los brazos de cada postura (el origen está en los pies). */
const ARMS: Record<KidPose, [string, string]> = {
  hold: ['M-22-122-40-92-32-62', 'M22-122 46-100 62-112'],
  wind: ['M-22-122-6-92 40-104', 'M22-122 52-108 62-112'],
  throw: ['M-22-122-46-104-58-124', 'M22-122 56-104 90-88'],
  watch: ['M-22-122-38-92-34-62', 'M22-122 38-92 34-62'],
  palm: ['M-22-122-38-92-34-62', 'M22-122 56-104 92-108'],
  swing: ['M-22-122-2-96 46-100', 'M22-122 62-112 112-100'],
  cheer: ['M-22-122-50-142-56-176', 'M22-122 50-142 56-176'],
  oops: ['M-22-122-4-94 24-106', 'M22-122 40-94 14-92']
};

/** La manga: el comienzo del brazo, del color de la camiseta. */
const sleeve = (arm: string) => {
  const [x, y, toX, toY] = (arm.match(/-?\d+/g) ?? []).map(Number);
  const k = 13 / Math.hypot(toX - x, toY - y);

  return `M${x} ${y}l${(toX - x) * k} ${(toY - y) * k}`;
};

/** Quien juega: gorra al revés, camiseta de rayas y tenis. El origen está en los pies. */
export const Kid = ({ pose }: { pose: KidPose }) => {
  const clip = useId();
  const happy = pose === 'cheer' || pose === 'palm';

  return (
    <g data-kid={pose}>
      {/* Piernas */}
      <path d="M-13-62-18-10M13-62 18-10" fill="none" stroke={SKIN} strokeWidth="13" strokeLinecap="round" />
      <path d="M-29-12h22v12h-26c0-6 1-10 4-12ZM7-12h22c3 2 4 6 4 12H7Z" fill="#ffffff" />
      <path d="M-33-2h26M7-2h26" stroke="#c23b2a" strokeWidth="4" />
      <path d="M-26-78h52l6 34-24 3-8-20-8 20-24-3Z" fill="#26456e" />

      {/* Camiseta */}
      <clipPath id={clip}>
        <path d="M-24-132q24-12 48 0l6 56h-60Z" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect x="-34" y="-142" width="68" height="70" fill="#e0412f" />
        <path d="M-34-120h68M-34-102h68M-34-84h68" stroke="#fff2cf" strokeWidth="7" />
      </g>

      {/* Cabeza */}
      <path d="M-6-140h12v12H-6Z" fill={SKIN_DARK} />
      <circle cx="0" cy="-160" r="27" fill={SKIN} />
      <path d="M-27-162c-2-24 20-34 37-26 12 4 18 14 17 24-8-2-14-7-17-14-10 8-23 13-37 16Z" fill={HAIR} />
      <path d="M-25-175c6-18 42-20 50-1Z" fill="#12a5a0" />
      <path d="M-25-176h-16c-3 0-3 7 1 7h15Z" fill="#0d7d79" />
      <g fill={HAIR}>
        <circle cx="-1" cy="-157" r="3.4" />
        <circle cx="17" cy="-157" r="3.4" />
      </g>
      {pose === 'oops' ? (
        <ellipse cx="9" cy="-142" rx="5" ry="6" fill="#6b2418" />
      ) : happy ? (
        <path d="M-1-147q10 14 20 0Z" fill="#6b2418" />
      ) : (
        <path d="M1-145q8 7 16 0" fill="none" stroke="#6b2418" strokeWidth="3" strokeLinecap="round" />
      )}

      {/* Brazos y mangas */}
      {ARMS[pose].map((d) => (
        <g key={d} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={d} stroke={SKIN} strokeWidth="11" />
          <path d={sleeve(d)} stroke="#e0412f" strokeWidth="15" />
        </g>
      ))}
    </g>
  );
};

const BODY = 'M0 0-5-12C-26-22-34-38-31-50-27-64-12-68 0-68S27-64 31-50C34-38 26-22 5-12Z';

/**
 * El trompo, con la punta en el origen: madera con franjas pintadas, cabeza y puya de metal. Los brillos que cruzan el
 * cuerpo dan la sensación de que gira.
 */
export const Top = ({ shine = true }: { shine?: boolean }) => {
  const clip = useId();

  return (
    <g>
      <path d="M-3-13 0 2l3-15Z" fill="#8a97a3" />
      <path d="M-7-66-6-77q6-5 12 0l1 11Z" fill="#8a5526" />
      <clipPath id={clip}>
        <path d={BODY} />
      </clipPath>
      <path d={BODY} fill="#c98a45" />
      <g clipPath={`url(#${clip})`}>
        <path d="M-40-62q40 12 80 0v12q-40 14-80 0Z" fill="#e0412f" />
        <path d="M-40-44q40 14 80 0v8q-40 14-80 0Z" fill="#12a5a0" />
        <path d="M-40-30q40 14 80 0v6q-40 14-80 0Z" fill="#ffc53d" />
        {shine && (
          <g data-shine="" fill="#ffffff" opacity="0.4">
            {[-66, -44, -22, 0, 22, 44].map((x) => (
              <path key={x} d={`M${x}-72h7l-6 74h-7Z`} />
            ))}
          </g>
        )}
        <path d="M14-70c24 10 24 36-2 62l34-6v-56Z" fill="#000000" opacity="0.18" />
      </g>
    </g>
  );
};

/** La pita enrollada en la punta del trompo: una vuelta tras otra. */
export const Coils = () => (
  <g data-coils="" fill="none" stroke="#fff7e6" strokeWidth="3.5" strokeLinecap="round">
    {[-14, -19, -24, -29, -34].map((y, i) => (
      <path
        key={y}
        d={`M${-9 - i * 4.4} ${y - 1}q${9 + i * 4.4} 9 ${18 + i * 8.8} 0`}
        style={{ '--i': i } as React.CSSProperties}
      />
    ))}
  </g>
);
