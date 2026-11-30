import { useId, useState } from 'react';

import { Button, Modal } from '@/components/ui';
import type { GameEditor } from '@/hooks';

import css from './game-editor.module.css';

/** Con textos más largos, en celular el título de algunos juegos se monta sobre la decoración. */
const MAX_LENGTH = 100;

interface Props {
  /** El texto de la pantalla de inicio: `useGameEditor('Texto original')`. */
  intro: GameEditor<string>;
}

const IntroForm: React.FC<Props> = ({ intro }) => {
  const id = useId();
  const [draft, setDraft] = useState(intro.content);
  // Un juego cuyo texto original ya es más largo tiene espacio para ese largo.
  const maxLength = Math.max(MAX_LENGTH, intro.defaults.length);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const next = draft.replace(/\s+/g, ' ').trim();

    if (!next || next === intro.defaults) intro.reset();
    else intro.apply(next);
  };

  return (
    <form className={css.form} onSubmit={handleSubmit}>
      <div className={css.intro}>
        <h2 className={css.title}>Texto de inicio</h2>
        <p>Es el mensaje que lee el estudiante antes de empezar a jugar.</p>
      </div>

      <div className={css.field}>
        <label htmlFor={id} className={css.label}>
          Mensaje
        </label>
        <textarea
          id={id}
          className={css.control}
          rows={4}
          maxLength={maxLength}
          aria-describedby={`${id}-hint`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <span id={`${id}-hint`} className={css.hint}>
          {draft.length} de {maxLength} caracteres. Si lo dejas vacío, vuelve el texto original.
        </span>
      </div>

      <div className={css.footer}>
        <Button label="Ver en el juego" type="submit" />
        <Button label="Cancelar" variant="outline" onClick={intro.close} />
        {intro.customized && <Button label="Volver al texto original" variant="outline" onClick={intro.reset} />}
      </div>
    </form>
  );
};

/** Ventana para cambiar el texto de la pantalla de inicio del juego. */
export const IntroEditor: React.FC<Props> = ({ intro }) => (
  <Modal isOpen={intro.isOpen} onClose={intro.close} size="md" addClass={css.modal}>
    <div>{intro.isOpen && <IntroForm intro={intro} />}</div>
  </Modal>
);
