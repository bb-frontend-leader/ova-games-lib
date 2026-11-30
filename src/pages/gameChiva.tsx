import { useMemo, useState } from 'react';

import type { FieldsConfig, FieldsItem, ResultState } from '@/components';
import { FieldsEditor, GamePage, ResultModals, Stage } from '@/components';
import { Panel } from '@/components/ui';
import { GameChiva } from '@/games/game-chiva';
import { useGameEditor } from '@/hooks';

const DEFAULT_ITEMS: FieldsItem[] = [
  {
    town: 'Jardín',
    prompt: 'Ordena las etapas del ciclo del agua.',
    steps: 'El sol calienta el agua | El agua se evapora | Se forman las nubes | Llueve',
    explanation: 'El ciclo vuelve a empezar con el calor del sol.'
  },
  {
    town: 'Salento',
    prompt: 'Ordena cómo crece una planta.',
    steps: 'Se siembra la semilla | Brota la raíz | Salen las hojas | Aparece la flor',
    explanation: 'La flor da paso al fruto y a nuevas semillas.'
  }
];

const split = (text: string) =>
  text
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);

const toTrips = (items: FieldsItem[]) =>
  items.map((item, index) => ({
    id: `chiva-${index + 1}`,
    town: item.town,
    prompt: item.prompt,
    steps: split(item.steps).map((text, step) => ({ id: `chiva-${index + 1}-${step + 1}`, text })),
    ...(item.explanation && { explanation: item.explanation })
  }));

const CONFIG: FieldsConfig = {
  noun: 'secuencia',
  min: 1,
  max: 4,
  intro: 'Escribe cada secuencia en el orden correcto, con los pasos separados con «|». El juego los desordena.',
  fields: [
    { key: 'town', label: 'Pueblo de llegada', maxLength: 24 },
    { key: 'prompt', label: 'Qué hay que ordenar', multiline: true },
    { key: 'steps', label: 'Pasos en orden', hint: 'De 3 a 6 pasos de menos de 50 caracteres.', multiline: true },
    { key: 'explanation', label: 'Explicación', optional: true, multiline: true }
  ],
  validate: (items) => {
    for (const [index, item] of items.entries()) {
      const steps = split(item.steps);
      if (steps.length < 3 || steps.length > 6)
        return `La secuencia ${index + 1} debe tener de 3 a 6 pasos; tiene ${steps.length}.`;
      if (new Set(steps).size !== steps.length) return `En la secuencia ${index + 1} hay pasos repetidos.`;
    }
    return null;
  }
};

export default function GameChivaPage() {
  const editor = useGameEditor(DEFAULT_ITEMS);
  const TRIPS = useMemo(() => toTrips(editor.content), [editor.content]);
  const intro = useGameEditor('Sienta los pasos en orden y haz que la chiva llegue al pueblo.');
  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/chiva"
      editor={editor}
      intro={intro}
      editorNoun="secuencias"
      editorDialog={<FieldsEditor editor={editor} config={CONFIG} />}
      description={
        <>
          <p>
            Juego de ordenar secuencias: los pasos esperan desordenados en el paradero y al tocarlos se sientan en el
            siguiente puesto libre.
          </p>
          <p>Cada secuencia correcta lleva la chiva a un pueblo; el ayudante puede sentar un paso en su puesto.</p>
        </>
      }
      correct={
        <ul>
          <li>La chiva llega al siguiente pueblo.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>Los pasos en su lugar quedan confirmados y los demás bajan para volver a intentarlo.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de secuencias:</strong> mínimo 1, máximo 4.
          </li>
          <li>
            <strong>Pasos:</strong> de 3 a 6 por secuencia, cada uno de menos de 50 caracteres.
          </li>
          <li>
            <strong>Orden:</strong> debe haber un único orden correcto.
          </li>
          <li>
            <strong>Envíanoslo así:</strong>
            <pre>{`Pueblo: Jardín
Ordena: las etapas del ciclo del agua.
1. El sol calienta el agua
2. El agua se evapora
3. Se forman las nubes
4. Llueve`}</pre>
          </li>
        </ul>
      }
    >
      <Panel>
        <Panel.Section>
          <Stage center>
            <GameChiva.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameChiva trips={TRIPS} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Llegaste al pueblo!"
        wrong="Algunos pasos no estaban en orden. Vuelve a sentarlos."
      />
    </GamePage>
  );
}
