import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameTuneladora } from '@/games/game-tuneladora';
import { useGameEditor } from '@/hooks';

const DEFAULT_QUESTIONS: EditableQuestion[] = [
  {
    question: '¿Qué planeta se conoce como el planeta rojo?',
    answers: [
      {
        label: 'Marte',
        state: 'success'
      },
      {
        label: 'Venus',
        state: 'wrong'
      },
      {
        label: 'Júpiter',
        state: 'wrong'
      }
    ],
    explanation: 'El óxido de hierro de su suelo le da ese color.'
  },
  {
    question: '¿Cuál es la estrella más cercana a la Tierra?',
    answers: [
      {
        label: 'Sirio',
        state: 'wrong'
      },
      {
        label: 'El Sol',
        state: 'success'
      },
      {
        label: 'La Estrella Polar',
        state: 'wrong'
      }
    ],
    explanation: 'El Sol es la estrella de nuestro sistema.'
  },
  {
    question: '¿Cuántos planetas tiene el sistema solar?',
    answers: [
      {
        label: 'Siete',
        state: 'wrong'
      },
      {
        label: 'Diez',
        state: 'wrong'
      },
      {
        label: 'Ocho',
        state: 'success'
      }
    ],
    explanation: 'Desde 2006 se cuentan ocho planetas.'
  },
  {
    question: '¿Qué satélite natural gira alrededor de la Tierra?',
    answers: [
      {
        label: 'La Luna',
        state: 'success'
      },
      {
        label: 'Titán',
        state: 'wrong'
      },
      {
        label: 'Europa',
        state: 'wrong'
      }
    ],
    explanation: 'La Luna es nuestro único satélite natural.'
  },
  {
    question: '¿Cuál es el planeta más grande del sistema solar?',
    answers: [
      {
        label: 'Saturno',
        state: 'wrong'
      },
      {
        label: 'Júpiter',
        state: 'success'
      },
      {
        label: 'Neptuno',
        state: 'wrong'
      }
    ],
    explanation: 'Júpiter es el gigante del sistema solar.'
  }
];

const LIMITS: QuestionLimits = { minQuestions: 3, maxQuestions: 8, minAnswers: 2, maxAnswers: 4, explanation: true };

export default function GameTuneladoraPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'tuneladora');
  const intro = useGameEditor('Responda para excavar y guíe la tuneladora sin chocar hasta la salida.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/tuneladora"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada acierto permite excavar un tramo a través de la montaña: anillo por anillo, el estudiante sube, sigue
            derecho o baja un nivel.
          </p>
          <p>
            Hay que esquivar la roca dura y el agua y recoger muestras. En el último tramo hay que llegar a la salida
            para abrir el túnel.
          </p>
        </>
      }
      correct={
        <ul>
          <li>Excava un tramo; si acierta a la primera, el radar lo muestra completo.</li>
          <li>Pasar un tramo sin golpes da puntos extra.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>La respuesta elegida queda descartada y se pierde la racha.</li>
          <li>Al acertar después, el radar solo alcanza a ver una parte del tramo.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 3, máximo 8.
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
            <GameTuneladora.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameTuneladora questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! A excavar."
        wrong="Esa no es. Quedó descartada: intente con otra."
      />
    </GamePage>
  );
}
