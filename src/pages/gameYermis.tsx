import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameYermis } from '@/games/game-yermis';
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

const LIMITS: QuestionLimits = {
  minQuestions: 5,
  maxQuestions: 10,
  minAnswers: 2,
  maxAnswers: 4,
  explanation: true
};

export default function GameYermisPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'yermis');
  const intro = useGameEditor('Responde, esquiva el pelotazo y completa la torre de tapas.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/yermis"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada acierto da una tapa para la torre, pero antes hay que librarse del pelotazo: agacharse, atajar o
            saltar.
          </p>
          <p>La pelota va hacia donde mira el ponchador; el brazo a veces amaga.</p>
        </>
      }
      correct={
        <ul>
          <li>Gana una tapa; si se libra del pelotazo, la pone en la torre.</li>
          <li>Tres respuestas seguidas traen el aviso de un compañero.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>No hay tapa.</li>
          <li>La respuesta elegida queda descartada.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 5, máximo 10.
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
            <GameYermis.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameYermis questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Ahora líbrate del pelotazo."
        wrong="Esa no es. Prueba con otra respuesta."
      />
    </GamePage>
  );
}
