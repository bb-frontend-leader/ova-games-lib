import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GamePinball } from '@/games/game-pinball';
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

const LIMITS: QuestionLimits = { minQuestions: 3, maxQuestions: 10, minAnswers: 2, maxAnswers: 4, explanation: true };

export default function GamePinballPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'pinball');
  const intro = useGameEditor('Lance la bola, muévala con las aletas y golpee la respuesta correcta.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/pinball"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            En la mesa hay un objetivo con letra por cada respuesta. Una barra de colores muestra a cuál llegará la bola
            según la fuerza del lanzamiento.
          </p>
          <p>
            Las aletas devuelven la bola. Hay un modo asistido que juega las aletas solo y la dirige a la respuesta
            elegida.
          </p>
        </>
      }
      correct={
        <ul>
          <li>Golpea el objetivo correcto; los choques con los topes antes de acertar suman puntos.</li>
          <li>Tres aciertos seguidos a la primera dan un bono y bolas extra.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>El objetivo equivocado se apaga y se pierde la racha.</li>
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
            <GamePinball.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GamePinball questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! ¡Diana!"
        wrong="Ese objetivo no era. Quedó apagado: pruebe con otro."
      />
    </GamePage>
  );
}
