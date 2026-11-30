/** Dibujos del tira y afloja. Todos son decorativos: viven dentro de un SVG con `aria-hidden`. */
import { type Kit, LEAN, lean } from './lib/kit';

const SKIN = ['#d69a6c', '#a86b45', '#edb98a', '#8d5524'];

/**
 * Quien jala la cuerda, mirando a la derecha y con los pies en (0, 0). Inclinado `LEAN` grados las manos quedan a la
 * altura de la cuerda (50 por encima de los pies). El grupo `data-lean` es el que se inclina.
 */
export const Puller: React.FC<{ kit: Kit; tone?: number }> = ({ kit, tone = 0 }) => {
  const skin = SKIN[tone % SKIN.length];

  return (
    <g data-lean="" transform={lean(LEAN).transform}>
      <g stroke="#14213d" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-4-34-16-2M2-34l14 14 2 18" fill="none" strokeWidth="11" />
        <path d="M-4-34-16-2M2-34l14 14 2 18" fill="none" stroke="#2f4b7c" strokeWidth="7" />
        <path d="M-20-1h10M14-1h10" fill="none" strokeWidth="6" />
        <rect x="-12" y="-65" width="20" height="34" rx="9" fill={kit.shirt} strokeWidth="2" />
        <circle cx="-2" cy="-76" r="11" fill={skin} strokeWidth="2" />
        <path d="M-13-78q1-14 14-12 8 2 9 8l6 2-8 2q-10-4-21 0Z" fill={kit.cap} strokeWidth="2" />
        <path d="M4-76h.1" fill="none" strokeWidth="3.500" />
        <path d="M3-70l5-1" fill="none" strokeWidth="2" />
        <path d="M-4-56 8-48l12 1" fill="none" strokeWidth="10" />
        <path d="M-4-56 8-48l12 1" fill="none" stroke={skin} strokeWidth="6" />
        <path d="M-4-56 5-50" fill="none" stroke={kit.shirt} strokeWidth="7" />
        <circle cx="20" cy="-47" r="4.500" fill={skin} strokeWidth="2" />
      </g>
    </g>
  );
};

/** La cuerda con el pañuelo en el centro (x = 280, y = 155). */
export const Rope: React.FC = () => (
  <g fill="none" strokeLinecap="round">
    <path d="M56 178Q62 155 90 155H470q24 0 34 23" stroke="#5a3a17" strokeWidth="8" />
    <path d="M56 178Q62 155 90 155H470q24 0 34 23" stroke="#d9a75c" strokeWidth="5" />
    <path d="M90 155H470" stroke="#8a5f2b" strokeWidth="5" strokeDasharray="2 9" />
    <path d="m280 157-13 27 13-6 13 6Z" fill="#e5233d" stroke="#14213d" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="280" cy="155" r="6" fill="#ffffff" stroke="#14213d" strokeWidth="2" />
  </g>
);
