import { useMemo, useState } from 'react';

import type { FieldsConfig, FieldsItem, ResultState } from '@/components';
import { FieldsEditor, GamePage, ResultModals, Stage } from '@/components';
import { Panel } from '@/components/ui';
import { GameZancos } from '@/games/game-zancos';
import { useGameEditor } from '@/hooks';

const DEFAULT_ITEMS: FieldsItem[] = [
  {
    left: 'Colombia',
    right: 'Bogotá',
    explanation: 'Bogotá es la capital de Colombia.'
  },
  {
    left: 'Perú',
    right: 'Lima',
    explanation: 'Lima es la capital del Perú.'
  },
  {
    left: 'Ecuador',
    right: 'Quito',
    explanation: 'Quito es la capital del Ecuador.'
  },
  {
    left: 'Argentina',
    right: 'Buenos Aires',
    explanation: 'Buenos Aires es la capital argentina.'
  }
];

const unique = (texts: string[]) => new Set(texts.map((text) => text.toLowerCase())).size === texts.length;

const toRounds = (items: FieldsItem[]) => [
  {
    id: 'zancos-ronda-1',
    title: 'La cuadra',
    prompt: 'Une cada concepto con su pareja.',
    pairs: items.map((item, index) => ({
      id: `zancos-${index + 1}`,
      left: item.left,
      right: item.right,
      ...(item.explanation && { explanation: item.explanation })
    }))
  }
];

const CONFIG: FieldsConfig = {
  noun: 'pareja',
  min: 3,
  max: 6,
  intro: 'Cada pareja es un concepto y lo que le corresponde. No repitas textos entre parejas.',
  fields: [
    { key: 'left', label: 'Concepto (pie izquierdo)', maxLength: 60 },
    { key: 'right', label: 'Su pareja (pie derecho)', maxLength: 60 },
    { key: 'explanation', label: 'Explicación', optional: true, multiline: true }
  ],
  validate: (items) =>
    unique(items.map((item) => item.left)) && unique(items.map((item) => item.right))
      ? null
      : 'Hay textos repetidos en una columna: cada uno debe ser distinto.'
};

export default function GameZancosPage() {
  const editor = useGameEditor(DEFAULT_ITEMS);
  const ROUNDS = useMemo(() => toRounds(editor.content), [editor.content]);
  const intro = useGameEditor('Une cada pareja para avanzar sin perder el equilibrio.');
  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/carrera-de-zancos"
      editor={editor}
      intro={intro}
      editorNoun="parejas"
      editorDialog={<FieldsEditor editor={editor} config={CONFIG} />}
      description={
        <>
          <p>
            Cada tarjeta del pie izquierdo tiene su pareja en el pie derecho; unirlas es dar un paso. Se empieza por
            cualquiera.
          </p>
          <p>Dos aciertos seguidos recuperan equilibrio y una vez por cuadra se puede pedir una mano.</p>
        </>
      }
      correct={
        <ul>
          <li>Da un paso.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>Pierde equilibrio; si llega a cero se cae y pierde el premio de la cuadra, pero conserva los pasos.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de parejas:</strong> mínimo 3, máximo 6 por cuadra.
          </li>
          <li>
            <strong>Cada tarjeta:</strong> textos cortos; no repitas el mismo texto en dos parejas.
          </li>
          <li>
            <strong>Consigna:</strong> indícanos qué se relaciona (por ejemplo, país y capital).
          </li>
          <li>
            <strong>Envíanoslo así:</strong>
            <pre>{`Consigna: Une cada país con su capital.
Pareja 1: Colombia = Bogotá
Pareja 2: Perú = Lima`}</pre>
          </li>
        </ul>
      }
    >
      <Panel>
        <Panel.Section>
          <Stage center>
            <GameZancos.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameZancos rounds={ROUNDS} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Un paso más!"
        wrong="Esa pareja no corresponde. ¡Cuidado con el equilibrio!"
      />
    </GamePage>
  );
}
