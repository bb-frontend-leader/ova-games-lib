import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameHidroelectrica } from '@/games/game-hidroelectrica';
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
  minQuestions: 4,
  maxQuestions: 12,
  minAnswers: 2,
  maxAnswers: 4,
  explanation: true
};

export default function GameHidroelectricaPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'hidroelectrica');
  const intro = useGameEditor('Responde, abre las compuertas justas y enciende todos los barrios.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/hidroelectrica"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada acierto da el mando de las compuertas. Hay que sumar la lluvia que llega, restar el agua que sale y
            dejar el embalse en la franja segura.
          </p>
          <p>La misma agua que sale es la energía que recibe el barrio.</p>
        </>
      }
      correct={
        <ul>
          <li>Maneja las compuertas; si la maniobra sale bien, el barrio se enciende.</li>
          <li>Tras dos intentos fallidos de maniobra aparece una pista.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>Llueve y el embalse sube.</li>
          <li>La respuesta elegida queda descartada.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 4, máximo 12. Lo recomendado: 6 (un barrio por pregunta).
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
            <GameHidroelectrica.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameHidroelectrica questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Ahora ajusta las compuertas."
        wrong="Esa no es y empezó a llover. Prueba con otra respuesta."
      />
    </GamePage>
  );
}
