import css from './empty.css?raw';
import { EmptyState } from './empty.js';

const lib = (lang) =>
  lang === 'es'
    ? { voice: 'Acá no hay nada… todavía.', title: 'Tu videoteca está vacía', text: 'Buscá una serie o peli que hayas visto y guardala.', action: 'Buscar' }
    : { voice: 'Nothing here… yet.', title: 'Your library is empty', text: 'Find a show or movie you watched and save it.', action: 'Search' };

export default {
  use: { en: 'When a list has nothing in it yet.', es: 'Cuando una lista todavía no tiene nada.' },
  dontUse: { en: 'For an error. Write it next to where it happened.', es: 'Para un error. Escribilo al lado de donde pasó.' },
  anatomy: [
    { part: 'img', name: { en: 'Reli', es: 'Reli' }, en: 'Decorative, centered.', es: 'Decorativo, centrado.' },
    { part: '.r-voice', name: { en: 'Bubble', es: 'Burbuja' }, en: 'Optional. Reli\'s voice, above the bear, tail down.', es: 'Opcional. La voz de Reli, arriba del oso, con la cola hacia abajo.' },
    { part: '.r-empty__title', name: { en: 'Title', es: 'Título' }, en: 'What\'s going on.', es: 'Qué pasa.' },
    { part: '.r-empty__text', name: { en: 'Text', es: 'Texto' }, en: 'What to do.', es: 'Qué hacer.' },
    { part: '.r-button', name: { en: 'Action', es: 'Acción' }, en: 'Optional. The next step.', es: 'Opcional. El paso siguiente.' },
  ],
  content: {
    props: [
      { name: 'title', type: 'string', required: true, en: 'One line.', es: 'Una línea.' },
      { name: 'text', type: 'string', required: true, en: 'One sentence.', es: 'Una frase.' },
      { name: 'voice', type: 'string', en: 'Reli\'s line. Personality, not information.', es: 'Lo que dice Reli. Personalidad, no información.' },
      { name: 'action', type: 'string', en: 'Button label.', es: 'Texto del botón.' },
      { name: 'art', type: 'url', en: 'Defaults to Reli peeking.', es: 'Por defecto, Reli asomado.' },
    ],
    cases: ['NoVoice', 'German'],
  },
  variants: [
    { name: 'with action', en: 'When there\'s a clear next step.', es: 'Cuando hay un paso siguiente claro.' },
    { name: 'without action', en: 'When the next step is somewhere else.', es: 'Cuando el paso siguiente está en otro lado.' },
  ],
  variantStories: ['Library', 'Friends'],
  states: [{ name: 'default', en: 'Static. The button has its own states.', es: 'Fijo. El botón tiene sus propios estados.' }],
  css,
  a11y: {
    role: { en: '`section` with an `h2`. The image has `alt=""`.', es: '`section` con un `h2`. La imagen lleva `alt=""`.' },
    keyboard: { en: 'Only the button is focusable.', es: 'Solo el botón recibe foco.' },
    focus: { en: 'The button\'s ring.', es: 'El anillo del botón.' },
    target: { en: 'Button, 48 px tall.', es: 'Botón de 48 px de alto.' },
    screenReader: { en: 'Bubble, title, text, then "Search, button".', es: 'Burbuja, título, texto y después "Buscar, botón".' },
    contrast: [
      ['text-on-accent', 'accent', 4.5],
      ['text', 'surface', 4.5],
      ['text-muted', 'surface', 4.5],
    ],
  },
  do: { en: 'Title and text say it all. The bubble adds fun.', es: 'Título y texto lo dicen todo. La burbuja suma onda.', html: (lang) => EmptyState(lib(lang)) },
  dont: {
    en: 'The information only in the bubble.',
    es: 'La información solo en la burbuja.',
    html: (lang) => EmptyState({ ...lib(lang), voice: lang === 'es' ? 'Buscá una serie y guardala.' : 'Search a show and save it.', title: '', text: '', action: '' }).replace('<h2 class="r-empty__title"></h2>', '').replace('<p class="r-empty__text"></p>', ''),
  },
};
