import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameLaboratorio } from '@/games/game-laboratorio';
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

const LIMITS: QuestionLimits = { minQuestions: 3, maxQuestions: 12, minAnswers: 2, maxAnswers: 4, explanation: true };

export default function GameLaboratorioPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'laboratorio');
  const intro = useGameEditor('Responda para ganar vertidos y deje el matraz justo en la marca.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/laboratorio"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada experimento tiene un matraz con una marca de meta. Cada acierto da un vertido: el estudiante escoge una
            pipeta de 5, 10 o 20 mL.
          </p>
          <p>Al terminar el experimento, el nivel debe quedar justo en la marca; quedar cerca también suma.</p>
        </>
      }
      correct={
        <ul>
          <li>Gana un vertido; si acierta a la primera, las pipetas avisan si todavía se llega a la marca.</li>
          <li>Tres aciertos seguidos a la primera dan un bono.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>La respuesta elegida queda descartada y se pierde la racha.</li>
          <li>Al acertar después, tendrá que calcular el vertido sin ayuda.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 3, máximo 12. Lo recomendado: 6, 9 o 12, porque cada
            experimento lleva hasta 3 vertidos.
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
            <GameLaboratorio.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameLaboratorio questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Ya tiene un vertido."
        wrong="Esa no es. Quedó descartada: intente con otra."
      />
    </GamePage>
  );
}
