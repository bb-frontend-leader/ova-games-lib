import { useMemo, useState } from 'react';

import type { FieldsConfig, FieldsItem, ResultState } from '@/components';
import { FieldsEditor, GamePage, ResultModals, Stage } from '@/components';
import { Panel } from '@/components/ui';
import { GameSilleta } from '@/games/game-silleta';
import { useGameEditor } from '@/hooks';

const DEFAULT_ITEMS: FieldsItem[] = [
  {
    label: 'Ballena',
    group: 'Mamíferos',
    explanation: ''
  },
  {
    label: 'Murciélago',
    group: 'Mamíferos',
    explanation: ''
  },
  {
    label: 'Cóndor',
    group: 'Aves',
    explanation: ''
  },
  {
    label: 'Colibrí',
    group: 'Aves',
    explanation: ''
  },
  {
    label: 'Iguana',
    group: 'Reptiles',
    explanation: ''
  },
  {
    label: 'Tortuga',
    group: 'Reptiles',
    explanation: ''
  }
];

const toRounds = (items: FieldsItem[]) => {
  const groups = [...new Set(items.map((item) => item.group))];

  return [
    {
      id: 'silleta-ronda-1',
      title: 'La silleta',
      groups: groups.map((label, index) => ({ id: `grupo-${index + 1}`, label })),
      items: items.map((item, index) => ({
        id: `silleta-${index + 1}`,
        label: item.label,
        group: `grupo-${groups.indexOf(item.group) + 1}`,
        ...(item.explanation && { explanation: item.explanation })
      }))
    }
  ];
};

const CONFIG: FieldsConfig = {
  noun: 'ficha',
  min: 4,
  max: 12,
  intro: 'Cada ficha es un concepto y el grupo al que pertenece. Usa de 2 a 4 grupos.',
  fields: [
    { key: 'label', label: 'Concepto', maxLength: 40 },
    { key: 'group', label: 'Grupo', hint: 'Escríbelo igual en todas las fichas del mismo grupo.', maxLength: 24 },
    { key: 'explanation', label: 'Explicación', optional: true, multiline: true }
  ],
  validate: (items) => {
    const count = new Set(items.map((item) => item.group)).size;
    return count < 2 || count > 4 ? `Se necesitan de 2 a 4 grupos distintos; tienes ${count}.` : null;
  }
};

export default function GameSilletaPage() {
  const editor = useGameEditor(DEFAULT_ITEMS);
  const ROUNDS = useMemo(() => toRounds(editor.content), [editor.content]);
  const intro = useGameEditor('Clasifica cada concepto para ganar flores y armar tu silleta.');
  const [feedback, setFeedback] = useState<ResultState>(null);

  const handleResult = ({ result }: { result: boolean }) => setFeedback(result ? 'success' : 'wrong');

  return (
    <GamePage
      link="/juegos/silleta"
      editor={editor}
      intro={intro}
      editorNoun="fichas"
      editorDialog={<FieldsEditor editor={editor} config={CONFIG} />}
      description={
        <>
          <p>
            Se clasifica cada concepto en su grupo y cada grupo entrega una flor para la silleta, que se siembra en
            cualquier lugar libre.
          </p>
          <p>Con la silleta llena se cambian flores de sitio: cada grupo reunido en una mancha suma puntos.</p>
        </>
      }
      correct={
        <ul>
          <li>Gana la flor del grupo.</li>
          <li>Se abre el modal de acierto.</li>
        </ul>
      }
      incorrect={
        <ul>
          <li>El concepto vuelve más adelante.</li>
          <li>Con tres grupos o más, una vez por silleta se puede descartar uno.</li>
          <li>Se abre el modal de error.</li>
        </ul>
      }
      recommendations={
        <ul>
          <li>
            <strong>Cantidad de conceptos:</strong> mínimo 4, máximo 12 por silleta.
          </li>
          <li>
            <strong>Grupos:</strong> de 2 a 4, con nombres cortos. Reparte los conceptos de forma pareja.
          </li>
          <li>
            <strong>Explicación:</strong> opcional; se muestra al acertar.
          </li>
          <li>
            <strong>Envíanoslo así:</strong>
            <pre>{`Grupos: Mamíferos, Aves
Ballena = Mamíferos
Cóndor = Aves
Explicación (opcional): ...`}</pre>
          </li>
        </ul>
      }
    >
      <Panel>
        <Panel.Section>
          <Stage center>
            <GameSilleta.Init textInit={intro.content} />
          </Stage>
        </Panel.Section>

        <Panel.Section>
          <Stage size="wide">
            <GameSilleta rounds={ROUNDS} onResult={handleResult} />
          </Stage>
        </Panel.Section>
      </Panel>

      <ResultModals
        open={feedback}
        onClose={() => setFeedback(null)}
        success="¡Ganaste una flor!"
        wrong="Ese no es su grupo. El concepto volverá más adelante."
      />
    </GamePage>
  );
}
