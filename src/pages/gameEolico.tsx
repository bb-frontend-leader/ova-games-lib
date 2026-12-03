import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameEolico } from '@/games/game-eolico';
import { useGameEditor } from '@/hooks';

const DEFAULT_QUESTIONS: EditableQuestion[] = [
  {
    question: '¿A qué temperatura hierve el agua a nivel del mar?',
    answers: [
      {
        label: '100 °C',
        state: 'success'
      },
      {
        label: '50 °C',
        state: 'wrong'
      },
      {
        label: '200 °C',
        state: 'wrong'
      }
    ],
    explanation: 'A nivel del mar, el agua hierve a 100 grados Celsius.'
  },
  {
    question: '¿En qué estado está el hielo?',
    answers: [
      {
        label: 'Líquido',
        state: 'wrong'
      },
      {
        label: 'Sólido',
        state: 'success'
      },
      {
        label: 'Gaseoso',
        state: 'wrong'
      }
    ],
    explanation: 'El hielo es agua en estado sólido.'
  },
  {
    question: '¿Qué fuerza nos mantiene sobre el suelo?',
    answers: [
      {
        label: 'El magnetismo',
        state: 'wrong'
      },
      {
        label: 'La fricción',
        state: 'wrong'
      },
      {
        label: 'La gravedad',
        state: 'success'
      }
    ],
    explanation: 'La gravedad atrae los cuerpos hacia la Tierra.'
  },
  {
    question: '¿Qué órgano bombea la sangre por el cuerpo?',
    answers: [
      {
        label: 'El corazón',
        state: 'success'
      },
      {
        label: 'El pulmón',
        state: 'wrong'
      },
      {
        label: 'El estómago',
        state: 'wrong'
      }
    ],
    explanation: 'El corazón impulsa la sangre.'
  },
  {
    question: '¿Qué gas necesitamos para respirar?',
    answers: [
      {
        label: 'Helio',
        state: 'wrong'
      },
      {
        label: 'Oxígeno',
        state: 'success'
      },
      {
        label: 'Dióxido de carbono',
        state: 'wrong'
      }
    ],
    explanation: 'Las células usan el oxígeno para producir energía.'
  }
];

const LIMITS: QuestionLimits = { minQuestions: 3, maxQuestions: 15, minAnswers: 2, maxAnswers: 4, explanation: true };

export default function GameEolicoPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'eolico');
  const intro = useGameEditor('Responda para ganar molinos y ubíquelos donde produzcan más energía.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/parque-eolico"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada acierto entrega un aerogenerador que el estudiante ubica en el mapa. Detrás de cada molino queda una
            estela que le quita energía a los que siguen.
          </p>
          <p>
            No se construye sobre rancherías, jagüeyes ni lagunas de flamencos. Cada sector tiene hasta cinco molinos y
            una meta de energía.
          </p>
        </>
      }
      correct={
        <ul>
          <li>Gana un aerogenerador; si acierta a la primera, es de torre grande y produce más.</li>
          <li>Cumplir la meta del sector da puntos extra.</li>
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
            <strong>Cantidad de preguntas:</strong> mínimo 3, máximo 15. Lo recomendado: 5, 10 o 15, porque cada sector
            lleva hasta 5 molinos.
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
            <GameEolico.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameEolico questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Ya tiene un aerogenerador."
        wrong="Esa no es. El viento se la llevó: intente con otra."
      />
    </GamePage>
  );
}
