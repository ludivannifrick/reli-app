import css from './segmented.css?raw';
import { Segmented } from './segmented.js';

const type = (lang) => (lang === 'es' ? { label: 'Tipo', options: ['Todo', 'Series', 'Pelis'], value: 'Series' } : { label: 'Type', options: ['All', 'Shows', 'Movies'], value: 'Shows' });

export default {
  use: { en: 'To switch a view between 2 to 4 options: all, shows, movies.', es: 'Para cambiar la vista entre 2 a 4 opciones: todo, series, pelis.' },
  dontUse: { en: 'For filters that add up. Use chips.', es: 'Para filtros que se suman. Usá chips.' },
  anatomy: [
    { part: '.r-segmented', name: { en: 'Track', es: 'Riel' }, en: 'Sunken background.', es: 'Fondo hundido.' },
    { part: 'button', name: { en: 'Segment', es: 'Segmento' }, en: 'Equal widths.', es: 'Todos del mismo ancho.' },
    { part: "[aria-pressed='true']", name: { en: 'Selected', es: 'Seleccionado' }, en: 'Only one at a time.', es: 'Uno solo a la vez.' },
  ],
  content: {
    props: [
      { name: 'label', type: 'string', required: true, en: 'What it switches: "Type". Read by screen readers.', es: 'Qué cambia: "Tipo". Lo lee el lector de pantalla.' },
      { name: 'options', type: 'string[]', required: true, en: '2 to 4, short.', es: 'De 2 a 4, cortas.' },
      { name: 'value', type: 'string', required: true, en: 'The selected option.', es: 'La opción elegida.' },
    ],
    cases: ['German', 'FourOptions'],
  },
  variants: [
    { name: 'Segmented', en: 'Full width, in toolbars.', es: 'Ancho completo, en barras de filtros.' },
    { name: 'LanguageSwitch', en: 'Compact, with codes. See Language switch.', es: 'Compacto, con códigos. Ver Language switch.' },
  ],
  variantStories: ['Statuses'],
  states: [
    { name: 'default', en: 'Secondary text.', es: 'Texto secundario.' },
    { name: 'hover', en: 'Text turns primary.', es: 'El texto pasa a principal.' },
    { name: 'focus', en: '3 px ring on the segment.', es: 'Anillo de 3 px en el segmento.' },
    { name: 'selected', en: 'Selected fill and bold text.', es: 'Fondo seleccionado y texto bold.' },
  ],
  stateStories: ['States'],
  css,
  a11y: {
    role: { en: '`button`s with `aria-pressed` in a named `role="group"`.', es: '`button`s con `aria-pressed` en un `role="group"` con nombre.' },
    keyboard: { en: 'Tab to each segment, Enter or Space to pick.', es: 'Tab a cada segmento, Enter o Espacio para elegir.' },
    focus: { en: '3 px ring in `--color-focus`.', es: 'Anillo de 3 px en `--color-focus`.' },
    target: { en: '44 px tall.', es: '44 px de alto.' },
    screenReader: { en: '"Type, group. Shows, toggle button, pressed".', es: '"Tipo, grupo. Series, botón de alternancia, presionado".' },
    contrast: [
      ['text-muted', 'surface-sunken', 4.5],
      ['text', 'surface-sunken', 4.5],
      ['text-on-selected', 'surface-selected', 4.5],
      ['focus', 'bg', 3],
    ],
  },
  do: { en: 'Short options that rule each other out.', es: 'Opciones cortas que se excluyen.', html: (lang) => Segmented(type(lang)) },
  dont: {
    en: 'More than 4 options. Use chips.',
    es: 'Más de 4 opciones. Usá chips.',
    html: (lang) => Segmented({ label: 'Platform', options: ['Netflix', 'Max', 'Disney+', 'Prime', 'Apple TV+', 'Mubi'], value: 'Netflix' }),
  },
};
