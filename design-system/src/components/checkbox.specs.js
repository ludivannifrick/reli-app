import css from './checkbox.css?raw';
import { Checkbox } from './checkbox.js';

export default {
  use: { en: 'For one optional yes: "You can write to me for a chat". Starts unticked.', es: 'Para un sí opcional: "Podés escribirme para charlar". Arranca sin marcar.' },
  dontUse: { en: 'To pick between options. Use chips or the segmented control.', es: 'Para elegir entre opciones. Usá chips o el selector segmentado.' },
  anatomy: [
    { part: '.r-check', name: { en: 'Row', es: 'Fila' }, en: 'A label, so the whole row is the tap target.', es: 'Un label, así toda la fila se puede tocar.' },
    { part: '.r-check__input', name: { en: 'Input', es: 'Input' }, en: 'Native checkbox, invisible, over the row.', es: 'Checkbox nativo, invisible, sobre la fila.' },
    { part: '.r-check__box', name: { en: 'Box', es: 'Caja' }, en: '24 px, check icon when ticked.', es: '24 px, ícono de check al marcar.' },
    { part: '.r-check__label', name: { en: 'Label', es: 'Etiqueta' }, en: 'Says what yes means.', es: 'Dice qué significa el sí.' },
    { part: '.r-check__hint', name: { en: 'Hint', es: 'Ayuda' }, en: 'Optional, under the label.', es: 'Opcional, debajo de la etiqueta.' },
  ],
  content: {
    props: [
      { name: 'label', type: 'string', required: true, en: 'A statement the person agrees to, not a question: "You can write to me".', es: 'Una frase con la que la persona está de acuerdo, no una pregunta: "Podés escribirme".' },
      { name: 'hint', type: 'string', en: 'Only when the label isn\'t enough.', es: 'Solo si la etiqueta no alcanza.' },
      { name: 'checked', type: 'boolean', en: 'Never true by default for consent.', es: 'Nunca en true de entrada si es un consentimiento.' },
      { name: 'disabled', type: 'boolean', en: 'Native `disabled`.', es: '`disabled` nativo.' },
      { name: 'name', type: 'string', en: 'Form field name.', es: 'Nombre del campo en el formulario.' },
    ],
    cases: ['German', 'LongLabel'],
  },
  variants: [
    { name: 'Checkbox', en: 'Label only.', es: 'Solo etiqueta.' },
    { name: 'hint', en: 'With a line of help under the label.', es: 'Con una línea de ayuda debajo de la etiqueta.' },
  ],
  variantStories: ['Checked', 'WithHint'],
  states: [
    { name: 'default', en: 'Empty box, control border.', es: 'Caja vacía, borde de control.' },
    { name: 'hover', en: 'Sunken row background.', es: 'Fondo de la fila hundido.' },
    { name: 'focus', en: '3 px ring around the row.', es: 'Anillo de 3 px alrededor de la fila.' },
    { name: 'checked', en: 'Filled box, check icon and bold label.', es: 'Caja llena, ícono de check y etiqueta en bold.' },
    { name: 'disabled', en: 'Sunken fill, dashed border, muted label.', es: 'Fondo hundido, borde punteado, etiqueta apagada.' },
  ],
  stateStories: ['States'],
  css,
  a11y: {
    role: { en: 'Native `input type="checkbox"` inside its `label`.', es: '`input type="checkbox"` nativo dentro de su `label`.' },
    keyboard: { en: 'Tab to reach, Space to tick.', es: 'Tab para llegar, Espacio para marcar.' },
    focus: { en: '3 px ring in `--color-focus` around the row.', es: 'Anillo de 3 px en `--color-focus` alrededor de la fila.' },
    target: { en: 'The whole row, 48 px tall at least.', es: 'Toda la fila, 48 px de alto como mínimo.' },
    screenReader: { en: '"You can write to me for a 15 minute chat, checkbox, not checked. Optional."', es: '"Podés escribirme para charlar 15 minutos, casilla, no marcada. Opcional."' },
    contrast: [
      ['text', 'surface', 4.5],
      ['text-muted', 'surface', 4.5],
      ['border-control', 'surface', 3],
      ['text-on-selected', 'surface-selected', 4.5],
      ['focus', 'bg', 3],
    ],
  },
  do: {
    en: 'A statement, unticked.',
    es: 'Una afirmación, sin marcar.',
    html: (lang) => Checkbox({ label: lang === 'es' ? 'Podés escribirme para charlar 15 minutos' : 'You can write to me for a 15 minute chat' }),
  },
  dont: {
    en: 'A question with a pre-ticked box.',
    es: 'Una pregunta con la caja ya marcada.',
    html: (lang) => Checkbox({ label: lang === 'es' ? '¿Te podemos escribir?' : 'Can we write to you?', checked: true }),
  },
};
