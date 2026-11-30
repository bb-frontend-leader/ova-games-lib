import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameLazo } from '@/games/game-lazo';
import { useGameEditor } from '@/hooks';

const DEFAULT_QUESTIONS: EditableQuestion[] = [
  {
    question: '¿Cuál de estas palabras es un verbo?',
    answers: [
      {
        label: 'Correr',
        state: 'success'
      },
      {
        label: 'Casa',
        state: 'wrong'
      },
      {
        label: 'Azul',
        state: 'wrong'
      }
    ],
    explanation: 'Correr expresa una acción.'
  },
  {
    question: '¿Cuál es el plural de «lápiz»?',
    answers: [
      {
        label: 'Lápizes',
        state: 'wrong'
      },
      {
        label: 'Lápices',
        state: 'success'
      },
      {
        label: 'Lápiz',
        state: 'wrong'
      }
    ],
    explanation: 'La z cambia a c antes de la e.'
  },
  {
    question: '¿Qué signo cierra una pregunta?',
    answers: [
      {
        label: '!',
        state: 'wrong'
      },
      {
        label: '.',
        state: 'wrong'
      },
      {
        label: '?',
        state: 'success'
      }
    ],
    explanation: 'En español las preguntas abren con ¿ y cierran con ?'
  },
  {
    question: '¿Cuál es un sinónimo de «feliz»?',
    answers: [
      {
        label: 'Contento',
        state: 'success'
      },
      {
        label: 'Triste',
        state: 'wrong'
      },
      {
        label: 'Cansado',
        state: 'wrong'
      }
    ],
    explanation: 'Contento significa casi lo mismo que feliz.'
  },
  {
    question: '¿Cuál es un antónimo de «grande»?',
    answers: [
      {
        label: 'Enorme',
        state: 'wrong'
      },
      {
        label: 'Pequeño',
        state: 'success'
      },
      {
        label: 'Alto',
        state: 'wrong'
      }
    ],
    explanation: 'Un antónimo expresa lo contrario.'
  },
  {
    question: '¿Qué palabra es un sustantivo?',
    answers: [
      {
        label: 'Saltar',
        state: 'wrong'
      },
      {
        label: 'Rápido',
        state: 'wrong'
      },
      {
        label: 'Montaña',
        state: 'success'
      }
    ],
    explanation: 'Los sustantivos nombran seres, cosas o lugares.'
  }
];

const LIMITS: QuestionLimits = {
  minQuestions: 4,
  maxQuestions: 10,
  minAnswers: 2,
  maxAnswers: 4,
  explanation: true
};

export default function GameLazoPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'lazo');
  const intro = useGameEditor('Responde para saltar el lazo. ¡Cada vez gira más rápido!');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/salto-de-lazo"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada acierto da una tanda de saltos. Con ritmo, se salta cuando la cuerda baja por delante y en cada
            pregunta va más rápida.
          </p>
          <p>Sin ritmo, la tanda va sola con la probabilidad que se anuncia.</p>
        </>
      }
      correct={
        <ul>
          <li>Gana una tanda de saltos.</li>
          <li>Tres respuestas seguidas dan un salto de repuesto.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>Se suelta el lazo.</li>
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
            <GameLazo.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameLazo questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Prepárate para saltar."
        wrong="Se soltó el lazo. Prueba con otra respuesta."
      />
    </GamePage>
  );
}
