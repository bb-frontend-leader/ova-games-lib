/** Dibujos de los premios, centrados en (0, 0) y de unas 36 unidades. Son decorativos. */
import type { PrizeIcon } from './types/types';

const ART: Record<PrizeIcon, React.ReactNode> = {
  sombrero: (
    <>
      <ellipse cx="0" cy="7" rx="20" ry="7" fill="#f2e3bd" />
      <path d="M-10 7q-1-19 10-19t10 19q-10 4-20 0Z" fill="#fff4d6" />
      <path d="M-10 3q10 4 20 0v4q-10 4-20 0Z" fill="#c1121f" />
    </>
  ),
  frutas: (
    <>
      <circle cx="-8" cy="-3" r="8" fill="#f77f00" />
      <circle cx="7" cy="-4" r="8" fill="#2a9d4a" />
      <circle cx="0" cy="-10" r="7" fill="#ffd60a" />
      <path d="M-17 0h34l-6 16h-22Z" fill="#b5762f" />
      <path d="M-14 6h28M-12 11h24" fill="none" strokeWidth="1.200" />
    </>
  ),
  lechona: (
    <>
      <ellipse cx="0" cy="9" rx="21" ry="7" fill="#a0522d" />
      <path d="M-16 7q0-18 16-18t16 18q-16 6-32 0Z" fill="#e9a23b" />
      <path d="M-9-3q5-4 10-2M2 2q5-2 9 1" fill="none" stroke="#a65f12" strokeWidth="2" />
      <path d="M0-11v-9l11 4-11 4" fill="#c1121f" />
    </>
  ),
  tiple: (
    <>
      <path d="M0-2q-12 0-9 8-8 12 9 12T9 6q3-8-9-8Z" fill="#d9822b" />
      <circle cx="0" cy="7" r="3.500" fill="#4a2208" />
      <path d="M-2.500-2v-14h5v14" fill="#7a4a1c" />
      <path d="M-5-21h10v6H-5Z" fill="#4a2208" />
    </>
  ),
  panuelo: (
    <>
      <path d="M-18-8H18L0 17Z" fill="#c1121f" />
      <path d="M-18-8q18 9 36 0" fill="none" />
      <path d="M-5 1h.1M5 1h.1M0 8h.1" fill="none" stroke="#ffffff" strokeWidth="3.500" />
    </>
  ),
  billete: (
    <>
      <rect x="-19" y="-11" width="38" height="22" rx="3" fill="#8fd19e" />
      <circle cx="0" cy="0" r="6.500" fill="#2a7d46" />
      <path d="M-14-6h.1M14 6h.1" fill="none" strokeWidth="3.500" />
    </>
  ),
  queso: (
    <>
      <path d="M-18 12V-1l36-11v24Z" fill="#ffd166" />
      <path d="M-18-1h36" fill="none" strokeWidth="1.500" />
      <circle cx="-7" cy="6" r="3" fill="#e0a526" />
      <circle cx="9" cy="-5" r="2.500" fill="#e0a526" />
      <circle cx="8" cy="6" r="2" fill="#e0a526" />
    </>
  ),
  mochila: (
    <>
      <path d="M-11-6q0-14 11-14t11 14" fill="none" strokeWidth="3" />
      <path d="M-14-6h28l-3 20q-11 6-22 0Z" fill="#f4ecd8" />
      <path d="M-13 1h26M-12 8h24" fill="none" stroke="#7a3b10" strokeWidth="3" />
    </>
  )
};

export const PrizeArt: React.FC<{ icon: PrizeIcon }> = ({ icon }) => (
  <g stroke="#3b1d0a" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
    {ART[icon] ?? ART.mochila}
  </g>
);

/** El premio como imagen suelta, para las tarjetas. */
export const PrizeBadge: React.FC<{ icon: PrizeIcon; className?: string }> = ({ icon, className }) => (
  <svg className={className} viewBox="-24 -24 48 48" aria-hidden="true" focusable="false">
    <PrizeArt icon={icon} />
  </svg>
);
