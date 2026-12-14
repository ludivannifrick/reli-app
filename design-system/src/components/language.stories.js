import { LanguageSwitch } from './language.js';

export default {
  title: 'Componentes/Selector de idioma',
  tags: ['autodocs'],
  render: LanguageSwitch,
  argTypes: { value: { control: 'inline-radio', options: ['es', 'en'] } },
  args: { value: 'es' },
  parameters: {
    docs: {
      description: {
        component: `Cambia el idioma de la app entre español e inglés. Va en el perfil y en la pantalla de bienvenida.

**Cómo se ve:** una variante chica del selector segmentado, con el código ("ES", "EN").

**Accesibilidad:** cada opción tiene su nombre completo en su propio idioma ("Español", "English") con su atributo \`lang\`, así el lector de pantalla lo pronuncia bien. No se usan banderas: un idioma no es un país.

**Al cambiar:** la app actualiza \`<html lang>\` y guarda la elección en el perfil. Los componentes leen el idioma de ahí. Probá el selector "Idioma" de la barra de arriba para ver los componentes en inglés.`,
        componentEn: `Switches the app between Spanish and English. It lives in the profile and on the welcome screen.

**Look:** a small version of the segmented control, with the code ("ES", "EN").

**Accessibility:** each option has its full name in its own language ("Español", "English") with its \`lang\` attribute, so screen readers pronounce it right. No flags: a language isn't a country.

**On change:** the app updates \`<html lang>\` and saves the choice in the profile. Components read the language from there. Use the "Idioma" switch in the top bar to see the components in English.`,
      },
    },
  },
};

export const Espanol = { name: 'Español' };
export const Ingles = { name: 'Inglés', args: { value: 'en' } };
