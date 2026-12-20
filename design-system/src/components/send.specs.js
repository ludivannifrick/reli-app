import css from './send.css?raw';
import { SendToFriends } from './send.js';

const ana = (lang, sent) => [{ emoji: '🍕', name: 'Ana', sent }, { emoji: '🧉', name: 'Tomi' }];
const copy = (lang) =>
  lang === 'es'
    ? { label: '¿A quién se la mandás?', sentText: 'Le mandaste <b>Severance</b> a Ana.' }
    : { label: 'Who do you send it to?', sentText: 'You sent <b>Severance</b> to Ana.' };

export default {
  use: { en: 'In a title\'s detail, to recommend it to one or more friends.', es: 'En el detalle de una serie o peli, para recomendarla a uno o más amigos.' },
  dontUse: { en: 'To log who you watched it with. Use chips.', es: 'Para anotar con quién la viste. Usá chips.' },
  anatomy: [
    { part: '.r-send__label', name: { en: 'Question', es: 'Pregunta' }, en: 'Names the group.', es: 'Nombra el grupo.' },
    { part: '.r-friend-chip', name: { en: 'Friend', es: 'Amigo' }, en: 'Their emoji and name. One tap sends.', es: 'Su emoji y su nombre. Un toque y se manda.' },
    { part: '.r-friend-chip--sent', name: { en: 'Sent', es: 'Enviado' }, en: 'Cream fill, check instead of the emoji.', es: 'Fondo crema, tilde en lugar del emoji.' },
    { part: '.r-field', name: { en: 'Note', es: 'Nota' }, en: 'Optional. Goes with the recommendation.', es: 'Opcional. Va con la recomendación.' },
    { part: '.r-send__done', name: { en: 'Confirmation', es: 'Confirmación' }, en: 'Paper plane and who got it.', es: 'Avión de papel y a quién le llegó.' },
  ],
  content: {
    props: [
      { name: 'label', type: 'string', required: true, en: 'The question: "Who do you send it to?".', es: 'La pregunta: "¿A quién se la mandás?".' },
      { name: 'friends', type: '{ emoji, name, sent }[]', required: true, en: 'Your friends, in the order of the friends list.', es: 'Tus amigos, en el orden de la lista de amigos.' },
      { name: 'noteLabel', type: 'string', en: 'Shows the note field.', es: 'Muestra el campo de nota.' },
      { name: 'sentText', type: 'html', en: 'Title in bold, then the names.', es: 'El título en bold y los nombres.' },
    ],
    cases: ['ManyFriends', 'German'],
  },
  variants: [
    { name: 'nothing sent', en: 'Before the first tap.', es: 'Antes del primer toque.' },
    { name: 'sent', en: 'Chips stay sent and the line confirms it.', es: 'Los chips quedan enviados y la línea lo confirma.' },
  ],
  variantStories: ['Sent', 'SentToTwo'],
  states: [
    { name: 'default', en: 'Border and emoji.', es: 'Borde y emoji.' },
    { name: 'hover', en: 'Sunken background.', es: 'Fondo hundido.' },
    { name: 'focus', en: '3 px ring.', es: 'Anillo de 3 px.' },
    { name: 'sending', en: 'Spinner in place of the emoji, `aria-busy`.', es: 'Spinner en lugar del emoji, `aria-busy`.' },
    { name: 'sent', en: 'Cream fill and check. Can\'t be sent twice.', es: 'Fondo crema y tilde. No se puede mandar dos veces.' },
    { name: 'error', en: 'Back to default, with a snackbar that says what failed.', es: 'Vuelve al estado normal, con un aviso que dice qué falló.' },
  ],
  stateStories: ['States'],
  css,
  a11y: {
    role: { en: '`button`s in a named group. Sent ones get `aria-disabled`. The confirmation is `role="status"`.', es: '`button`s en un grupo con nombre. Los enviados llevan `aria-disabled`. La confirmación es `role="status"`.' },
    keyboard: { en: 'Tab to each friend, Enter or Space to send.', es: 'Tab a cada amigo, Enter o Espacio para mandar.' },
    focus: { en: '3 px ring. Sent chips keep focus, so nothing jumps.', es: 'Anillo de 3 px. Los enviados mantienen el foco, así nada salta.' },
    target: { en: '44 px tall.', es: '44 px de alto.' },
    screenReader: { en: '"Ana, button". After sending: "You sent Severance to Ana", read once.', es: '"Ana, botón". Al mandar: "Le mandaste Severance a Ana", una vez.' },
    contrast: [
      ['text', 'surface', 4.5],
      ['border-control', 'surface', 3],
      ['text-on-accent', 'accent', 4.5],
      ['primary', 'surface', 3],
      ['focus', 'surface', 3],
    ],
  },
  do: { en: 'The chip stays sent and one line confirms it.', es: 'El chip queda enviado y una línea lo confirma.', html: (lang) => SendToFriends({ ...copy(lang), friends: ana(lang, true) }) },
  dont: {
    en: 'Color alone to say it was sent.',
    es: 'Solo color para decir que se mandó.',
    html: (lang) => SendToFriends({ label: copy(lang).label, friends: ana(lang, false) }).replace('class="r-friend-chip"', 'class="r-friend-chip" style="background:var(--color-accent);border-color:var(--color-accent)"'),
  },
};
