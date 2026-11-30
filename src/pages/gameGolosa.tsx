import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameGolosa } from '@/games/game-golosa';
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

const LIMITS: QuestionLimits = {
  minQuestions: 3,
  maxQuestions: 15,
  minAnswers: 2,
  maxAnswers: 4,
  explanation: true
};

export default function GameGolosaPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'golosa');
  const intro = useGameEditor('Salta sobre la respuesta correcta y llega hasta el cielo.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/golosa"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada pregunta es un nivel de la golosa y se sube saltando sobre la respuesta correcta. Las respuestas cortas
            van escritas en las casillas; si son largas o son cuatro, las casillas llevan letras.
          </p>
          <p>En el cielo la lluvia borra la tiza y se baja recordando lo que se pisó, por puntos extra.</p>
        </>
      }
      correct={
        <ul>
          <li>Sube un nivel.</li>
          <li>Al bajar de memoria gana puntos extra.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>La casilla queda tachada.</li>
          <li>Hay que volver a saltar.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 3, máximo 15. Lo recomendado: 5 a 10 (cada golosa agrupa
            hasta cinco).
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
            <GameGolosa.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameGolosa questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Buen salto! Sigue subiendo."
        wrong="Esa casilla no es. Queda tachada: vuelve a saltar."
      />
    </GamePage>
  );
}
