import css from './field.css?raw';
import { TextField } from './field.js';

export default {
  use: { en: 'To type something: a comment, an invite code, where you watched it.', es: 'Para escribir algo: un comentario, un código de invitación, dónde la viste.' },
  dontUse: { en: 'To pick from a short list. Use chips or the segmented control.', es: 'Para elegir de una lista corta. Usá chips o el selector segmentado.' },
  anatomy: [
    { part: '.r-field__label', name: { en: 'Label', es: 'Etiqueta' }, en: 'Always visible, on top.', es: 'Siempre visible, arriba.' },
    { part: '.r-field__hint', name: { en: 'Hint', es: 'Ayuda' }, en: 'Optional, under the label.', es: 'Opcional, debajo de la etiqueta.' },
    { part: '.r-input', name: { en: 'Input', es: 'Campo' }, en: '48 px tall, 16 px text so iPhone doesn\'t zoom.', es: '48 px de alto, texto de 16 px para que el iPhone no haga zoom.' },
    { part: '.r-field__error', name: { en: 'Error', es: 'Error' }, en: 'Icon and text, under the input.', es: 'Ícono y texto, debajo del campo.' },
  ],
  content: {
    props: [
      { name: 'label', type: 'string', required: true, en: 'Short noun: "Comment".', es: 'Sustantivo corto: "Comentario".' },
      { name: 'hint', type: 'string', en: 'Only when the label isn\'t enough.', es: 'Solo si la etiqueta no alcanza.' },
      { name: 'placeholder', type: 'string', en: 'An example, never the label.', es: 'Un ejemplo, nunca la etiqueta.' },
      { name: 'error', type: 'string', en: 'What happened and how to fix it.', es: 'Qué pasó y cómo arreglarlo.' },
      { name: 'value', type: 'string', en: 'Current text.', es: 'Texto actual.' },
      { name: 'multiline', type: 'boolean', en: 'A textarea for comments.', es: 'Un textarea para comentarios.' },
      { name: 'disabled', type: 'boolean', en: 'Native `disabled`.', es: '`disabled` nativo.' },
      { name: 'type', type: 'string', en: 'Native input type. `email` opens the right keyboard on phones.', es: 'Tipo nativo del input. `email` abre el teclado correcto en el celu.' },
      { name: 'name', type: 'string', en: 'Form field name.', es: 'Nombre del campo en el formulario.' },
      { name: 'autocomplete', type: 'string', en: 'Lets the browser fill it: `email`, `username`.', es: 'Deja que el navegador lo complete: `email`, `username`.' },
      { name: 'required', type: 'boolean', en: 'Native `required`. Say it in the label only if most fields are optional.', es: '`required` nativo. Decilo en la etiqueta solo si la mayoría de los campos son opcionales.' },
    ],
    cases: ['German', 'LongError', 'LongText'],
  },
  variants: [
    { name: 'TextField', en: 'One line.', es: 'Una línea.' },
    { name: 'multiline', en: 'Comments. Grows down.', es: 'Comentarios. Crece hacia abajo.' },
    { name: 'SearchField', en: 'Pill with an icon and a hidden label. One per screen, at the top.', es: 'Píldora con ícono y etiqueta oculta. Una por pantalla, arriba.' },
  ],
  variantStories: ['WithHint', 'Search', 'SearchWithText'],
  states: [
    { name: 'default', en: 'Control border.', es: 'Borde de control.' },
    { name: 'focus', en: '3 px ring hugging the border.', es: 'Anillo de 3 px pegado al borde.' },
    { name: 'filled', en: 'Text in primary color.', es: 'Texto en color principal.' },
    { name: 'error', en: '2 px danger border, icon and message.', es: 'Borde de 2 px en danger, ícono y mensaje.' },
    { name: 'disabled', en: 'Sunken fill, dashed border.', es: 'Fondo hundido, borde punteado.' },
  ],
  stateStories: ['States'],
  css,
  a11y: {
    role: { en: 'Native `input` or `textarea` with a `label`. Search is a `form` with `role="search"`.', es: '`input` o `textarea` nativo con `label`. El buscador es un `form` con `role="search"`.' },
    keyboard: { en: 'Tab to reach. In search, the clear button is the next stop.', es: 'Tab para llegar. En el buscador, el botón de borrar es la siguiente parada.' },
    focus: { en: '3 px ring in `--color-focus`, no offset.', es: 'Anillo de 3 px en `--color-focus`, sin separación.' },
    target: { en: '48 px tall, full width.', es: '48 px de alto, ancho completo.' },
    screenReader: { en: '"Invite code, edit text, invalid. The code has 8 characters." Hint and error are linked with `aria-describedby`.', es: '"Código de invitación, campo de texto, no válido. El código tiene 8 caracteres." Ayuda y error van con `aria-describedby`.' },
    contrast: [
      ['text', 'surface', 4.5],
      ['text-muted', 'surface', 4.5],
      ['border-control', 'surface', 3],
      ['danger', 'surface', 4.5],
      ['text-muted', 'surface-sunken', 4.5],
      ['focus', 'bg', 3],
    ],
  },
  do: {
    en: 'Label on top, example in the placeholder.',
    es: 'Etiqueta arriba, ejemplo en el placeholder.',
    html: (lang) => TextField(lang === 'es' ? { label: 'La vi en', placeholder: 'Netflix, Argentina' } : { label: 'Watched on', placeholder: 'Netflix, Argentina' }),
  },
  dont: {
    en: 'The placeholder as the only label. It disappears when you type.',
    es: 'El placeholder como única etiqueta. Desaparece al escribir.',
    html: (lang) => `<input class="r-input" placeholder="${lang === 'es' ? 'La vi en' : 'Watched on'}">`,
  },
};
