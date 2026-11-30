import { useMemo, useState } from 'react';

import type { FieldsConfig, FieldsItem, ResultState } from '@/components';
import { FieldsEditor, GamePage, ResultModals, Stage } from '@/components';
import { Panel } from '@/components/ui';
import { GameCosecha } from '@/games/game-cosecha';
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
    id: 'cosecha-ronda-1',
    title: 'El surco',
    prompt: 'Decide si cada afirmación es verdadera o falsa.',
    statements: items.map((item, index) => ({
      id: `cosecha-${index + 1}`,
      text: item.text,
      truth: item.truth === 'Verdadera',
      ...(item.hint && { hint: item.hint }),
      ...(item.explanation && { explanation: item.explanation })
    }))
  }
];

const CONFIG: FieldsConfig = {
  noun: 'frase',
  min: 3,
  max: 10,
  intro: 'Escribe afirmaciones que sean claramente verdaderas o falsas e indica cuál es cada una.',
  fields: [
    { key: 'text', label: 'Afirmación', multiline: true },
    { key: 'truth', label: 'Es', options: ['Verdadera', 'Falsa'] },
    { key: 'hint', label: 'Pista', optional: true },
    { key: 'explanation', label: 'Explicación', optional: true, multiline: true }
  ]
};

export default function GameCosechaPage() {
  const editor = useGameEditor(DEFAULT_ITEMS);
  const ROUNDS = useMemo(() => toRounds(editor.content), [editor.content]);
  const intro = useGameEditor('Si la afirmación es verdadera, al canasto; si es falsa, déjala caer.');
  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/cosecha-cafetera"
      editor={editor}
      intro={intro}
      editorNoun="frases"
      editorDialog={<FieldsEditor editor={editor} config={CONFIG} />}
      description={
        <>
          <p>
            Cada grano trae una afirmación: si es verdadera va al canasto (tecla V) y si es falsa se deja caer (tecla
            F).
          </p>
          <p>Se puede jugar «sin prisa» o «con ritmo»; el tinto muestra la pista y detiene el grano.</p>
        </>
      }
      correct={
        <ul>
          <li>El grano queda resuelto.</li>
          <li>Con ritmo, decidir pronto da más puntos.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>El grano vuelve al final del surco.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de afirmaciones:</strong> mínimo 3, máximo 10 por ronda.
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
            <GameCosecha.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameCosecha rounds={ROUNDS} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Buena cosecha!"
        wrong="Esa decisión no era. El grano volverá al final del surco."
      />
    </GamePage>
  );
}
