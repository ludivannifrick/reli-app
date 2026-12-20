import css from './nav.css?raw';
import { BottomNav } from './nav.js';

export default {
  use: { en: 'To move between My library, For you and Friends. Always at the bottom.', es: 'Para moverse entre Mi videoteca, Para vos y Amigos. Siempre abajo.' },
  dontUse: { en: 'For actions or filters. Use buttons or chips.', es: 'Para acciones o filtros. Usá botones o chips.' },
  anatomy: [
    { part: '.r-nav', name: { en: 'Bar', es: 'Barra' }, en: 'Respects the iPhone safe area.', es: 'Respeta el área segura del iPhone.' },
    { part: 'a', name: { en: 'Tab', es: 'Pestaña' }, en: 'Icon and text, never icon only.', es: 'Ícono y texto, nunca solo ícono.' },
    { part: '.r-nav__icon', name: { en: 'Icon', es: 'Ícono' }, en: 'Lucide: clapperboard, thumbs up, users.', es: 'Lucide: claqueta, pulgar arriba, usuarios.' },
  ],
  content: {
    props: [{ name: 'current', type: "'library' | 'foryou' | 'friends'", required: true, en: 'The section on screen.', es: 'La sección que se ve.' }],
    cases: ['German', 'NarrowScreen'],
  },
  variants: [{ name: 'BottomNav', en: 'Three tabs. The labels come from `i18n.js`.', es: 'Tres pestañas. Los textos salen de `i18n.js`.' }],
  variantStories: ['ForYou'],
  states: [
    { name: 'default', en: 'Secondary text.', es: 'Texto secundario.' },
    { name: 'hover', en: 'Sunken background.', es: 'Fondo hundido.' },
    { name: 'focus', en: '3 px ring on the tab.', es: 'Anillo de 3 px en la pestaña.' },
    { name: 'current', en: 'Bold text and a filled pill behind the icon.', es: 'Texto bold y una píldora llena detrás del ícono.' },
  ],
  stateStories: ['States'],
  css,
  a11y: {
    role: { en: '`nav` named "Main", with links. The current one has `aria-current="page"`.', es: '`nav` llamado "Principal", con links. El actual lleva `aria-current="page"`.' },
    keyboard: { en: 'Tab between tabs, Enter to go.', es: 'Tab entre pestañas, Enter para ir.' },
    focus: { en: '3 px ring in `--color-focus`.', es: 'Anillo de 3 px en `--color-focus`.' },
    target: { en: '56 px tall, a third of the width each.', es: '56 px de alto, un tercio del ancho cada una.' },
    screenReader: { en: '"Main, navigation. My library, link, current page".', es: '"Principal, navegación. Mi videoteca, link, página actual".' },
    contrast: [
      ['text-muted', 'surface', 4.5],
      ['text', 'surface', 4.5],
      ['text-on-accent', 'accent', 4.5],
      ['text-muted', 'surface-sunken', 4.5],
      ['focus', 'surface', 3],
    ],
  },
  do: { en: 'Icon and text on every tab.', es: 'Ícono y texto en cada pestaña.', html: () => BottomNav({ current: 'library' }) },
  dont: {
    en: 'Icons alone.',
    es: 'Íconos solos.',
    html: () => BottomNav({ current: 'library' }).replace(/<\/span>[^<]+<\/a>/g, '</span></a>'),
  },
};
