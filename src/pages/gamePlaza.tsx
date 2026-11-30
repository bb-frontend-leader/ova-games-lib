import { useMemo, useState } from 'react';

import type { FieldsConfig, FieldsItem, ResultState } from '@/components';
import { FieldsEditor, GamePage, ResultModals, Stage } from '@/components';
import { Panel } from '@/components/ui';
import type { ProduceName } from '@/games/game-plaza';
import { GamePlaza } from '@/games/game-plaza';
import { useGameEditor } from '@/hooks';

const DEFAULT_ITEMS: FieldsItem[] = [
  {
    label: 'Banano',
    stall: 'Frutas',
    hint: ''
  },
  {
    label: 'Mango',
    stall: 'Frutas',
    hint: ''
  },
  {
    label: 'Zanahoria',
    stall: 'Verduras',
    hint: ''
  },
  {
    label: 'Cebolla',
    stall: 'Verduras',
    hint: ''
  },
  {
    label: 'Leche',
    stall: 'Lácteos',
    hint: ''
  },
  {
    label: 'Queso',
    stall: 'Lácteos',
    hint: ''
  }
];

/** Ilustraciones del juego para los productos del ejemplo; los demás salen con un canasto. */
const ART: Record<string, ProduceName> = {
  banano: 'banana',
  mango: 'mango',
  zanahoria: 'carrot',
  cebolla: 'onion',
  leche: 'milk',
  queso: 'cheese'
};

const toRounds = (items: FieldsItem[]) => {
  const stalls = [...new Set(items.map((item) => item.stall))];

  return [
    {
      id: 'plaza-ronda-1',
      title: 'El mercado',
      prompt: 'Lleva cada elemento al puesto que le corresponde.',
      stalls: stalls.map((name, index) => ({ id: `puesto-${index + 1}`, name })),
      items: items.map((item, index) => ({
        id: `plaza-${index + 1}`,
        label: item.label,
        stall: `puesto-${stalls.indexOf(item.stall) + 1}`,
        art: ART[item.label.toLowerCase()],
        ...(item.hint && { hint: item.hint })
      }))
    }
  ];
};

const CONFIG: FieldsConfig = {
  noun: 'ficha',
  min: 4,
  max: 12,
  intro: 'Cada ficha es un elemento y el puesto (categoría) al que pertenece. Usa de 2 a 4 puestos.',
  fields: [
    { key: 'label', label: 'Elemento', maxLength: 28 },
    {
      key: 'stall',
      label: 'Puesto (categoría)',
      hint: 'Escríbelo igual en todas las fichas del mismo puesto.',
      maxLength: 20
    },
    { key: 'hint', label: 'Pista', optional: true }
  ],
  validate: (items) => {
    const count = new Set(items.map((item) => item.stall)).size;
    return count < 2 || count > 4 ? `Se necesitan de 2 a 4 puestos distintos; tienes ${count}.` : null;
  }
};

export default function GamePlazaPage() {
  const editor = useGameEditor(DEFAULT_ITEMS);
  const ROUNDS = useMemo(() => toRounds(editor.content), [editor.content]);
  const intro = useGameEditor('Lleva cada producto a su puesto y surte la plaza.');
  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/plaza-de-mercado"
      editor={editor}
      intro={intro}
      editorNoun="fichas"
      editorDialog={<FieldsEditor editor={editor} config={CONFIG} />}
      description={
        <>
          <p>
            Juego de clasificar: cada puesto es una categoría y el producto en la mano se lleva a su puesto tocándolo o
            arrastrándolo.
          </p>
          <p>La «ñapa» descarta un puesto equivocado; se gana otra cada tres aciertos seguidos.</p>
        </>
      }
      correct={
        <ul>
          <li>El producto queda en el puesto.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>El producto vuelve al canasto y ese puesto queda descartado para él.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de elementos:</strong> mínimo 4, máximo 12 por mercado.
          </li>
          <li>
            <strong>Puestos:</strong> de 2 a 4 categorías, con nombres cortos y sin que se crucen entre sí.
          </li>
          <li>
            <strong>Imágenes:</strong> opcionales: envíanos una por elemento si quieres reemplazar el canasto.
          </li>
          <li>
            <strong>Envíanoslo así:</strong>
            <pre>{`Puestos: Frutas, Verduras
Banano = Frutas
Zanahoria = Verduras
Pista (opcional): ...`}</pre>
          </li>
        </ul>
      }
    >
      <Panel>
        <Panel.Section>
          <Stage center>
            <GamePlaza.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GamePlaza rounds={ROUNDS} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Al puesto correcto!"
        wrong="Ese no es su puesto. El producto vuelve al canasto."
      />
    </GamePage>
  );
}
