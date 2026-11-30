import type { PlazaItem, ProduceName } from './types/types';

const INK = '#2b1810';
const LEAF = '#2f8f46';

/** Costal de granos con lo que lleva a la vista. */
const sack = (grain: string, band: string) => (
  <>
    <path d="M14 16h20l-3 5c9 4 12 13 10 19-1 4-6 5-17 5S8 44 7 40c-2-6 1-15 10-19Z" fill="#d9b779" />
    <path d="M14 16q4-7 10-2 7-6 10 2Z" fill={grain} />
    <path d="M17 21h14" strokeWidth="3" />
    <rect x="15" y="29" width="18" height="9" rx="2" fill={band} />
    <path d="M19 33.500h.1M24 33.500h.1M29 33.500h.1" stroke={grain} strokeWidth="4" />
  </>
);

const ART: Record<ProduceName, React.ReactNode> = {
  avocado: (
    <>
      <path d="M24 4c7 0 8 9 12 17s5 23-12 23S8 29 12 21 17 4 24 4Z" fill="#3f6b28" />
      <path d="M24 9c5 0 5 8 8 14s4 17-8 17-11-11-8-17 3-14 8-14Z" fill="#d6e58a" />
      <circle cx="24" cy="30" r="7" fill="#8a4f24" />
    </>
  ),
  banana: (
    <>
      <path d="M9 12c1 20 15 33 33 27 3-1 3-5 0-5-15-1-24-9-26-23-1-4-7-3-7 1Z" fill="#ffd23f" />
      <path d="M12 13c3 16 13 25 28 24" fill="none" stroke="#c79a00" />
      <path d="M9 12l3-7 5 1-1 5" fill="#6b4a1f" />
    </>
  ),
  basket: (
    <>
      <path d="M14 20q2-16 10-16t10 16" fill="none" strokeWidth="3.500" />
      <path d="M5 20h38l-5 22q-1 3-4 3H14q-3 0-4-3Z" fill="#c98d4a" />
      <path d="M8 28h32M10 36h28M17 20v25M24 20v25M31 20v25" fill="none" stroke="#8a5a2b" />
    </>
  ),
  beans: sack('#8b1e3f', '#fff3d6'),
  carrot: (
    <>
      <path d="M13 18q12-9 20 4L12 45q-4 1-3-3Z" fill="#f77f00" />
      <path d="M16 27l6 3M13 35l5 2M23 19l6 5" fill="none" stroke="#b85c00" />
      <path d="M27 16q-2-12 5-13-1 8 0 11 6-9 12-7-5 4-7 9 7-3 9 3-9 1-14 4Z" fill={LEAF} />
    </>
  ),
  cheese: (
    <>
      <path d="M5 22 33 10q10 5 10 14v14L5 40Z" fill="#ffd23f" />
      <path d="M5 22h28q6 0 10 2" fill="none" />
      <circle cx="14" cy="31" r="4" fill="#d9a400" />
      <circle cx="29" cy="33" r="3" fill="#d9a400" />
      <circle cx="30" cy="16" r="2.500" fill="#d9a400" />
    </>
  ),
  corn: (
    <>
      <path d="M24 4c9 3 11 18 8 30H16C13 22 15 7 24 4Z" fill="#ffd23f" />
      <path d="M18 13h12M16 20h16M16 27h16M24 6v28M20 9v24M28 9v24" fill="none" stroke="#c79a00" />
      <path d="M16 22c-9 6-9 18 8 23C10 34 20 30 16 22ZM32 22c9 6 9 18-8 23 14-11 4-15 8-23Z" fill={LEAF} />
    </>
  ),
  mango: (
    <>
      <path d="M26 9c13 1 19 13 14 23S23 46 14 40 5 21 11 15s9-7 15-6Z" fill="#ff9f1c" />
      <path d="M33 15c8 6 8 17 0 23 3-8 3-15 0-23Z" fill="#e63946" stroke="none" />
      <path d="M25 9q-2-7 3-7M28 7q8-6 13 0-7 6-13 0Z" fill={LEAF} />
    </>
  ),
  milk: (
    <>
      <path d="M13 15l5-10h12l5 10v28q0 2-2 2H15q-2 0-2-2Z" fill="#f4f8ff" />
      <path d="M13 15h22M18 5l4 10M30 5l-4 10" fill="none" />
      <rect x="13" y="24" width="22" height="13" fill="#1d6fd1" />
      <path d="M24 27q5 6 0 7.500-5-1.500 0-7.500Z" fill="#ffffff" stroke="none" />
    </>
  ),
  onion: (
    <>
      <path d="M24 7c2 8 17 11 17 24 0 9-8 13-17 13S7 40 7 31C7 18 22 15 24 7Z" fill="#b5649f" />
      <path d="M24 12c-8 9-10 22-2 31M24 12c8 9 10 22 2 31" fill="none" stroke="#7a3569" />
      <path d="M24 8l-5-5M24 8l5-5" fill="none" stroke={LEAF} strokeWidth="3" />
    </>
  ),
  orange: (
    <>
      <circle cx="24" cy="27" r="17" fill="#ff8c1a" />
      <path d="M15 24h.1M20 34h.1M31 36h.1M33 23h.1M26 28h.1" stroke="#c75f00" strokeWidth="3" />
      <path d="M24 10q4-10 13-7-3 9-13 7Z" fill={LEAF} />
    </>
  ),
  potato: (
    <>
      <path d="M17 9c11-5 24 4 25 17s-9 20-20 19S4 34 6 24 9 13 17 9Z" fill="#cf9b5c" />
      <path d="M16 19h.1M31 17h.1M27 29h.1M15 33h.1M33 34h.1" stroke="#7a5428" strokeWidth="3.500" />
    </>
  ),
  rice: sack('#ffffff', '#1d6fd1'),
  tomato: (
    <>
      <path d="M24 13c11-4 20 4 19 15s-9 17-19 17S6 39 5 28s8-19 19-15Z" fill="#e63946" />
      <path d="M12 24q2-5 7-6" fill="none" stroke="#ff9aa2" strokeWidth="3" />
      <path d="M24 15l-9-4 8-1-1-7 5 6 7-4-3 6 8 3-10 1Z" fill={LEAF} />
    </>
  )
};

interface Props {
  item: Pick<PlazaItem, 'art' | 'image' | 'label'>;
  className?: string;
}

/** Dibujo del producto (o su imagen). Es decorativo: el nombre siempre va en texto. */
export const Produce: React.FC<Props> = ({ item, className }) =>
  item.image ? (
    <img className={className} src={item.image} alt="" draggable={false} />
  ) : (
    <svg
      className={className}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
      stroke={INK}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ART[item.art ?? 'basket']}
      {!item.art && (
        <>
          <circle cx="24" cy="32" r="11" fill="#fff6e6" />
          <text x="24" y="37.500" textAnchor="middle" fontSize="16" fontWeight="900" fill={INK} stroke="none">
            {item.label.charAt(0).toUpperCase()}
          </text>
        </>
      )}
    </svg>
  );
