import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GamePuente } from '@/games/game-puente';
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
  },
  {
    question: '¿Cómo se llama el paso de líquido a gas?',
    answers: [
      {
        label: 'Condensación',
        state: 'wrong'
      },
      {
        label: 'Congelación',
        state: 'wrong'
      },
      {
        label: 'Evaporación',
        state: 'success'
      }
    ],
    explanation: 'Al evaporarse, un líquido pasa a gas.'
  }
];

const LIMITS: QuestionLimits = {
  minQuestions: 5,
  maxQuestions: 11,
  minAnswers: 2,
  maxAnswers: 4,
  explanation: true
};

export default function GamePuentePage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'puente');
  const intro = useGameEditor('Responde, coloca las vigas y supera la prueba de carga.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/puente"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada acierto da una viga y el estudiante elige en qué hueco del puente va. Cada sitio muestra su esfuerzo:
            el puente aguanta lo que aguante su viga más débil.
          </p>
          <p>Al final se prueba con cinco vehículos cada vez más pesados.</p>
        </>
      }
      correct={
        <ul>
          <li>Gana una viga: de acero a la primera, de madera si reintentó.</li>
          <li>Tres aciertos seguidos a la primera traen la cuadrilla, que cambia madera por acero.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>La viga cae al río.</li>
          <li>La respuesta elegida queda descartada.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 5, máximo 11.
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
            <GamePuente.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GamePuente questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Elige dónde va tu viga."
        wrong="La viga cayó al río. Prueba con otra respuesta."
      />
    </GamePage>
  );
}
