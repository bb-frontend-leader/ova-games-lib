import { useMemo, useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameArgollas } from '@/games/game-argollas';
import { useGameEditor } from '@/hooks';

const DEFAULT_QUESTIONS: EditableQuestion[] = [
  {
    question: '¿Cuál es la capital de Colombia?',
    answers: [
      {
        label: 'Bogotá',
        state: 'success'
      },
      {
        label: 'Medellín',
        state: 'wrong'
      },
      {
        label: 'Cali',
        state: 'wrong'
      }
    ],
    explanation: 'Bogotá es la capital y la ciudad más poblada.'
  },
  {
    question: '¿Cuál es el río principal que cruza Colombia de sur a norte?',
    answers: [
      {
        label: 'El Amazonas',
        state: 'wrong'
      },
      {
        label: 'El Magdalena',
        state: 'success'
      },
      {
        label: 'El Orinoco',
        state: 'wrong'
      }
    ],
    explanation: 'El Magdalena desemboca en el mar Caribe.'
  },
  {
    question: '¿Cuántos océanos bañan las costas de Colombia?',
    answers: [
      {
        label: 'Uno',
        state: 'wrong'
      },
      {
        label: 'Tres',
        state: 'wrong'
      },
      {
        label: 'Dos',
        state: 'success'
      }
    ],
    explanation: 'Colombia tiene costas en el Atlántico y el Pacífico.'
  },
  {
    question: '¿En qué ciudad se celebra la Feria de las Flores?',
    answers: [
      {
        label: 'Medellín',
        state: 'success'
      },
      {
        label: 'Pasto',
        state: 'wrong'
      },
      {
        label: 'Barranquilla',
        state: 'wrong'
      }
    ],
    explanation: 'La Feria de las Flores se celebra en agosto en Medellín.'
  }
];

const LIMITS: QuestionLimits = {
  minQuestions: 3,
  maxQuestions: 6,
  minAnswers: 2,
  maxAnswers: 4,
  explanation: true
};

export default function GameArgollasPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'argollas');
  const ROUNDS = useMemo(
    () => [
      {
        id: 'argollas-ronda-1',
        title: 'Carrera de argollas',
        questions: editor.questions.map(({ answers, ...item }) => ({ ...item, options: answers }))
      }
    ],
    [editor.questions]
  );
  const intro = useGameEditor('Elige la argolla correcta y pulsa a tiempo para ganar puntos extra.');
  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/carrera-de-argollas"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada respuesta cuelga como una argolla. El estudiante elige una y el caballo sale por ella; pulsar a tiempo
            suma puntos extra y no pulsar no resta.
          </p>
          <p>Una vez por carrera se puede retirar una argolla equivocada.</p>
        </>
      }
      correct={
        <ul>
          <li>Atrapa la argolla.</li>
          <li>Con tres aciertos seguidos el caballo va más despacio y hay más margen.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>No gana la argolla.</li>
          <li>La pregunta vuelve más adelante.</li>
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
            <GameArgollas.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameArgollas rounds={ROUNDS} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Argolla atrapada!"
        wrong="Esa argolla no era. La pregunta volverá más adelante."
      />
    </GamePage>
  );
}
