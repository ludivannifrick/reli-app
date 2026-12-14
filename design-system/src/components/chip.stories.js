import { Chip, ChipGroup } from './chip.js';

export default {
  title: 'Componentes/Chip',
  tags: ['autodocs'],
  render: Chip,
  args: { label: 'Netflix', selected: false },
  parameters: {
    docs: {
      description: {
        component: `Filtro que se prende y se apaga (género, plataforma). No es una acción: para eso está el botón.

**Medidas:** 36 px de alto con área táctil de 44, radio \`pill\`, texto 14 px, borde \`--color-border-control\` (3:1 o más).

**Seleccionado:** fondo \`--color-surface-selected\`, texto bold y una tilde. Tres señales, no solo color. Usa \`aria-pressed\`.

**Grupo:** siempre dentro de un contenedor con \`role="group"\` y \`aria-label\` que diga qué se filtra. Probá tocarlos.`,
        componentEn: `A filter that toggles on and off (genre, platform). It isn't an action: that's what buttons are for.

**Sizes:** 36 px tall with a 44 px touch area, \`pill\` radius, 14 px text, \`--color-border-control\` border (3:1 or more).

**Selected:** \`--color-surface-selected\` background, bold text and a check. Three signals, not just color. Uses \`aria-pressed\`.

**Group:** always inside a container with \`role="group"\` and an \`aria-label\` saying what it filters. Try tapping them.`,
      },
    },
  },
};

export const Apagado = {};
export const Seleccionado = { args: { selected: true } };
export const Grupo = {
  render: () =>
    ChipGroup({ label: document.documentElement.lang === 'en' ? 'Platforms' : 'Plataformas', options: ['Netflix', 'Max', 'Disney+', 'Prime Video', 'Apple TV+', 'Mubi'], selected: ['Netflix', 'Mubi'] }),
};
