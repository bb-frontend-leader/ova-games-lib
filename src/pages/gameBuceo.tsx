import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameBuceo } from '@/games/game-buceo';
import { useGameEditor } from '@/hooks';

const DEFAULT_QUESTIONS: EditableQuestion[] = [
  {
    question: '¿Qué necesitan las plantas para hacer la fotosíntesis?',
    answers: [
      {
        label: 'Luz del sol',
        state: 'success'
      },
      {
        label: 'Oscuridad',
        state: 'wrong'
      },
      {
        label: 'Arena',
        state: 'wrong'
      }
    ],
    explanation: 'Con la luz del sol las plantas fabrican su alimento.'
  },
  {
    question: '¿Cuál de estos animales pone huevos?',
    answers: [
      {
        label: 'El perro',
        state: 'wrong'
      },
      {
        label: 'La gallina',
        state: 'success'
      },
      {
        label: 'La vaca',
        state: 'wrong'
      }
    ],
    explanation: 'Las aves nacen de huevos.'
  },
  {
    question: '¿Cuál es el ave nacional de Colombia?',
    answers: [
      {
        label: 'El loro',
        state: 'wrong'
      },
      {
        label: 'La paloma',
        state: 'wrong'
      },
      {
        label: 'El cóndor de los Andes',
        state: 'success'
      }
    ],
    explanation: 'El cóndor de los Andes aparece en el escudo.'
  },
  {
    question: '¿Por dónde respiran los peces?',
    answers: [
      {
        label: 'Por las branquias',
        state: 'success'
      },
      {
        label: 'Por los pulmones',
        state: 'wrong'
      },
      {
        label: 'Por las aletas',
        state: 'wrong'
      }
    ],
    explanation: 'Las branquias toman el oxígeno del agua.'
  },
  {
    question: '¿Qué parte de la planta absorbe el agua del suelo?',
    answers: [
      {
        label: 'La flor',
        state: 'wrong'
      },
      {
        label: 'La raíz',
        state: 'success'
      },
      {
        label: 'La hoja',
        state: 'wrong'
      }
    ],
    explanation: 'La raíz toma el agua y los minerales.'
  },
  {
    question: '¿Cómo se llama el animal que come solo plantas?',
    answers: [
      {
        label: 'Carnívoro',
        state: 'wrong'
      },
      {
        label: 'Omnívoro',
        state: 'wrong'
      },
      {
        label: 'Herbívoro',
        state: 'success'
      }
    ],
    explanation: 'Los herbívoros se alimentan de plantas.'
  }
];

const LIMITS: QuestionLimits = { minQuestions: 3, maxQuestions: 10, minAnswers: 2, maxAnswers: 4, explanation: true };

export default function GameBuceoPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'buceo');
  const intro = useGameEditor('Responda para llenar el tanque, fotografíe especies y vuelva a tiempo.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/buceo-en-providencia"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada acierto llena el tanque. El estudiante baja nivel por nivel, hasta 30 metros, fotografiando especies, y
            decide cuándo subir.
          </p>
          <p>Las fotos solo cuentan si vuelve al bote. Bajar y subir gastan aire.</p>
        </>
      }
      correct={
        <ul>
          <li>Se llena el tanque, con más aire si acierta a la primera.</li>
          <li>Volver con aire de reserva da puntos extra.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>No puede bucear todavía.</li>
          <li>La respuesta elegida queda descartada y se pierde la racha.</li>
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
            <GameBuceo.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameBuceo questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Tanque lleno para bajar."
        wrong="Esa no es. Quedó descartada: intente con otra."
      />
    </GamePage>
  );
}
