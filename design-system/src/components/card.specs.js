import css from './card.css?raw';
import badgeCss from './badge.css?raw';
import progressCss from './progress.css?raw';
import { TitleCard } from './card.js';
import { Button } from './button.js';

const severance = (lang) => ({ title: 'Severance', meta: lang === 'es' ? 'Serie · 2022 · Apple TV+' : 'Show · 2022 · Apple TV+', status: 'watching', imdb: lang === 'es' ? '8,7' : '8.7', rt: '97%', posterColor: '#8E1F2B' });

export default {
  use: {
    en: 'To show a show or movie in a list: your library, search results, a friend\'s list.',
    es: 'Para mostrar una serie o peli en una lista: tu videoteca, la búsqueda, la lista de un amigo.',
  },
  dontUse: {
    en: 'For a grid of posters. Use the poster on its own.',
    es: 'Para una grilla de pósters. Usá el póster solo.',
  },
  anatomy: [
    { part: '.r-poster', name: { en: 'Poster', es: 'Póster' }, en: '2:3. Without art, the title on a flat fill.', es: '2:3. Sin imagen, el título sobre un fondo liso.' },
    { part: '.r-card__title', name: { en: 'Title', es: 'Título' }, en: 'The only link. Its area covers the card.', es: 'El único link. Su área cubre la tarjeta.' },
    { part: '.r-card__meta', name: { en: 'Meta', es: 'Datos' }, en: 'Type, year and platform or length.', es: 'Tipo, año y plataforma o duración.' },
    { part: '.r-status', name: { en: 'Status', es: 'Estado' }, en: 'Optional.', es: 'Opcional.' },
    { part: '.r-card__foot', name: { en: 'Footer', es: 'Pie' }, en: 'Full width, under the poster.', es: 'Ancho completo, debajo del póster.' },
    { part: '.r-progress', name: { en: 'Progress', es: 'Progreso' }, en: 'Only while watching.', es: 'Solo mientras la estás viendo.' },
    { part: '.r-scores', name: { en: 'Scores', es: 'Puntajes' }, en: 'IMDb and Rotten Tomatoes, when there are any.', es: 'IMDb y Rotten Tomatoes, si hay.' },
  ],
  content: {
    props: [
      { name: 'title', type: 'string', required: true, en: 'From TMDB, in the app\'s language. Spanish uses the Latin American title.', es: 'De TMDB, en el idioma de la app. En español, el título de Latinoamérica.' },
      { name: 'meta', type: 'string', required: true, en: 'Joined with `·`.', es: 'Separados con `·`.' },
      { name: 'status', type: "'want' | 'watching' | 'watched'", en: 'Empty if it\'s not in your library.', es: 'Vacío si no está en tu videoteca.' },
      { name: 'progress', type: '{ label, value, max }', en: 'Season and episodes, only with `watching`.', es: 'Temporada y episodios, solo con `watching`.' },
      { name: 'imdb', type: 'string', en: 'Formatted for the language: 8.7 or 8,7.', es: 'Con el formato del idioma: 8,7 u 8.7.' },
      { name: 'rt', type: 'string', en: 'With %.', es: 'Con %.' },
      { name: 'poster', type: 'url', en: 'TMDB poster.', es: 'Póster de TMDB.' },
      { name: 'posterColor', type: 'color', en: 'Fill when there\'s no poster. Used here in place of real posters.', es: 'Fondo cuando no hay póster. Acá reemplaza a los pósters reales.' },
    ],
    cases: ['LongTitle', 'German', 'NoPoster', 'NoScores'],
  },
  variants: [
    { name: 'status: want', en: 'Saved for later.', es: 'Guardada para después.' },
    { name: 'status: watching', en: 'Adds progress.', es: 'Suma el progreso.' },
    { name: 'status: watched', en: 'Done.', es: 'Terminada.' },
    { name: 'no status', en: 'Search results and friends\' lists.', es: 'Búsqueda y listas de amigos.' },
  ],
  variantStories: ['Watching', 'WantToWatch', 'Watched'],
  states: [
    { name: 'default', en: 'Surface with shadow.', es: 'Superficie con sombra.' },
    { name: 'hover', en: 'Sunken background.', es: 'Fondo hundido.' },
    { name: 'focus', en: 'Ring around the whole card, from the title link.', es: 'Anillo alrededor de toda la tarjeta, desde el link del título.' },
    { name: 'empty', en: 'No poster or no scores: see edge cases.', es: 'Sin póster o sin puntajes: ver casos límite.' },
  ],
  stateStories: ['States'],
  css: css + badgeCss + progressCss,
  a11y: {
    role: { en: '`article` with an `h3` link.', es: '`article` con un link en `h3`.' },
    keyboard: { en: 'One Tab stop: the title. Enter opens the detail.', es: 'Una sola parada de Tab: el título. Enter abre el detalle.' },
    focus: { en: '3 px ring on the card, 2 px away.', es: 'Anillo de 3 px en la tarjeta, a 2 px.' },
    target: { en: 'The whole card, well over 44 px.', es: 'Toda la tarjeta, mucho más de 44 px.' },
    screenReader: {
      en: '"Severance, link, heading level 3", then meta, status, "5 of 10 episodes" and scores. The poster is hidden.',
      es: '"Severance, link, encabezado nivel 3", después datos, estado, "5 de 10 episodios" y puntajes. El póster queda oculto.',
    },
    contrast: [
      ['text', 'surface', 4.5],
      ['text-muted', 'surface', 4.5],
      ['text', 'surface-sunken', 4.5],
      ['text-muted', 'surface-sunken', 4.5],
      ['text-on-accent', 'accent', 4.5],
      ['text-on-selected', 'surface-selected', 4.5],
      ['progress', 'progress-track', 3],
      ['focus', 'bg', 3],
    ],
  },
  do: {
    en: 'One link: the title. The whole card opens the detail.',
    es: 'Un solo link: el título. Toda la tarjeta abre el detalle.',
    html: (lang) => TitleCard(severance(lang)),
  },
  dont: {
    en: 'Buttons inside the card. They compete with the card\'s own tap.',
    es: 'Botones dentro de la tarjeta. Compiten con el toque de la tarjeta.',
    html: (lang) => TitleCard(severance(lang)).replace('</div>\n</article>', `${Button({ label: lang === 'es' ? 'Recomendar' : 'Recommend', variant: 'secondary' })}</div>\n</article>`),
  },
};
