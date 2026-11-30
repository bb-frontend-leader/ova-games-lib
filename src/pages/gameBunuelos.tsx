import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameBunuelos } from '@/games/game-bunuelos';
import { useGameEditor } from '@/hooks';

const DEFAULT_QUESTIONS: EditableQuestion[] = [
  {
    question: '¿Cuál es la capital de Colombia?',
    answers: [
      {
        label: 'Bogotá',
        state: 'success'
      },
      {
        label: 'Medellín',
        state: 'wrong'
      },
      {
        label: 'Cali',
        state: 'wrong'
      }
    ],
    explanation: 'Bogotá es la capital y la ciudad más poblada.'
  },
  {
    question: '¿Cuál es el río principal que cruza Colombia de sur a norte?',
    answers: [
      {
        label: 'El Amazonas',
        state: 'wrong'
      },
      {
        label: 'El Magdalena',
        state: 'success'
      },
      {
        label: 'El Orinoco',
        state: 'wrong'
      }
    ],
    explanation: 'El Magdalena desemboca en el mar Caribe.'
  },
  {
    question: '¿Cuántos océanos bañan las costas de Colombia?',
    answers: [
      {
        label: 'Uno',
        state: 'wrong'
      },
      {
        label: 'Tres',
        state: 'wrong'
      },
      {
        label: 'Dos',
        state: 'success'
      }
    ],
    explanation: 'Colombia tiene costas en el Atlántico y el Pacífico.'
  },
  {
    question: '¿En qué ciudad se celebra la Feria de las Flores?',
    answers: [
      {
        label: 'Medellín',
        state: 'success'
      },
      {
        label: 'Pasto',
        state: 'wrong'
      },
      {
        label: 'Barranquilla',
        state: 'wrong'
      }
    ],
    explanation: 'La Feria de las Flores se celebra en agosto en Medellín.'
  },
  {
    question: '¿Cuántas cordilleras de los Andes atraviesan Colombia?',
    answers: [
      {
        label: 'Dos',
        state: 'wrong'
      },
      {
        label: 'Tres',
        state: 'success'
      },
      {
        label: 'Cinco',
        state: 'wrong'
      }
    ],
    explanation: 'Son la Occidental, la Central y la Oriental.'
  },
  {
    question: '¿Qué carnaval se celebra en Barranquilla antes de la Cuaresma?',
    answers: [
      {
        label: 'El de Blancos y Negros',
        state: 'wrong'
      },
      {
        label: 'La Feria de Cali',
        state: 'wrong'
      },
      {
        label: 'El Carnaval de Barranquilla',
        state: 'success'
      }
    ],
    explanation: 'Es una de las fiestas más conocidas del país.'
  }
];

const LIMITS: QuestionLimits = {
  minQuestions: 4,
  maxQuestions: 8,
  minAnswers: 2,
  maxAnswers: 4,
  explanation: true
};

export default function GameBunuelosPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'bunuelos');
  const intro = useGameEditor('Responde para echar buñuelos a la paila y sácalos cuando estén dorados.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/bunuelos"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada acierto echa una tanda de cuatro buñuelos a la paila. Cada uno se dora a su ritmo: antes de tiempo sale
            crudo y después se quema.
          </p>
          <p>Se puede jugar «sin afán», sin que corra el tiempo.</p>
        </>
      }
      correct={
        <ul>
          <li>Sale una tanda de cuatro buñuelos; si los cuatro quedan en su punto hay premio.</li>
          <li>Tres respuestas seguidas dejan el aceite en su punto.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>La masa se riega.</li>
          <li>La respuesta elegida queda descartada.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 4, máximo 8.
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
            <GameBunuelos.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameBunuelos questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Saca los buñuelos cuando estén dorados."
        wrong="Se regó la masa. Prueba con otra respuesta."
      />
    </GamePage>
  );
}
