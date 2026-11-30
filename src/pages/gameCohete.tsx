import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameCohete } from '@/games/game-cohete';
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
  },
  {
    question: '¿Cuánto tarda la Tierra en dar una vuelta al Sol?',
    answers: [
      {
        label: 'Un día',
        state: 'wrong'
      },
      {
        label: 'Un mes',
        state: 'wrong'
      },
      {
        label: 'Un año',
        state: 'success'
      }
    ],
    explanation: 'Esa vuelta se llama movimiento de traslación.'
  }
];

const LIMITS: QuestionLimits = {
  minQuestions: 4,
  maxQuestions: 10,
  minAnswers: 2,
  maxAnswers: 4,
  explanation: true
};

export default function GameCohetePage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'cohete');
  const intro = useGameEditor('Responde para ganar motores y tanques. ¡Arma el cohete y despega!');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/cohete"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada acierto da una pieza y el estudiante decide si es un motor (empuja) o un tanque (lleva combustible). Un
            medidor muestra el empuje frente al peso.
          </p>
          <p>
            Al final se carga el combustible y se lanza, con tres intentos: nubes, espacio, Estación Espacial, satélites
            GPS o la Luna.
          </p>
        </>
      }
      correct={
        <ul>
          <li>Gana una pieza: nueva si acierta a la primera, reparada si tuvo que reintentar.</li>
          <li>Tres respuestas seguidas a la primera traen propulsores laterales.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>La pieza es rechazada.</li>
          <li>La respuesta elegida queda descartada.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 4, máximo 10.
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
            <GameCohete.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameCohete questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Elige tu pieza: motor o tanque."
        wrong="La pieza fue rechazada. Prueba con otra respuesta."
      />
    </GamePage>
  );
}
