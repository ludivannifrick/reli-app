import css from './disclosure.css?raw';
import { Disclosure } from './disclosure.js';

const label = (lang) => (lang === 'es' ? 'Agregar a alguien que ya está en Reli' : 'Add someone already on Reli');
const body = '<p style="margin:0">…</p>';

export default {
  use: { en: 'For a secondary task that most people skip, like adding a friend by username.', es: 'Para una tarea secundaria que casi nadie usa, como agregar a un amigo por usuario.' },
  dontUse: { en: 'For the main action of a screen. Use a Button.', es: 'Para la acción principal de una pantalla. Usá un Button.' },
  anatomy: [
    { part: '.r-disclosure', name: { en: 'Panel', es: 'Panel' }, en: 'Native `details`, surface and shadow like a card.', es: '`details` nativo, fondo y sombra como una tarjeta.' },
    { part: '.r-disclosure__summary', name: { en: 'Row', es: 'Fila' }, en: 'The label. The whole row opens and closes.', es: 'El texto. Toda la fila abre y cierra.' },
    { part: '.r-disclosure__chevron', name: { en: 'Chevron', es: 'Chevron' }, en: 'Lucide chevron-down on the right. Turns up when open. Replaces the browser\'s triangle.', es: 'Chevron-down de Lucide a la derecha. Gira hacia arriba al abrir. Reemplaza el triangulito del navegador.' },
    { part: '.r-disclosure__body', name: { en: 'Content', es: 'Contenido' }, en: 'Anything, 12 px apart.', es: 'Cualquier cosa, con 12 px entre elementos.' },
  ],
  content: {
    props: [
      { name: 'label', type: 'string', required: true, en: 'Says what\'s inside, as an action.', es: 'Dice qué hay adentro, como una acción.' },
      { name: 'content', type: 'html', en: 'What shows when open.', es: 'Lo que se ve al abrir.' },
      { name: 'open', type: 'boolean', en: 'Starts open.', es: 'Arranca abierto.' },
    ],
    cases: ['LongLabel', 'German'],
  },
  variants: [
    { name: 'closed', en: 'Default. The task waits until someone asks for it.', es: 'Por defecto. La tarea espera a que alguien la pida.' },
    { name: 'open', en: 'When the person was already using it, so it stays open after a render.', es: 'Cuando la persona ya lo estaba usando, así queda abierto después de redibujar.' },
  ],
  variantStories: ['Closed', 'Open'],
  states: [
    { name: 'closed', en: 'Chevron down, muted.', es: 'Chevron hacia abajo, apagado.' },
    { name: 'hover', en: 'Chevron in text color.', es: 'Chevron en color de texto.' },
    { name: 'focus', en: '3 px ring around the row.', es: 'Anillo de 3 px alrededor de la fila.' },
    { name: 'open', en: 'Chevron turns up, content shows.', es: 'El chevron gira hacia arriba y aparece el contenido.' },
  ],
  stateStories: ['States'],
  css,
  a11y: {
    role: { en: 'Native `details` and `summary`: the browser announces it as expandable.', es: '`details` y `summary` nativos: el navegador lo anuncia como desplegable.' },
    keyboard: { en: 'Tab to the row, Enter or Space to open and close.', es: 'Tab a la fila, Enter o Espacio para abrir y cerrar.' },
    focus: { en: '3 px ring on the row.', es: 'Anillo de 3 px en la fila.' },
    target: { en: 'Full width, 44 px tall.', es: 'Todo el ancho, 44 px de alto.' },
    screenReader: { en: '"Add someone already on Reli, collapsed". The chevron is hidden.', es: '"Agregar a alguien que ya está en Reli, contraído". El chevron queda oculto.' },
    contrast: [
      ['text', 'surface', 4.5],
      ['text-muted', 'surface', 3],
      ['focus', 'surface', 3],
    ],
  },
  do: { en: 'A chevron on the right that turns when it opens.', es: 'Un chevron a la derecha que gira al abrir.', html: (lang) => Disclosure({ label: label(lang), content: body }) },
  dont: {
    en: 'The browser\'s triangle. It looks unfinished and doesn\'t match the icons.',
    es: 'El triangulito del navegador. Se ve sin terminar y no combina con los íconos.',
    html: (lang) => `<details style="padding:12px 16px;border-radius:16px;background:var(--color-surface)"><summary style="font-weight:700;font-size:var(--font-size-small)">${label(lang)}</summary></details>`,
  },
};
