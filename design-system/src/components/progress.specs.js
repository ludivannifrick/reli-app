import css from './progress.css?raw';
import { Progress } from './progress.js';

export default {
  use: { en: 'To show where you are in a season.', es: 'Para mostrar por dónde vas en una temporada.' },
  dontUse: { en: 'While something loads. Use the button\'s loading state.', es: 'Mientras algo carga. Usá el estado de carga del botón.' },
  anatomy: [
    { part: '.r-progress__label', name: { en: 'Label', es: 'Etiqueta' }, en: 'Season on the left, "5 of 10" on the right.', es: 'Temporada a la izquierda, "5 de 10" a la derecha.' },
    { part: '.r-progress__track', name: { en: 'Track', es: 'Pista' }, en: '6 px tall.', es: '6 px de alto.' },
    { part: '.r-progress__fill', name: { en: 'Fill', es: 'Relleno' }, en: 'Grows with the episodes watched.', es: 'Crece con los episodios vistos.' },
  ],
  content: {
    props: [
      { name: 'label', type: 'string', required: true, en: 'The season: "Season 2".', es: 'La temporada: "Temporada 2".' },
      { name: 'value', type: 'number', required: true, en: 'Episodes watched.', es: 'Episodios vistos.' },
      { name: 'max', type: 'number', required: true, en: 'Episodes already out in the season.', es: 'Episodios ya estrenados de la temporada.' },
    ],
    cases: ['NotStarted', 'LongSeason', 'German'],
  },
  variants: [{ name: 'Progress', en: 'One size. Inside the title card or on its own.', es: 'Un solo tamaño. Dentro de la tarjeta o suelto.' }],
  variantStories: ['Default'],
  states: [
    { name: 'empty', en: 'Track only, "0 of 10".', es: 'Solo la pista, "0 de 10".' },
    { name: 'in progress', en: 'Partial fill.', es: 'Relleno parcial.' },
    { name: 'complete', en: 'Full fill.', es: 'Relleno completo.' },
  ],
  stateStories: ['States'],
  css,
  a11y: {
    role: { en: '`progressbar` with min, max and value.', es: '`progressbar` con mínimo, máximo y valor.' },
    keyboard: { en: 'Not focusable.', es: 'No recibe foco.' },
    focus: { en: 'None.', es: 'Ninguno.' },
    target: { en: 'Not interactive.', es: 'No es interactivo.' },
    screenReader: { en: '"Season 2, 5 of 10 episodes", not a percentage.', es: '"Temporada 2, 5 de 10 episodios", no un porcentaje.' },
    contrast: [
      ['progress', 'progress-track', 3],
      ['progress', 'surface', 3],
      ['text-muted', 'surface', 4.5],
    ],
  },
  do: { en: 'Write the count next to the bar.', es: 'Escribí la cuenta al lado de la barra.', html: (lang) => Progress({ label: lang === 'es' ? 'Temporada 2' : 'Season 2', value: 5, max: 10 }) },
  dont: {
    en: 'The bar alone.',
    es: 'La barra sola.',
    html: () => '<div class="r-progress"><div class="r-progress__track"><div class="r-progress__fill" style="width:50%"></div></div></div>',
  },
};
