import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Panel } from '@/components/ui';
import { GameGuardianes } from '@/games/game-guardianes';
import { useGameEditor } from '@/hooks';

const DEFAULT_QUESTIONS: EditableQuestion[] = [
  {
    question: '¿Cuál de estas contraseñas es más segura?',
    answers: [
      {
        label: 'Una frase larga con letras, números y signos',
        state: 'success'
      },
      {
        label: 'La fecha de nacimiento',
        state: 'wrong'
      },
      {
        label: 'La palabra «clave»',
        state: 'wrong'
      }
    ],
    explanation: 'Entre más larga y variada, más difícil es adivinarla.'
  },
  {
    question: 'Si un desconocido le envía un enlace, ¿qué conviene hacer?',
    answers: [
      {
        label: 'Abrirlo para ver qué es',
        state: 'wrong'
      },
      {
        label: 'No abrirlo y avisar a un adulto',
        state: 'success'
      },
      {
        label: 'Reenviarlo a los amigos',
        state: 'wrong'
      }
    ],
    explanation: 'Los enlaces desconocidos pueden robar información.'
  },
  {
    question: '¿Qué dato no se debe publicar en internet?',
    answers: [
      {
        label: 'El color favorito',
        state: 'wrong'
      },
      {
        label: 'El nombre de un libro',
        state: 'wrong'
      },
      {
        label: 'La dirección de la casa',
        state: 'success'
      }
    ],
    explanation: 'La dirección permite que un extraño lo encuentre.'
  },
  {
    question: '¿Para qué sirve un antivirus?',
    answers: [
      {
        label: 'Para detectar programas dañinos',
        state: 'success'
      },
      {
        label: 'Para subir el volumen',
        state: 'wrong'
      },
      {
        label: 'Para cargar la batería',
        state: 'wrong'
      }
    ],
    explanation: 'El antivirus busca y bloquea programas maliciosos.'
  },
  {
    question: '¿Qué se debe hacer al terminar en un computador compartido?',
    answers: [
      {
        label: 'Dejar la cuenta abierta',
        state: 'wrong'
      },
      {
        label: 'Cerrar la sesión',
        state: 'success'
      },
      {
        label: 'Anotar la clave en la pantalla',
        state: 'wrong'
      }
    ],
    explanation: 'Al cerrar la sesión nadie más entra a su cuenta.'
  }
];

const LIMITS: QuestionLimits = { minQuestions: 3, maxQuestions: 15, minAnswers: 2, maxAnswers: 4, explanation: true };

export default function GameGuardianesPage() {
  const editor = useQuestionsEditor(DEFAULT_QUESTIONS, 'guardianes');
  const intro = useGameEditor('Responda para ganar defensas y proteja el servidor de los intrusos.');

  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/guardianes-de-la-red"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Cada acierto entrega una defensa. El estudiante mira qué oleada viene, escoge cortafuegos, antivirus o
            filtro de correo y la pone junto al camino.
          </p>
          <p>Las defensas se quedan para las oleadas siguientes. La red queda protegida si el servidor resiste.</p>
        </>
      }
      correct={
        <ul>
          <li>Gana una defensa; si acierta a la primera, sale reforzada.</li>
          <li>Tres aciertos seguidos a la primera reparan el servidor.</li>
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
            <strong>Cantidad de preguntas:</strong> mínimo 3, máximo 15. Lo recomendado: 5, 10 o 15, porque cada red
            lleva hasta 5 defensas.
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
            <GameGuardianes.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameGuardianes questions={editor.questions} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Correcto! Ya tiene una defensa."
        wrong="Acceso denegado. Esa quedó descartada: intente con otra."
      />
    </GamePage>
  );
}
