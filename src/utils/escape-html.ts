/** Para mostrar como texto lo que alguien escribió, en los componentes que lo insertan como HTML. */
export const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
