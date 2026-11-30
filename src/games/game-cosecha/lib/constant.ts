import type { Choice } from '../types/types';

export const SCORE = {
  /** Al primer intento. */
  first: 10,
  /** En un intento posterior. */
  retry: 5,
  /** Extra por cada acierto seguido (a partir del segundo). */
  streakStep: 2,
  streakCap: 5,
  /** Extra máximo por decidir con el grano en lo alto (solo con ritmo). */
  height: 10,
  /** Surco sin errores. */
  bonus: 20
};

export const START_TINTOS = 1;
export const MAX_TINTOS = 3;
/** Aciertos seguidos que dan un tinto. */
export const STREAK_TINTO = 3;

/** Tiempos (ms): el grano baja tras la decisión y se deja ver el acierto antes del siguiente. */
export const LAND_MS = 520;
export const SHOW_MS = 800;

export const FX_COLORS = ['#d7263d', '#ffbe0b', '#7bc96f', '#fff3d6', '#8c1c2b'];

/** Nivel final según las afirmaciones resueltas al primer intento. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

export const i18n = {
  es: {
    hud: { score: 'Puntos', streak: 'Racha', tintos: 'Tintos', left: 'En la rama' },
    round: (at: number, total: number) => `Surco ${at} de ${total}`,
    ready: {
      title: '¿Cómo quiere cosechar?',
      calm: { name: 'Sin prisa', text: 'El grano espera su decisión.' },
      rhythm: { name: 'Con ritmo', text: 'El grano cae: decida pronto y gane más puntos.' }
    },
    kicker: '¿Está maduro este grano?',
    decide: 'Su decisión',
    answer: {
      basket: { name: 'Al canasto', means: 'Es verdadera', key: 'V' },
      drop: { name: 'Dejar caer', means: 'Es falsa', key: 'F' }
    } as Record<Choice, { name: string; means: string; key: string }>,
    tinto: 'Tomar un tinto',
    tintoHelp: 'El tinto muestra la pista y detiene el grano',
    pace: 'Forma de cosechar',
    calm: 'Sin prisa',
    rhythm: 'Con ritmo',
    pause: 'Pausar',
    resume: 'Continuar',
    hint: 'Pista',
    how: 'Recoja solo las afirmaciones verdaderas.',
    ok: {
      basket: '¡Grano maduro al canasto! Era verdadera.',
      drop: '¡Bien dejado! Era falsa.'
    } as Record<Choice, string>,
    height: (points: number) => `Por pronto: +${points}`,
    earned: '¡Ganó un tinto!',
    wrong: {
      title: { basket: 'Entró un grano verde', drop: 'Se perdió un grano maduro' } as Record<Choice, string>,
      text: {
        basket: 'La afirmación es falsa: no iba al canasto.',
        drop: 'La afirmación es verdadera: iba al canasto.'
      } as Record<Choice, string>,
      next: 'Seguir'
    },
    missed: { title: 'Se le pasó el grano', text: 'Volverá a la rama. No pierde estrellas.', next: 'Seguir' },
    done: {
      title: '¡Surco cosechado!',
      review: 'Lo que tenía el surco',
      truth: { true: 'Verdadera', false: 'Falsa' },
      bonus: (points: number) => `Sin errores: +${points}`,
      next: 'Siguiente surco',
      finish: 'Ver resultados'
    },
    live: {
      grain: (text: string) => `Nuevo grano: ${text}`,
      tinto: 'El grano se detuvo.',
      paused: 'En pausa. Este grano ya no da puntos por pronto.',
      resumed: 'El grano sigue cayendo.',
      pace: (name: string) => `Forma de cosechar: ${name}.`,
      round: (title: string) => `Nuevo surco: ${title}.`,
      restart: 'Empieza una nueva cosecha.'
    },
    summary: {
      kicker: 'Fin de la cosecha',
      ranks: {
        1: '¡Cosecha de exportación!',
        2: '¡Gran cosecha!',
        3: '¡Buena jornada!',
        4: '¡Cosecha completa!'
      },
      text: (total: number) => `Resolvió las ${total} afirmaciones del cafetal.`,
      score: 'Puntos',
      grains: 'Afirmaciones',
      firstTry: 'A la primera',
      streak: 'Mejor racha',
      attempts: 'Intentos',
      tintos: 'Tintos usados',
      review: 'Repasar las afirmaciones',
      again: 'Cosechar de nuevo'
    },
    init: {
      title: 'Cosecha cafetera',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada grano de café trae una afirmación.',
        'Si es verdadera, el grano está maduro: échelo al canasto (tecla V).',
        'Si es falsa, está verde: déjelo caer (tecla F).',
        'Elija cosechar sin prisa o con ritmo. Con ritmo, decidir pronto da puntos extra (si pausa o cambia de forma, ese grano ya no los da).',
        'El tinto muestra una pista y detiene el grano. Gana otro cada 3 aciertos seguidos.'
      ],
      back: 'Volver',
      start: 'Ir al cafetal'
    }
  },
  en: {
    hud: { score: 'Score', streak: 'Streak', tintos: 'Coffees', left: 'On the branch' },
    round: (at: number, total: number) => `Row ${at} of ${total}`,
    ready: {
      title: 'How do you want to harvest?',
      calm: { name: 'No rush', text: 'The bean waits for your decision.' },
      rhythm: { name: 'With rhythm', text: 'The bean falls: decide early to score more.' }
    },
    kicker: 'Is this bean ripe?',
    decide: 'Your decision',
    answer: {
      basket: { name: 'Into the basket', means: 'It is true', key: 'V' },
      drop: { name: 'Let it fall', means: 'It is false', key: 'F' }
    } as Record<Choice, { name: string; means: string; key: string }>,
    tinto: 'Have a coffee',
    tintoHelp: 'The coffee shows the hint and stops the bean',
    pace: 'Harvest style',
    calm: 'No rush',
    rhythm: 'With rhythm',
    pause: 'Pause',
    resume: 'Resume',
    hint: 'Hint',
    how: 'Pick only the true statements.',
    ok: { basket: 'Ripe bean in the basket! It was true.', drop: 'Well left! It was false.' } as Record<Choice, string>,
    height: (points: number) => `Early: +${points}`,
    earned: 'You earned a coffee!',
    wrong: {
      title: { basket: 'A green bean got in', drop: 'A ripe bean was lost' } as Record<Choice, string>,
      text: {
        basket: 'The statement is false: it did not belong in the basket.',
        drop: 'The statement is true: it belonged in the basket.'
      } as Record<Choice, string>,
      next: 'Continue'
    },
    missed: { title: 'The bean got past you', text: 'It goes back to the branch. No stars lost.', next: 'Continue' },
    done: {
      title: 'Row harvested!',
      review: 'What the row had',
      truth: { true: 'True', false: 'False' },
      bonus: (points: number) => `No mistakes: +${points}`,
      next: 'Next row',
      finish: 'See results'
    },
    live: {
      grain: (text: string) => `New bean: ${text}`,
      tinto: 'The bean stopped.',
      paused: 'Paused. This bean no longer gives early points.',
      resumed: 'The bean keeps falling.',
      pace: (name: string) => `Harvest style: ${name}.`,
      round: (title: string) => `New row: ${title}.`,
      restart: 'A new harvest begins.'
    },
    summary: {
      kicker: 'Harvest over',
      ranks: { 1: 'Export-grade harvest!', 2: 'Great harvest!', 3: 'Good day!', 4: 'Harvest complete!' },
      text: (total: number) => `You solved all ${total} statements.`,
      score: 'Score',
      grains: 'Statements',
      firstTry: 'First try',
      streak: 'Best streak',
      attempts: 'Attempts',
      tintos: 'Coffees used',
      review: 'Review the statements',
      again: 'Harvest again'
    },
    init: {
      title: 'Coffee harvest',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Each coffee bean carries a statement.',
        'If it is true, the bean is ripe: put it in the basket (V key).',
        'If it is false, it is green: let it fall (F key).',
        'Harvest with no rush or with rhythm. With rhythm, deciding early gives extra points (not for a bean you paused or switched).',
        'A coffee shows a hint and stops the bean. Earn another every 3 correct answers in a row.'
      ],
      back: 'Back',
      start: 'Go to the farm'
    }
  }
};
