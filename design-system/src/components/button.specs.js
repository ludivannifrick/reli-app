import css from './button.css?raw';
import { Button } from './button.js';

const pair = (a, b) => `<div style="display:flex;gap:8px;flex-wrap:wrap">${a}${b}</div>`;

export default {
  use: {
    en: 'For an action on this screen: save, recommend, send.',
    es: 'Para una acción en esta pantalla: guardar, recomendar, mandar.',
  },
  dontUse: {
    en: 'To pick one option of several. Use chips or the segmented control.',
    es: 'Para elegir una opción entre varias. Usá chips o el selector segmentado.',
  },
  anatomy: [
    { part: '.r-button', name: { en: 'Container', es: 'Contenedor' }, en: '48 px tall, 52 px in `lg`.', es: '48 px de alto, 52 px en `lg`.' },
    { part: '.r-icon', name: { en: 'Icon', es: 'Ícono' }, en: 'Optional, before the label. Lucide.', es: 'Opcional, antes del texto. Lucide.' },
    { part: 'span', name: { en: 'Label', es: 'Texto' }, en: 'Bold, one line when it fits.', es: 'Bold, en una línea si entra.' },
    { part: '.r-spinner', name: { en: 'Spinner', es: 'Spinner' }, en: 'Takes the icon\'s place while loading.', es: 'Ocupa el lugar del ícono mientras carga.' },
  ],
  content: {
    props: [
      { name: 'label', type: 'string', required: true, en: 'A verb, sentence case: "Add to my library", not "ADD".', es: 'Un verbo, tipo oración: "Agregar a mi videoteca", no "AGREGAR".' },
      { name: 'variant', type: "'primary' | 'secondary' | 'ghost'", en: 'See variants.', es: 'Ver variantes.' },
      { name: 'size', type: "'md' | 'lg'", en: '`lg` for the main action at the bottom of a form.', es: '`lg` para la acción principal al pie de un formulario.' },
      { name: 'full', type: 'boolean', en: 'Full width.', es: 'Ancho completo.' },
      { name: 'iconName', type: 'string', en: 'From `icons.js`.', es: 'De `icons.js`.' },
      { name: 'disabled', type: 'boolean', en: 'Native `disabled`.', es: '`disabled` nativo.' },
      { name: 'loading', type: 'boolean', en: 'Shows the spinner and sets `aria-busy`. Change the label too: "Saving".', es: 'Muestra el spinner y pone `aria-busy`. Cambiá también el texto: "Guardando".' },
      { name: 'type', type: "'button' | 'submit'", en: '`submit` inside forms.', es: '`submit` dentro de formularios.' },
    ],
    cases: ['LongLabel', 'German', 'NarrowScreen', 'IconOnly'],
  },
  variants: [
    { name: 'primary', en: 'The main action. **One per screen.**', es: 'La acción principal. **Una por pantalla.**' },
    { name: 'secondary', en: 'Next to the primary: "Cancel".', es: 'Al lado del primario: "Cancelar".' },
    { name: 'ghost', en: 'Low weight, or goes somewhere else: "See all".', es: 'De poco peso, o lleva a otro lado: "Ver todo".' },
    { name: 'IconButton', en: 'Icon only: close, filters. Always with `label`.', es: 'Solo ícono: cerrar, filtros. Siempre con `label`.' },
  ],
  variantStories: ['Hierarchy'],
  states: [
    { name: 'default', en: 'Red fill for primary.', es: 'Fondo rojo en el primario.' },
    { name: 'hover', en: 'Darker fill. Underline on ghost.', es: 'Fondo más oscuro. Subrayado en ghost.' },
    { name: 'focus', en: '3 px ring, 2 px away.', es: 'Anillo de 3 px, a 2 px.' },
    { name: 'pressed', en: 'Darker still, scales to 98%.', es: 'Más oscuro todavía, escala a 98%.' },
    { name: 'disabled', en: 'Sunken fill and dashed border. The label stays readable.', es: 'Fondo hundido y borde punteado. El texto se sigue leyendo.' },
    { name: 'loading', en: 'Spinner and `aria-busy`.', es: 'Spinner y `aria-busy`.' },
  ],
  stateStories: ['States'],
  css,
  a11y: {
    role: { en: 'Native `button`.', es: '`button` nativo.' },
    keyboard: { en: 'Tab to reach, Enter or Space to activate.', es: 'Tab para llegar, Enter o Espacio para activar.' },
    focus: { en: '3 px ring in `--color-focus`. Disabled buttons leave the Tab order.', es: 'Anillo de 3 px en `--color-focus`. Deshabilitado sale del orden de Tab.' },
    target: { en: '48 × 48 px minimum. Icon only: 44 × 44 px.', es: '48 × 48 px como mínimo. Solo ícono: 44 × 44 px.' },
    screenReader: {
      en: '"Recommend, button". Loading: "Saving, button, busy". Icon only reads its `label`.',
      es: '"Recomendar, botón". Cargando: "Guardando, botón, ocupado". Solo ícono lee su `label`.',
    },
    contrast: [
      ['text-on-primary', 'primary', 4.5],
      ['text-on-primary', 'primary-hover', 4.5],
      ['text-on-primary', 'primary-pressed', 4.5],
      ['primary', 'bg', 3],
      ['text', 'bg', 4.5],
      ['border-control', 'bg', 3],
      ['link', 'bg', 4.5],
      ['text-muted', 'surface-sunken', 4.5],
      ['focus', 'bg', 3],
    ],
  },
  do: {
    en: 'One primary, with a secondary next to it.',
    es: 'Un primario, con un secundario al lado.',
    html: (lang) => pair(Button({ label: lang === 'es' ? 'Recomendar' : 'Recommend', iconName: 'send' }), Button({ label: lang === 'es' ? 'Cancelar' : 'Cancel', variant: 'secondary' })),
  },
  dont: {
    en: 'Two primaries side by side. Nothing tells the eye where to go.',
    es: 'Dos primarios juntos. El ojo no sabe adónde ir.',
    html: (lang) => pair(Button({ label: lang === 'es' ? 'Recomendar' : 'Recommend', iconName: 'send' }), Button({ label: lang === 'es' ? 'Guardar' : 'Save' })),
  },
};
