import { useMemo, useState } from 'react';

import type { FieldsConfig, FieldsItem, ResultState } from '@/components';
import { FieldsEditor, GamePage, ResultModals, Stage } from '@/components';
import { Panel } from '@/components/ui';
import { GameCuchara } from '@/games/game-cuchara';
import { useGameEditor } from '@/hooks';

const DEFAULT_ITEMS: FieldsItem[] = [
  {
    text: 'El agua pura hierve a 100 °C a nivel del mar.',
    truth: 'Verdadera',
    hint: 'Piensa en la escala Celsius.',
    explanation: 'A nivel del mar hierve a 100 °C.'
  },
  {
    text: 'La Luna produce su propia luz.',
    truth: 'Falsa',
    hint: '¿De dónde viene la luz que vemos?',
    explanation: 'La Luna refleja la luz del Sol.'
  },
  {
    text: 'Las ballenas son mamíferos.',
    truth: 'Verdadera',
    hint: 'Fíjate en cómo alimentan a sus crías.',
    explanation: 'Amamantan a sus crías.'
  },
  {
    text: 'Un triángulo tiene cuatro lados.',
    truth: 'Falsa',
    hint: 'El prefijo «tri» ayuda.',
    explanation: 'Un triángulo tiene tres lados.'
  },
  {
    text: 'Colombia tiene costas en dos océanos.',
    truth: 'Verdadera',
    hint: 'Mira el mapa.',
    explanation: 'Atlántico y Pacífico.'
  }
];

const toRounds = (items: FieldsItem[]) => [
  {
    id: 'cuchara-ronda-1',
    title: 'La carrera',
    statements: items.map((item, index) => ({
      id: `cuchara-${index + 1}`,
      statement: item.text,
      answer: item.truth === 'Verdadera',
      ...(item.hint && { hint: item.hint }),
      ...(item.explanation && { explanation: item.explanation })
    }))
  }
];

const CONFIG: FieldsConfig = {
  noun: 'frase',
  min: 3,
  max: 8,
  intro: 'Escribe afirmaciones que sean claramente verdaderas o falsas e indica cuál es cada una.',
  fields: [
    { key: 'text', label: 'Afirmación', multiline: true },
    { key: 'truth', label: 'Es', options: ['Verdadera', 'Falsa'] },
    { key: 'hint', label: 'Pista', optional: true },
    { key: 'explanation', label: 'Explicación', optional: true, multiline: true }
  ]
};

export default function GameCucharaPage() {
  const editor = useGameEditor(DEFAULT_ITEMS);
  const ROUNDS = useMemo(() => toRounds(editor.content), [editor.content]);
  const intro = useGameEditor('Decide si cada afirmación es verdadera o falsa y llega a la meta.');
  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/cuchara-y-huevo"
      editor={editor}
      intro={intro}
      editorNoun="frases"
      editorDialog={<FieldsEditor editor={editor} config={CONFIG} />}
      description={
        <>
          <p>Cada afirmación es un tramo de la carrera y cada acierto es un paso hacia la meta.</p>
          <p>Una vez por carrera se puede respirar hondo: el huevo queda firme y aparece la pista.</p>
        </>
      }
      correct={
        <ul>
          <li>Avanza un paso.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>El huevo se tambalea; otro error antes de dos aciertos seguidos lo tumba.</li>
          <li>La afirmación vuelve más adelante.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de afirmaciones:</strong> mínimo 3, máximo 8 por ronda.
          </li>
          <li>
            <strong>Cada afirmación:</strong> una sola idea, corta y sin dobles negaciones.
          </li>
          <li>
            <strong>Equilibrio:</strong> mezcla verdaderas y falsas para que no se pueda adivinar.
          </li>
          <li>
            <strong>Pista y explicación:</strong> opcionales; la pista no debe revelar la respuesta.
          </li>
          <li>
            <strong>Envíanoslo así:</strong>
            <pre>{`Afirmación 1: La Luna produce su propia luz.
Es: Falsa
Pista: ¿De dónde viene la luz que vemos?
Explicación: La Luna refleja la luz del Sol.`}</pre>
          </li>
        </ul>
      }
    >
      <Panel>
        <Panel.Section>
          <Stage center>
            <GameCuchara.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameCuchara rounds={ROUNDS} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Paso firme!"
        wrong="El huevo se tambalea. La afirmación volverá más adelante."
      />
    </GamePage>
  );
}
