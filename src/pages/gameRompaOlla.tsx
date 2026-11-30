import { useMemo, useState } from 'react';

import type { FieldsConfig, FieldsItem, ResultState } from '@/components';
import { FieldsEditor, GamePage, ResultModals, Stage } from '@/components';
import { Panel } from '@/components/ui';
import { GameRompaOlla } from '@/games/game-rompa-olla';
import { useGameEditor } from '@/hooks';

const DEFAULT_ITEMS: FieldsItem[] = [
  {
    question: '¿Cuáles de estos son mamíferos?',
    correct: 'Ballena | Murciélago',
    wrong: 'Tiburón | Gallina',
    explanation: 'La ballena y el murciélago amamantan a sus crías.'
  },
  {
    question: '¿Cuáles de estos números son pares?',
    correct: '4 | 10 | 22',
    wrong: '7 | 15',
    explanation: 'Los pares se dividen exactamente entre 2.'
  },
  {
    question: '¿Cuáles son fuentes de energía renovable?',
    correct: 'El sol | El viento',
    wrong: 'El carbón | El petróleo',
    explanation: 'El sol y el viento no se agotan.'
  }
];

const split = (text: string) =>
  text
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);

const toRounds = (items: FieldsItem[]) => [
  {
    id: 'olla-ronda-1',
    title: 'La fiesta',
    questions: items.map((item, index) => ({
      id: `olla-${index + 1}`,
      question: item.question,
      answers: [
        ...split(item.correct).map((label) => ({ label, state: 'success' as const })),
        ...split(item.wrong).map((label) => ({ label, state: 'wrong' as const }))
      ],
      ...(item.explanation && { explanation: item.explanation })
    }))
  }
];

const CONFIG: FieldsConfig = {
  noun: 'pregunta',
  min: 2,
  max: 6,
  intro: 'Escribe las respuestas correctas y las incorrectas separadas con «|». Entre ambas deben sumar de 3 a 6.',
  fields: [
    { key: 'question', label: 'Enunciado', multiline: true },
    { key: 'correct', label: 'Respuestas correctas', hint: 'Ejemplo: Ballena | Murciélago' },
    { key: 'wrong', label: 'Respuestas incorrectas', hint: 'Ejemplo: Tiburón | Gallina' },
    { key: 'explanation', label: 'Explicación', optional: true, multiline: true }
  ],
  validate: (items) => {
    for (const [index, item] of items.entries()) {
      const correct = split(item.correct);
      const wrong = split(item.wrong);
      const all = [...correct, ...wrong].map((text) => text.toLowerCase());
      if (!correct.length || !wrong.length)
        return `La pregunta ${index + 1} necesita al menos una correcta y una incorrecta.`;
      if (all.length < 3 || all.length > 6)
        return `La pregunta ${index + 1} debe tener de 3 a 6 respuestas; tiene ${all.length}.`;
      if (new Set(all).size !== all.length) return `En la pregunta ${index + 1} hay respuestas repetidas.`;
    }
    return null;
  }
};

export default function GameRompaOllaPage() {
  const editor = useGameEditor(DEFAULT_ITEMS);
  const ROUNDS = useMemo(() => toRounds(editor.content), [editor.content]);
  const intro = useGameEditor('Marca todas las ollas correctas y dale con el palo.');
  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/rompe-la-olla"
      editor={editor}
      intro={intro}
      editorNoun="preguntas"
      editorDialog={<FieldsEditor editor={editor} config={CONFIG} />}
      description={
        <>
          <p>
            Preguntas de selección múltiple: cada olla guarda una respuesta. El estudiante marca las que cree correctas
            y las rompe todas de una vez.
          </p>
          <p>Una vez por ronda puede mirar por la venda para saber cuántas ollas tienen dulces.</p>
        </>
      }
      correct={
        <ul>
          <li>Rompe todas las ollas con dulces y ninguna otra.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>Falta o sobra alguna olla.</li>
          <li>La pregunta vuelve más adelante.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 2, máximo 6 por ronda.
          </li>
          <li>
            <strong>Respuestas:</strong> de 3 a 6 por pregunta, con una o varias correctas y al menos una incorrecta.
          </li>
          <li>
            <strong>Cada pregunta:</strong> deja claro que puede haber más de una respuesta correcta.
          </li>
          <li>
            <strong>Envíanoslo así:</strong>
            <pre>{`Pregunta 1: ¿Cuáles de estos son mamíferos?
Ballena (correcta)
Murciélago (correcta)
Tiburón
Gallina
Explicación: La ballena y el murciélago amamantan a sus crías.`}</pre>
          </li>
        </ul>
      }
    >
      <Panel>
        <Panel.Section>
          <Stage center>
            <GameRompaOlla.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameRompaOlla rounds={ROUNDS} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Todas las ollas con dulces!"
        wrong="Faltó o sobró una olla. La pregunta volverá más adelante."
      />
    </GamePage>
  );
}
