import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameArco } from '@/games/game-arco';
import { useGameEditor } from '@/hooks';

const DEFAULT_QUESTIONS: EditableQuestion[] = [
  {
    question: '¿Cuánto es 7 × 8?',
    answers: [
      {
        label: '56',
        state: 'success'
      },
      {
        label: '48',
        state: 'wrong'
      },
      {
        label: '64',
        state: 'wrong'
      }
    ],
    explanation: '7 veces 8 es 56.'
  },
  {
    question: '¿Cuántos lados tiene un hexágono?',
    answers: [
      {
        label: 'Cinco',
        state: 'wrong'
      },
      {
        label: 'Seis',
        state: 'success'
      },
      {
        label: 'Ocho',
        state: 'wrong'
      }
    ],
    explanation: 'El prefijo «hexa» significa seis.'
  },
  {
    question: '¿Cuál es la mitad de 90?',
    answers: [
      {
        label: '40',
        state: 'wrong'
      },
      {
        label: '50',
        state: 'wrong'
      },
      {
        label: '45',
        state: 'success'
      }
    ],
    explanation: '90 dividido entre 2 es 45.'
  },
  {
    question: '¿Cuánto es 15 + 27?',
    answers: [
      {
        label: '42',
        state: 'success'
      },
      {
        label: '32',
        state: 'wrong'
      },
      {
        label: '52',
        state: 'wrong'
      }
    ],
    explanation: '15 más 27 es 42.'
  },
  {
    question: '¿Qué número es primo?',
    answers: [
      {
        label: '9',
        state: 'wrong'
      },
      {
        label: '11',
        state: 'success'
      },
      {
        label: '15',
        state: 'wrong'
      }
    ],
    explanation: '11 solo se divide por 1 y por sí mismo.'
  },
  {
    question: '¿Cuánto mide un ángulo recto?',
    answers: [
      {
        label: '45 grados',
        state: 'wrong'
      },
      {
        label: '180 grados',
        state: 'wrong'
      },
      {
        label: '90 grados',
        state: 'success'
      }
    ],
    explanation: 'Un ángulo recto mide 90 grados.'
  }
];

const LIMITS: QuestionLimits = { minQuestions: 3, maxQuestions: 10, minAnswers: 2, maxAnswers: 4, explanation: true };

export default function GameArcoPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'arco');
  const intro = useGameEditor('Apunte contra el viento, tense el arco y dé en la respuesta correcta.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/tiro-con-arco"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            En el campo hay un objetivo con letra por cada respuesta. El estudiante apunta teniendo en cuenta el viento
            y la caída, tensa el arco y suelta.
          </p>
          <p>Tiene ayudas: puede ver dónde caerá la flecha o dejar que la mira vaya sola a la respuesta que escoja.</p>
        </>
      }
      correct={
        <ul>
          <li>La flecha da en la respuesta correcta; la diana suma puntos extra.</li>
          <li>Tres aciertos seguidos a la primera dan un bono.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>La respuesta elegida queda descartada y se pierde la racha.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 3, máximo 10.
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
            <GameArco.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameArco questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Dio en el objetivo."
        wrong="Ese objetivo no era. Quedó descartado: dispare a otro."
      />
    </GamePage>
  );
}
