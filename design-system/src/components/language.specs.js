import css from './language.css?raw';
import segmentedCss from './segmented.css?raw';
import { LanguageSwitch } from './language.js';

export default {
  use: { en: 'To change the app language, in the profile and the welcome screen.', es: 'Para cambiar el idioma de la app, en el perfil y en la bienvenida.' },
  dontUse: { en: 'For other settings. Use the segmented control.', es: 'Para otras opciones. Usá el selector segmentado.' },
  anatomy: [
    { part: '.r-language', name: { en: 'Track', es: 'Riel' }, en: 'Compact segmented control.', es: 'Selector segmentado compacto.' },
    { part: 'button[lang]', name: { en: 'Language', es: 'Idioma' }, en: 'Short code on screen, full name for screen readers.', es: 'Código corto en pantalla, nombre completo para el lector de pantalla.' },
  ],
  content: {
    props: [{ name: 'value', type: "'es' | 'en' | 'de'", en: 'Defaults to `<html lang>`.', es: 'Por defecto, `<html lang>`.' }],
    cases: ['German'],
  },
  variants: [{ name: 'LanguageSwitch', en: 'One size. Languages come from `i18n.js`.', es: 'Un solo tamaño. Los idiomas salen de `i18n.js`.' }],
  variantStories: ['English'],
  states: [
    { name: 'default', en: 'Code in secondary text.', es: 'Código en texto secundario.' },
    { name: 'hover', en: 'Text turns primary.', es: 'El texto pasa a principal.' },
    { name: 'focus', en: '3 px ring.', es: 'Anillo de 3 px.' },
    { name: 'selected', en: 'Selected fill and bold.', es: 'Fondo seleccionado y bold.' },
  ],
  stateStories: ['States'],
  css: segmentedCss + css,
  a11y: {
    role: { en: '`button`s with `aria-pressed` and `lang`, in a group named "Language".', es: '`button`s con `aria-pressed` y `lang`, en un grupo llamado "Idioma".' },
    keyboard: { en: 'Tab to each option, Enter or Space to switch.', es: 'Tab a cada opción, Enter o Espacio para cambiar.' },
    focus: { en: '3 px ring in `--color-focus`.', es: 'Anillo de 3 px en `--color-focus`.' },
    target: { en: '44 × 44 px per option.', es: '44 × 44 px por opción.' },
    screenReader: { en: '"Language, group. English, toggle button, pressed", each name in its own voice. No flags.', es: '"Idioma, grupo. Español, botón de alternancia, presionado", cada nombre con su voz. Sin banderas.' },
    contrast: [
      ['text-muted', 'surface-sunken', 4.5],
      ['text-on-selected', 'surface-selected', 4.5],
      ['focus', 'bg', 3],
    ],
  },
  do: { en: 'Codes, with the full name for screen readers.', es: 'Códigos, con el nombre completo para el lector de pantalla.', html: () => LanguageSwitch({ value: 'en' }) },
  dont: {
    en: 'Flags. A language isn\'t a country.',
    es: 'Banderas. Un idioma no es un país.',
    html: () => '<div class="r-segmented r-language" role="group"><button type="button" aria-pressed="false">🇦🇷</button><button type="button" aria-pressed="true">🇺🇸</button><button type="button" aria-pressed="false">🇩🇪</button></div>',
  },
};
