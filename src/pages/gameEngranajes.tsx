import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameEngranajes } from '@/games/game-engranajes';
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
  minQuestions: 3,
  maxQuestions: 12,
  minAnswers: 2,
  maxAnswers: 4,
  explanation: true
};

export default function GameEngranajesPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'engranajes');
  const intro = useGameEditor('Responde, elige el engranaje que encaja y enciende la máquina.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/engranajes"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada acierto da un engranaje y hay que escoger el tamaño que encaja entre dos ejes: si es grande se atasca y
            si es pequeño no alcanza.
          </p>
          <p>Con la cadena completa se predice hacia dónde girará la máquina y se enciende.</p>
        </>
      }
      correct={
        <ul>
          <li>Gana un engranaje: de bronce a la primera, de hierro si reintentó.</li>
          <li>Al completar la cadena se enciende la máquina.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>Sale un engranaje oxidado.</li>
          <li>La respuesta elegida queda descartada.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 3, máximo 12. Lo recomendado: 6 a 9 (cada máquina lleva hasta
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
            <GameEngranajes.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameEngranajes questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Elige el engranaje que encaja."
        wrong="Salió un engranaje oxidado. Prueba con otra respuesta."
      />
    </GamePage>
  );
}
