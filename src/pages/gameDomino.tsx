import { useMemo, useState } from 'react';

import type { FieldsConfig, FieldsItem, ResultState } from '@/components';
import { FieldsEditor, GamePage, ResultModals, Stage } from '@/components';
import { Panel } from '@/components/ui';
import { GameDomino } from '@/games/game-domino';
import { useGameEditor } from '@/hooks';

const DEFAULT_ITEMS: FieldsItem[] = [
  {
    term: 'Fotosíntesis',
    definition: 'Proceso con el que las plantas fabrican su alimento.',
    hint: 'Necesita luz.'
  },
  {
    term: 'Evaporación',
    definition: 'Paso del estado líquido al gaseoso.',
    hint: 'Ocurre con el calor.'
  },
  {
    term: 'Herbívoro',
    definition: 'Animal que se alimenta solo de plantas.',
    hint: 'Piensa en una vaca.'
  },
  {
    term: 'Gravedad',
    definition: 'Fuerza que atrae los cuerpos hacia la Tierra.',
    hint: 'Hace caer las cosas.'
  }
];

const unique = (texts: string[]) => new Set(texts.map((text) => text.toLowerCase())).size === texts.length;

/** Ficha de más del ejemplo; se quita con el contenido del docente porque no sería de su tema. */
const DECOYS = [{ term: 'Eclipse', definition: 'Animal que come carne y plantas.' }];

const toRounds = (items: FieldsItem[], customized: boolean) => [
  {
    id: 'domino-ronda-1',
    title: 'La mesa',
    prompt: 'Une cada concepto con su definición.',
    pairs: items.map((item, index) => ({
      id: `domino-${index + 1}`,
      term: item.term,
      definition: item.definition,
      ...(item.hint && { hint: item.hint })
    })),
    decoys: customized ? [] : DECOYS
  }
];

const CONFIG: FieldsConfig = {
  noun: 'pareja',
  min: 3,
  max: 6,
  intro: 'Cada pareja es un concepto y su definición. Ninguna definición debe servir para dos conceptos.',
  fields: [
    { key: 'term', label: 'Concepto', hint: 'Una o dos palabras.', maxLength: 28 },
    { key: 'definition', label: 'Definición', multiline: true, maxLength: 90 },
    { key: 'hint', label: 'Pista', optional: true }
  ],
  validate: (items) =>
    unique(items.map((item) => item.term)) && unique(items.map((item) => item.definition))
      ? null
      : 'Hay conceptos o definiciones repetidos: cada uno debe ser distinto.'
};

export default function GameDominoPage() {
  const editor = useGameEditor(DEFAULT_ITEMS);
  const ROUNDS = useMemo(() => toRounds(editor.content, editor.customized), [editor.content, editor.customized]);
  const intro = useGameEditor('Une cada concepto con su definición hasta hacer ¡Dominó!');
  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/domino"
      editor={editor}
      intro={intro}
      editorNoun="parejas"
      editorDialog={<FieldsEditor editor={editor} config={CONFIG} />}
      description={
        <>
          <p>
            Cada ficha lleva una definición y un concepto: en la cadena, cada unión junta un concepto con su definición.
          </p>
          <p>La cadena tiene dos extremos abiertos; el «soplo» deja solo dos fichas candidatas.</p>
        </>
      }
      correct={
        <ul>
          <li>La ficha queda en la cadena.</li>
          <li>Al cerrar los dos extremos hay ¡Dominó!</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>La ficha vuelve a la mano y aparece la pista.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de parejas:</strong> mínimo 3, máximo 6 por mesa.
          </li>
          <li>
            <strong>Cada pareja:</strong> concepto de una o dos palabras y definición corta (hasta unos 90 caracteres).
          </li>
          <li>
            <strong>Sin ambigüedad:</strong> cada definición debe corresponder a un solo concepto.
          </li>
          <li>
            <strong>Fichas trampa:</strong> opcionales: envíalas si quieres que sobren fichas que no encajan.
          </li>
          <li>
            <strong>Envíanoslo así:</strong>
            <pre>{`Pareja 1: Fotosíntesis = Proceso con el que las plantas fabrican su alimento.
Pista: Necesita luz.

Pareja 2: ...`}</pre>
          </li>
        </ul>
      }
    >
      <Panel>
        <Panel.Section>
          <Stage center>
            <GameDomino.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameDomino rounds={ROUNDS} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Esa ficha encaja!"
        wrong="Esa ficha no encaja. Vuelve a tu mano."
      />
    </GamePage>
  );
}
