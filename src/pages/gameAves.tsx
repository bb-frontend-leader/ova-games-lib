import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameAves } from '@/games/game-aves';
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

export default function GameAvesPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'aves');
  const intro = useGameEditor('Responde, apunta la cámara y enfoca. ¡Completa el álbum de aves!');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/avistamiento-de-aves"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada acierto permite tomar una foto en la selva. Entre las hojas se asoman tres aves y algo que engaña: el
            estudiante elige a cuál apuntar comparando con su álbum.
          </p>
          <p>La cámara empieza desenfocada: se mueve el anillo de enfoque y se dispara, sin límite de tiempo.</p>
        </>
      }
      correct={
        <ul>
          <li>Se toma una foto; las aves nuevas suman más puntos y completar el álbum, mucho más.</li>
          <li>Tres respuestas seguidas traen la ayuda de la guía.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>Las aves se espantan.</li>
          <li>La respuesta elegida queda descartada.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 5, máximo 10. Lo recomendado: 8 a 10 para poder llenar el
            álbum.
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
            <GameAves.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameAves questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Es tu turno de tomar la foto."
        wrong="Esa no es. Las aves se espantaron: prueba con otra respuesta."
      />
    </GamePage>
  );
}
