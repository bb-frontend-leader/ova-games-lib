import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameCoca } from '@/games/game-coca';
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

export default function GameCocaPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'coca');
  const intro = useGameEditor('Responde para lanzar el balero. ¡Las jugadas difíciles dan más puntos!');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/coca"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>Cada acierto da un lanzamiento del balero. Se elige la jugada: la más difícil da más puntos.</p>
          <p>
            Con ritmo, se jala cuando la bola pasa por la franja; sin ritmo, el tiro sale con la probabilidad que se
            muestra.
          </p>
        </>
      }
      correct={
        <ul>
          <li>Gana un lanzamiento.</li>
          <li>Encajar seguido suma puntos; tres respuestas seguidas dan pulso firme.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>La pita se enreda.</li>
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
            <GameCoca.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameCoca questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Haz tu lanzamiento."
        wrong="Se enredó la pita. Prueba con otra respuesta."
      />
    </GamePage>
  );
}
