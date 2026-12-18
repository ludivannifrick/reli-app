import css from './rating.css?raw';
import { Rating } from './rating.js';

export default {
  use: {
    en: 'To rate a title you watched, after "Did you like it?" and the tag.',
    es: 'Para puntuar algo que viste, después de "¿Te gustó?" y la etiqueta.',
  },
  dontUse: {
    en: 'For IMDb or Rotten Tomatoes. Use scores.',
    es: 'Para IMDb o Rotten Tomatoes. Usá los puntajes.',
  },
  anatomy: [
    { part: 'legend', name: { en: 'Label', es: 'Etiqueta' }, en: 'Names the group.', es: 'Nombra el grupo.' },
    { part: 'label', name: { en: 'Option', es: 'Opción' }, en: 'Five, one emoji each.', es: 'Cinco, un emoji cada una.' },
    { part: 'span[data-off]', name: { en: 'Unselected', es: 'Sin marcar' }, en: 'Gray at 35%.', es: 'Gris al 35%.' },
    { part: '.r-rating__value', name: { en: 'Value', es: 'Valor' }, en: '"3 of 5" in text.', es: '"3 de 5" en texto.' },
  ],
  content: {
    props: [
      { name: 'label', type: 'string', en: 'Defaults to "Your rating".', es: 'Por defecto, "Tu puntaje".' },
      { name: 'emoji', type: 'string', en: 'Each person picks theirs in their profile.', es: 'Cada persona elige el suyo en el perfil.' },
      { name: 'value', type: '0 to 5', en: '0 means not rated.', es: '0 es sin puntaje.' },
    ],
    cases: ['NoRating', 'FriendEmoji', 'German'],
  },
  variants: [
    { name: 'Rating', en: 'Your own rating, editable.', es: 'Tu puntaje, editable.' },
    { name: 'RatingRead', en: 'A friend\'s rating, read only.', es: 'El puntaje de un amigo, solo lectura.' },
  ],
  variantStories: ['ReadOnly'],
  states: [
    { name: 'default', en: 'Emojis up to the value, the rest gray.', es: 'Emojis hasta el valor, el resto en gris.' },
    { name: 'hover', en: 'Sunken background on the option.', es: 'Fondo hundido en la opción.' },
    { name: 'focus', en: 'Ring on the checked emoji.', es: 'Anillo en el emoji marcado.' },
    { name: 'empty', en: 'All gray, "Not rated".', es: 'Todo gris, "Sin puntaje".' },
  ],
  stateStories: ['States'],
  css,
  a11y: {
    role: { en: 'Native radios in a `fieldset`. Read only: `role="img"`.', es: 'Radios nativos en un `fieldset`. Solo lectura: `role="img"`.' },
    keyboard: { en: 'Tab enters the group, arrows change the value.', es: 'Tab entra al grupo, las flechas cambian el valor.' },
    focus: { en: '3 px ring on the emoji.', es: 'Anillo de 3 px en el emoji.' },
    target: { en: '44 × 44 px per option.', es: '44 × 44 px por opción.' },
    screenReader: {
      en: '"Your rating, 3 of 5, radio button, checked". Read only: "4 of 5".',
      es: '"Tu puntaje, 3 de 5, botón de opción, seleccionado". Solo lectura: "4 de 5".',
    },
    contrast: [
      ['text', 'surface', 4.5],
      ['text-muted', 'surface', 4.5],
      ['text', 'surface-sunken', 4.5],
      ['focus', 'surface', 3],
    ],
  },
  do: {
    en: 'Keep the label. It says what the five options are.',
    es: 'Dejá la etiqueta. Dice qué son las cinco opciones.',
    html: (lang) => Rating({ label: lang === 'es' ? 'Tu puntaje' : 'Your rating', value: 4 }),
  },
  dont: {
    en: 'Emojis alone, with no label.',
    es: 'Emojis solos, sin etiqueta.',
    html: () => Rating({ label: '', value: 4 }),
  },
};
