import { BottomNav } from './nav.js';

export default {
  title: 'Components/Bottom navigation',
  tags: ['autodocs'],
  render: (args) => `<div style="max-width:420px">${BottomNav(args)}</div>`,
  argTypes: { current: { control: 'inline-radio', options: ['library', 'foryou', 'friends'] } },
  args: { current: 'library' },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `Las tres secciones de la app. Siempre ícono y texto, nunca solo ícono.

**Pestaña actual:** texto bold y más oscuro, y un resaltado detrás del ícono. Usa \`aria-current="page"\`.

**Medidas:** cada pestaña mide 56 px de alto como mínimo, respeta el área segura del iPhone y flota con \`--shadow-2\`.`,
        componentEn: `The app's three sections. Always icon and text, never icon only.

**Current tab:** bold, darker text and a highlight behind the icon. Uses \`aria-current="page"\`.

**Sizes:** each tab is at least 56 px tall, respects the iPhone safe area and floats with \`--shadow-2\`.`,
      },
    },
  },
};

export const MyLibrary = {};
export const ForYou = { args: { current: 'foryou' } };
export const Friends = { args: { current: 'friends' } };
