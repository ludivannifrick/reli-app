import css from './badge.css?raw';
import { StatusBadge, Scores } from './badge.js';

export default {
  use: { en: 'To show where a title is in your library, and what IMDb and Rotten Tomatoes say.', es: 'Para mostrar en qué estado está algo en tu videoteca, y qué dicen IMDb y Rotten Tomatoes.' },
  dontUse: { en: 'For your own rating. Use personal rating.', es: 'Para tu puntaje. Usá el puntaje personal.' },
  anatomy: [
    { part: '.r-status', name: { en: 'Status', es: 'Estado' }, en: 'Pill with icon and word.', es: 'Píldora con ícono y palabra.' },
    { part: '.r-icon', name: { en: 'Icon', es: 'Ícono' }, en: 'Bookmark, play or check.', es: 'Marcador, play o tilde.' },
    { part: '.r-score', name: { en: 'Score', es: 'Puntaje' }, en: 'Source name and value.', es: 'Nombre de la fuente y valor.' },
  ],
  content: {
    props: [
      { name: 'status', type: "'want' | 'watching' | 'watched'", required: true, en: 'Text comes from `i18n.js`.', es: 'El texto sale de `i18n.js`.' },
      { name: 'imdb', type: 'string', en: 'Formatted for the language. Empty hides it.', es: 'Con el formato del idioma. Vacío lo oculta.' },
      { name: 'rt', type: 'string', en: 'With %. Empty hides it.', es: 'Con %. Vacío lo oculta.' },
    ],
    cases: ['German', 'OnlyImdb'],
  },
  variants: [
    { name: 'want', en: 'Bookmark on sunken.', es: 'Marcador sobre hundido.' },
    { name: 'watching', en: 'Play on cream.', es: 'Play sobre crema.' },
    { name: 'watched', en: 'Check on selected.', es: 'Tilde sobre seleccionado.' },
    { name: 'Scores', en: 'One or both sources.', es: 'Una o las dos fuentes.' },
  ],
  variantStories: ['All', 'ScoreList'],
  states: [{ name: 'default', en: 'Static. Not interactive.', es: 'Fijo. No es interactivo.' }],
  css,
  a11y: {
    role: { en: 'Plain text. Icons are hidden.', es: 'Texto. Los íconos quedan ocultos.' },
    keyboard: { en: 'Not focusable.', es: 'No recibe foco.' },
    focus: { en: 'None.', es: 'Ninguno.' },
    target: { en: 'Not interactive.', es: 'No es interactivo.' },
    screenReader: { en: '"Watching", "IMDb 8.7", "Rotten Tomatoes 97%".', es: '"Viendo", "IMDb 8,7", "Rotten Tomatoes 97%".' },
    contrast: [
      ['text', 'surface-sunken', 4.5],
      ['text-on-accent', 'accent', 4.5],
      ['text-on-selected', 'surface-selected', 4.5],
      ['text', 'surface', 4.5],
      ['text-muted', 'surface', 4.5],
    ],
  },
  do: { en: 'The source written out.', es: 'La fuente escrita.', html: (lang) => Scores({ imdb: lang === 'es' ? '8,7' : '8.7', rt: '97%' }) },
  dont: {
    en: 'Logos or colors alone.',
    es: 'Logos o colores solos.',
    html: () => '<div class="r-scores"><span class="r-score">⭐ <b>8.7</b></span><span class="r-score">🍅 <b>97%</b></span></div>',
  },
};
