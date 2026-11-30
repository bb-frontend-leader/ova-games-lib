import { useMemo, useState } from 'react';

import type { FieldsConfig, FieldsItem, ResultState } from '@/components';
import { FieldsEditor, GamePage, ResultModals, Stage } from '@/components';
import { Panel } from '@/components/ui';
import { GameRosco } from '@/games/game-rosco';
import { useGameEditor } from '@/hooks';
import { normalize } from '@/utils';

const DEFAULT_ITEMS: FieldsItem[] = [
  {
    letter: 'A',
    definition: 'Líquido esencial para la vida.',
    answer: 'Agua'
  },
  {
    letter: 'B',
    definition: 'Capital de Colombia.',
    answer: 'Bogotá'
  },
  {
    letter: 'C',
    definition: 'Ave grande de los Andes.',
    answer: 'Cóndor'
  },
  {
    letter: 'D',
    definition: 'Animal marino muy inteligente que salta sobre las olas.',
    answer: 'Delfín'
  },
  {
    letter: 'E',
    definition: 'Animal terrestre grande, con trompa.',
    answer: 'Elefante'
  },
  {
    letter: 'F',
    definition: 'Parte de la planta de la que nace el fruto.',
    answer: 'Flor'
  },
  {
    letter: 'G',
    definition: 'Fuerza que nos atrae hacia la Tierra.',
    answer: 'Gravedad'
  },
  {
    letter: 'L',
    definition: 'Satélite natural de la Tierra.',
    answer: 'Luna'
  }
];

/** Sin tildes y en minúsculas, conservando la ñ como letra propia. */
const plain = (text: string) => text.toLowerCase().split('ñ').map(normalize).join('ñ');

const toWords = (items: FieldsItem[]) =>
  items.map((item, index) => ({
    id: `rosco-${index + 1}`,
    letter: item.letter.toUpperCase(),
    definition: item.definition,
    answer: item.answer
  }));

const CONFIG: FieldsConfig = {
  noun: 'palabra',
  min: 5,
  max: 26,
  intro: 'Cada palabra lleva su letra y una definición que no la mencione. Escríbelas en el orden de la rueda.',
  fields: [
    { key: 'letter', label: 'Letra', maxLength: 1 },
    { key: 'definition', label: 'Definición', multiline: true },
    { key: 'answer', label: 'Palabra correcta', hint: 'Debe empezar por la letra o contenerla.', maxLength: 28 }
  ],
  validate: (items) => {
    const letters = items.map((item) => item.letter.toUpperCase());
    if (new Set(letters).size !== letters.length) return 'Hay letras repetidas: cada palabra usa una letra distinta.';
    const bad = items.find((item) => !plain(item.answer).includes(plain(item.letter)));
    return bad ? `«${bad.answer}» no contiene la letra ${bad.letter.toUpperCase()}.` : null;
  }
};

export default function GameRoscoPage() {
  const editor = useGameEditor(DEFAULT_ITEMS);
  const WORDS = useMemo(() => toWords(editor.content), [editor.content]);
  const intro = useGameEditor('Escribe la palabra de cada letra y completa el rosco.');
  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/rosco"
      editor={editor}
      intro={intro}
      editorNoun="palabras"
      editorDialog={<FieldsEditor editor={editor} config={CONFIG} />}
      description={
        <>
          <p>
            Una rueda de letras: en cada turno se lee una definición y se escribe la palabra. «Pasar» la deja para la
            siguiente vuelta.
          </p>
          <p>
            Se pueden pedir pistas, y un error de una sola letra en una palabra larga avisa «casi» antes de contar como
            fallo.
          </p>
        </>
      }
      correct={
        <ul>
          <li>La letra queda completa.</li>
          <li>Cada tres aciertos seguidos gana una pista.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>
            La letra queda en rojo y vuelve con una pista más; al tercer nivel se muestra la palabra para copiarla.
          </li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de palabras:</strong> mínimo 5, máximo 26: una por letra.
          </li>
          <li>
            <strong>Definiciones:</strong> cortas, con una sola respuesta posible y sin incluir la palabra.
          </li>
          <li>
            <strong>Respuestas:</strong> una palabra o expresión corta; las tildes y mayúsculas no cuentan. Si valen
            sinónimos, indícalos.
          </li>
          <li>
            <strong>Envíanoslo así:</strong>
            <pre>{`A: Líquido esencial para la vida. → Agua
B: Capital de Colombia. → Bogotá`}</pre>
          </li>
        </ul>
      }
    >
      <Panel>
        <Panel.Section>
          <Stage center>
            <GameRosco.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameRosco words={WORDS} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Palabra correcta!"
        wrong="Esa no es la palabra. La letra volverá con una pista."
      />
    </GamePage>
  );
}
