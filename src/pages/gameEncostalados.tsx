import { useMemo, useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameEncostalados } from '@/games/game-encostalados';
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
  }
];

const LIMITS: QuestionLimits = {
  minQuestions: 3,
  maxQuestions: 8,
  minAnswers: 2,
  maxAnswers: 4,
  explanation: true
};

export default function GameEncostaladosPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'encostalados');
  const ROUNDS = useMemo(
    () => [
      {
        id: 'encostalados-ronda-1',
        title: 'Carrera de encostalados',
        questions: editor.questions
      }
    ],
    [editor.questions]
  );
  const intro = useGameEditor('Elige salto corto o largo, responde y llega más lejos que tus rivales.');
  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/carrera-de-encostalados"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Carrera contra dos rivales. Antes de responder se elige un salto corto (seguro) o largo (avanza más y vale
            el doble).
          </p>
          <p>Gana quien llegue más lejos cuando se acaban las preguntas.</p>
        </>
      }
      correct={
        <ul>
          <li>Salta hacia la meta; el salto largo avanza más y vale el doble.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>Fallar un salto largo tumba: pierde metros y en la siguiente solo puede saltar corto.</li>
          <li>La pregunta vuelve más adelante.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 3, máximo 8 por ronda. El juego admite varias rondas; si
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
            <GameEncostalados.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameEncostalados rounds={ROUNDS} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Buen salto!"
        wrong="¡Tropiezo! La pregunta volverá más adelante."
      />
    </GamePage>
  );
}
