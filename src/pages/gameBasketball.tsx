import { useState } from 'react';

import type { EditableQuestion, QuestionLimits, ResultState } from '@/components';
import { GameActions, GamePage, QuestionsEditor, ResultModals, Stage, useQuestionsEditor } from '@/components';
import { Button, Panel } from '@/components/ui';
import { GameBasketball } from '@/games/game-basketball';
import { useGameEditor } from '@/hooks';

const DEFAULT_SHOTS: EditableQuestion[] = [
  {
    id: 's1',
    question: '¿Qué animal es conocido como el rey de la selva?',
    answers: [
      { label: 'El león', state: 'success' },
      { label: 'El delfín', state: 'wrong' },
      { label: 'El pingüino', state: 'wrong' }
    ]
  },
  {
    id: 's2',
    question: '¿Cuántos meses tiene un año?',
    answers: [
      { label: 'Diez', state: 'wrong' },
      { label: 'Doce', state: 'success' },
      { label: 'Catorce', state: 'wrong' }
    ]
  },
  {
    id: 's3',
    question: '¿De qué color se ve el cielo en un día despejado?',
    answers: [
      { label: 'Rojo', state: 'wrong' },
      { label: 'Verde', state: 'wrong' },
      { label: 'Azul', state: 'success' }
    ]
  }
];

const LIMITS: QuestionLimits = {
  minQuestions: 3,
  maxQuestions: 8,
  minAnswers: 3,
  maxAnswers: 3
};

export default function GameBasketballPage() {
  const editor = useQuestionsEditor(DEFAULT_SHOTS, 's');
  const SHOTS = editor.questions;
  const intro = useGameEditor('Encesta el balón en la canasta con la respuesta correcta y suma puntos con tu racha.');
  const [feedback, setFeedback] = useState<ResultState>(null);
  const [current, setCurrent] = useState(0);

  // Con preguntas nuevas el partido empieza de cero.
  const run = editor.version + intro.version; // Cambia cada vez que el juego se reinicia
  const [seenRun, setSeenRun] = useState(run);
  if (seenRun !== run) {
    setSeenRun(run);
    setCurrent(0);
    setFeedback(null);
  }

  const shot = SHOTS[current];
  const isLast = current === SHOTS.length - 1;

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/baloncesto"
      editor={editor}
      intro={intro}
      editorDialog={<QuestionsEditor editor={editor} limits={LIMITS} />}
      description={
        <>
          <p>
            Un partido de baloncesto de preguntas. Cada tiro es una pregunta: el estudiante elige la canasta con la
            respuesta que cree correcta y lanza el balón.
          </p>
          <p>El marcador acumula los puntos de todo el partido y premia las rachas de canastas seguidas.</p>
        </>
      }
      correct={
        <ul>
          <li>El balón entra en la canasta y se suman puntos al marcador.</li>
          <li>Las canastas seguidas dan puntos extra por racha.</li>
          <li>Con el botón del juego se pasa al siguiente tiro; tras el último se ve el resumen del partido.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>El balón rebota en el aro y se pierde la racha.</li>
          <li>El tiro no suma puntos.</li>
          <li>Se puede volver a tirar la misma pregunta con «Reintentar».</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de preguntas:</strong> mínimo 3, máximo 8. Entre 3 y 5 tiros hacen un partido corto; con
            más de 8 se vuelve repetitivo.
          </li>
          <li>
            <strong>Cada pregunta:</strong> un enunciado corto y claro, que se pueda responder sin ayuda externa.
          </li>
          <li>
            <strong>Respuestas:</strong> 3 respuestas (cada una es una canasta) por pregunta, con{' '}
            <strong>una sola correcta</strong> (márcala). Escríbelas cortas, de longitud parecida y sin repetirlas.
          </li>
          <li>
            <strong>Redacción:</strong> preguntas cortas: el texto se muestra sobre la cancha.
          </li>
          <li>
            <strong>Envíanoslo así:</strong>
            <pre>{`Pregunta 1: ¿Cuál es la capital de Francia?
A) París (correcta)
B) Roma
C) Madrid

Pregunta 2: ...`}</pre>
          </li>
        </ul>
      }
    >
      <Panel>
        {/* El juego envuelve las dos secciones para que el marcador sea el mismo en todo el partido. */}
        <GameBasketball onResult={handleResult}>
          <Panel.Section>
            <Stage center>
              <p className="u-font-bold">{intro.content}</p>
              <GameBasketball.Init section={1} />
            </Stage>
          </Panel.Section>

          <Panel.Section>
            <Stage center>
              <p className="u-font-bold">
                Tiro {current + 1} de {SHOTS.length}: elige la canasta con la respuesta correcta.
              </p>
              <GameBasketball.Provider
                key={shot.id}
                question={shot.question}
                last={isLast}
                onNextShot={() => setCurrent((prev) => prev + 1)}
              >
                {shot.answers.map((answer, index) => (
                  <GameBasketball.Radio
                    key={`${shot.id}-${index}`}
                    label={`${String.fromCharCode(65 + index)}. ${answer.label}`}
                    state={answer.state}
                    id={`${shot.id}-${index}`}
                    name={shot.id}
                  />
                ))}
              </GameBasketball.Provider>
              <GameActions>
                <GameBasketball.Button>
                  <Button label="Tirar" />
                </GameBasketball.Button>
                <GameBasketball.Button type="reset">
                  <Button label="Reintentar" />
                </GameBasketball.Button>
              </GameActions>
            </Stage>
          </Panel.Section>
        </GameBasketball>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Canasta! Pulsa «Siguiente tiro» dentro del juego para continuar."
        wrong="El balón rebotó. Revisa las opciones y vuelve a intentarlo."
      />
    </GamePage>
  );
}
