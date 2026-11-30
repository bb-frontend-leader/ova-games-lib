import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameRobot } from '@/games/game-robot';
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
  maxQuestions: 12,
  minAnswers: 2,
  maxAnswers: 4,
  explanation: true
};

export default function GameRobotPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'robot');
  const intro = useGameEditor('Responde, junta bloques y programa el recorrido del robot.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/programa-el-robot"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada acierto da un bloque de «Avanzar». Cada misión junta hasta tres, y con ellos y los giros se arma un
            programa para esquivar obstáculos y llegar a la meta.
          </p>
          <p>Si el robot choca o termina en otra casilla, se depura el programa; tras dos intentos hay pistas.</p>
        </>
      }
      correct={
        <ul>
          <li>Gana un bloque: dorado a la primera, plateado si reintentó.</li>
          <li>Al completar los bloques se programa y ejecuta la misión.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>No hay bloque.</li>
          <li>La respuesta elegida queda descartada.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 3, máximo 12. Lo recomendado: 6 a 9 (cada misión junta hasta
            tres).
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
            <GameRobot.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameRobot questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Ganaste un bloque de avanzar."
        wrong="Esa no es. Prueba con otra respuesta."
      />
    </GamePage>
  );
}
