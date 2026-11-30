import { useMemo, useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameTuberias } from '@/games/game-tuberias';
import { useGameEditor } from '@/hooks';

const DEFAULT_QUESTIONS: EditableQuestion[] = [
  {
    question: '¿Qué necesitan las plantas para hacer la fotosíntesis?',
    answers: [
      {
        label: 'Luz del sol',
        state: 'success'
      },
      {
        label: 'Oscuridad',
        state: 'wrong'
      },
      {
        label: 'Arena',
        state: 'wrong'
      }
    ],
    explanation: 'Con la luz del sol las plantas fabrican su alimento.'
  },
  {
    question: '¿Cuál de estos animales pone huevos?',
    answers: [
      {
        label: 'El perro',
        state: 'wrong'
      },
      {
        label: 'La gallina',
        state: 'success'
      },
      {
        label: 'La vaca',
        state: 'wrong'
      }
    ],
    explanation: 'Las aves nacen de huevos.'
  },
  {
    question: '¿Cuál es el ave nacional de Colombia?',
    answers: [
      {
        label: 'El loro',
        state: 'wrong'
      },
      {
        label: 'La paloma',
        state: 'wrong'
      },
      {
        label: 'El cóndor de los Andes',
        state: 'success'
      }
    ],
    explanation: 'El cóndor de los Andes aparece en el escudo.'
  },
  {
    question: '¿Por dónde respiran los peces?',
    answers: [
      {
        label: 'Por las branquias',
        state: 'success'
      },
      {
        label: 'Por los pulmones',
        state: 'wrong'
      },
      {
        label: 'Por las aletas',
        state: 'wrong'
      }
    ],
    explanation: 'Las branquias toman el oxígeno del agua.'
  }
];

const LIMITS: QuestionLimits = {
  minQuestions: 3,
  maxQuestions: 6,
  minAnswers: 2,
  maxAnswers: 4,
  explanation: true
};

export default function GameTuberiasPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'tuberias');
  const ROUNDS = useMemo(
    () => [
      {
        id: 'tuberias-ronda-1',
        title: 'La finca',
        questions: editor.questions.map(({ answers, ...item }) => ({ ...item, options: answers }))
      }
    ],
    [editor.questions]
  );
  const intro = useGameEditor('Responde, gira cada tubo y conecta el agua hasta la finca.');
  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/tuberias"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>Cada acierto entrega un tubo recto o un codo que hay que girar y poner en un hueco del plano.</p>
          <p>El agua baja desde el nacimiento y, cuando no quedan huecos, llega a la finca.</p>
        </>
      }
      correct={
        <ul>
          <li>Gana una pieza y la instala.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>No hay pieza.</li>
          <li>La pregunta vuelve más adelante; una vez por finca se puede descartar una opción.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 3, máximo 6 por ronda. El juego admite varias rondas; si
            necesitas más, envíalas separadas.
          </li>
          <li>
            <strong>Cada pregunta:</strong> un enunciado corto y claro, que se pueda responder sin ayuda externa.
          </li>
          <li>
            <strong>Respuestas:</strong> de 2 a 4 por pregunta, con una sola correcta (márcala). Salen revueltas: no
            uses «todas las anteriores» ni menciones letras.
          </li>
          <li>
            <strong>Explicación:</strong> opcional; se muestra al acertar y ayuda a que el estudiante aprenda.
          </li>
          <li>
            <strong>Envíanoslo así:</strong>
            <pre>{`Pregunta 1: ¿Cuál es la capital de Colombia?
A) Bogotá (correcta)
B) Medellín
C) Cali
Explicación: Bogotá es la capital y la ciudad más poblada.`}</pre>
          </li>
        </ul>
      }
    >
      <Panel>
        <Panel.Section>
          <Stage center>
            <GameTuberias.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameTuberias rounds={ROUNDS} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Instala tu pieza."
        wrong="Esa no es. La pregunta volverá más adelante."
      />
    </GamePage>
  );
}
