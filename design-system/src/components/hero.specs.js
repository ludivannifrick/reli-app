import css from './hero.css?raw';
import { Hero } from './hero.js';

const copy = (lang) =>
  lang === 'es'
    ? { title: '¿Qué <em>vemos</em> hoy?', text: 'Tus amigos te dejaron 3 recomendaciones nuevas.', action: 'Buscar' }
    : { title: 'What are we <em>watching</em> today?', text: 'Your friends left you 3 new recommendations.', action: 'Search' };

export default {
  use: { en: 'Once, at the top of the home screen.', es: 'Una vez, arriba de la pantalla de inicio.' },
  dontUse: { en: 'Inside lists or to explain something. Use the empty state.', es: 'Dentro de listas o para explicar algo. Usá el estado vacío.' },
  anatomy: [
    { part: 'h1', name: { en: 'Title', es: 'Título' }, en: 'One accent word in `<em>`, in red, no italics.', es: 'Una palabra de acento en `<em>`, en rojo, sin itálica.' },
    { part: '.r-hero__text', name: { en: 'Text', es: 'Texto' }, en: 'One sentence.', es: 'Una frase.' },
    { part: '.r-button', name: { en: 'Action', es: 'Acción' }, en: 'Optional.', es: 'Opcional.' },
    { part: '.r-hero__art', name: { en: 'Reli', es: 'Reli' }, en: 'Decorative, bottom right.', es: 'Decorativo, abajo a la derecha.' },
    { part: '.r-rings', name: { en: 'Rings', es: 'Aros' }, en: 'Optional, top right corner.', es: 'Opcionales, en la esquina de arriba a la derecha.' },
  ],
  content: {
    props: [
      { name: 'title', type: 'html', required: true, en: 'Short question or greeting. One `<em>` word.', es: 'Pregunta o saludo corto. Una palabra en `<em>`.' },
      { name: 'text', type: 'string', required: true, en: 'What\'s new.', es: 'Qué hay de nuevo.' },
      { name: 'action', type: 'string', en: 'Button label.', es: 'Texto del botón.' },
      { name: 'art', type: 'url', en: 'Defaults to Reli with popcorn. Empty to hide.', es: 'Por defecto, Reli con pochoclo. Vacío para ocultarlo.' },
      { name: 'rings', type: 'boolean', en: 'Decorative rings.', es: 'Aros decorativos.' },
      { name: 'tint', type: "'butter' | 'red' | 'green'", en: 'Colored background.', es: 'Fondo de color.' },
    ],
    cases: ['German', 'NoAction'],
  },
  variants: [
    { name: 'no tint', en: 'Default.', es: 'Por defecto.' },
    { name: 'tint: red', en: 'A section title.', es: 'El título de una sección.' },
    { name: 'tint: green', en: 'Something went well.', es: 'Algo salió bien.' },
    { name: 'tint: butter', en: 'A warm welcome.', es: 'Una bienvenida cálida.' },
  ],
  variantStories: ['RedTint', 'GreenTint', 'ButterTint'],
  states: [{ name: 'default', en: 'Static. The button has its own states.', es: 'Fijo. El botón tiene sus propios estados.' }],
  css,
  a11y: {
    role: { en: '`section` with the screen\'s `h1`. Art and rings are decorative.', es: '`section` con el `h1` de la pantalla. Ilustración y aros son decorativos.' },
    keyboard: { en: 'Only the button is focusable.', es: 'Solo el botón recibe foco.' },
    focus: { en: 'The button\'s ring.', es: 'El anillo del botón.' },
    target: { en: 'Button, 48 px tall.', es: 'Botón de 48 px de alto.' },
    screenReader: { en: '"What are we watching today?, heading level 1", text, button.', es: '"¿Qué vemos hoy?, encabezado nivel 1", texto, botón.' },
    contrast: [
      ['text', 'surface', 4.5],
      ['text-muted', 'surface', 4.5],
      ['primary', 'surface', 3],
      ['text', 'tint-red', 4.5],
      ['text-muted', 'tint-red', 4.5],
      ['primary', 'tint-red', 3],
      ['text', 'tint-green', 4.5],
      ['primary', 'tint-green', 3],
      ['text', 'tint-butter', 4.5],
      ['primary', 'tint-butter', 3],
    ],
  },
  do: { en: 'One accent word.', es: 'Una palabra de acento.', html: (lang) => Hero({ ...copy(lang), art: '' }) },
  dont: {
    en: 'Two accent words, or the whole title in red.',
    es: 'Dos palabras de acento, o todo el título en rojo.',
    html: (lang) => Hero({ ...copy(lang), art: '', title: lang === 'es' ? '<em>¿Qué vemos hoy?</em>' : '<em>What are we watching today?</em>' }),
  },
};
