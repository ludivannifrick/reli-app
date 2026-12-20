import css from './chip.css?raw';
import { Chip, ChipGroup } from './chip.js';

export default {
  use: { en: 'To filter a list by genre or platform. Several can be on.', es: 'Para filtrar una lista por género o plataforma. Puede haber varios prendidos.' },
  dontUse: { en: 'For an action. Use a button.', es: 'Para una acción. Usá un botón.' },
  anatomy: [
    { part: '.r-chips', name: { en: 'Group', es: 'Grupo' }, en: 'Wraps to the next line.', es: 'Pasa a la línea siguiente.' },
    { part: '.r-chip', name: { en: 'Chip', es: 'Chip' }, en: 'Pill, 36 px tall.', es: 'Píldora de 36 px de alto.' },
    { part: '.r-icon', name: { en: 'Check', es: 'Tilde' }, en: 'Only when selected.', es: 'Solo seleccionado.' },
    { part: 'span', name: { en: 'Label', es: 'Texto' }, en: 'Bold when selected.', es: 'Bold cuando está seleccionado.' },
  ],
  content: {
    props: [
      { name: 'label', type: 'string', required: true, en: 'A genre or platform name, as TMDB gives it.', es: 'Un género o plataforma, como lo da TMDB.' },
      { name: 'selected', type: 'boolean', en: 'On or off.', es: 'Prendido o apagado.' },
      { name: 'ChipGroup.label', type: 'string', required: true, en: 'What the group filters: "Platforms".', es: 'Qué filtra el grupo: "Plataformas".' },
      { name: 'ChipGroup.options', type: 'string[]', required: true, en: 'All the options.', es: 'Todas las opciones.' },
      { name: 'ChipGroup.selected', type: 'string[]', en: 'The ones that are on.', es: 'Las que están prendidas.' },
    ],
    cases: ['LongLabel', 'German'],
  },
  variants: [
    { name: 'Chip', en: 'A single toggle.', es: 'Un solo filtro.' },
    { name: 'ChipGroup', en: 'Filters of the same kind, with a name.', es: 'Filtros del mismo tipo, con nombre.' },
  ],
  variantStories: ['Group'],
  states: [
    { name: 'default', en: 'Border, regular text.', es: 'Borde y texto regular.' },
    { name: 'hover', en: 'Sunken background.', es: 'Fondo hundido.' },
    { name: 'focus', en: '3 px ring, 2 px away.', es: 'Anillo de 3 px, a 2 px.' },
    { name: 'selected', en: 'Selected fill, bold text and a check.', es: 'Fondo seleccionado, texto bold y tilde.' },
  ],
  stateStories: ['States'],
  css,
  a11y: {
    role: { en: '`button` with `aria-pressed`, inside `role="group"` with a name.', es: '`button` con `aria-pressed`, dentro de `role="group"` con nombre.' },
    keyboard: { en: 'Tab to each chip, Enter or Space to toggle.', es: 'Tab a cada chip, Enter o Espacio para prender o apagar.' },
    focus: { en: '3 px ring in `--color-focus`.', es: 'Anillo de 3 px en `--color-focus`.' },
    target: { en: '36 px tall, with the tap area extended to 44 px.', es: '36 px de alto, con el área táctil extendida a 44 px.' },
    screenReader: { en: '"Platforms, group. Netflix, toggle button, pressed".', es: '"Plataformas, grupo. Netflix, botón de alternancia, presionado".' },
    contrast: [
      ['text', 'bg', 4.5],
      ['border-control', 'bg', 3],
      ['text', 'surface-sunken', 4.5],
      ['text-on-selected', 'surface-selected', 4.5],
      ['focus', 'bg', 3],
    ],
  },
  do: {
    en: 'A named group of filters.',
    es: 'Un grupo de filtros con nombre.',
    html: (lang) => ChipGroup({ label: lang === 'es' ? 'Plataformas' : 'Platforms', options: ['Netflix', 'Max', 'Apple TV+'], selected: ['Netflix'] }),
  },
  dont: {
    en: 'A chip that runs an action.',
    es: 'Un chip que dispara una acción.',
    html: (lang) => Chip({ label: lang === 'es' ? 'Recomendar' : 'Recommend' }),
  },
};
