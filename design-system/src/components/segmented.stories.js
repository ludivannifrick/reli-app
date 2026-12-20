import { Segmented } from './segmented.js';

export default {
  title: 'Components/Segmented control',
  tags: ['autodocs'],
  render: Segmented,
  args: { label: 'Type', options: ['All', 'Shows', 'Movies'], value: 'All' },
  parameters: {
    es: { label: 'Tipo', options: ['Todo', 'Series', 'Pelis'], value: 'Todo' },
    docs: {
      description: {
        component: `Elige una vista entre dos a cuatro opciones excluyentes, por ejemplo series o pelis. Cambia lo que se ve, no guarda nada.

**Medidas:** contenedor hundido con padding \`--space-1\`, segmentos de 40 px de alto.

**Seleccionado:** fondo \`--color-surface-selected\` y texto bold, con \`aria-pressed="true"\`. Los demás quedan en texto secundario.`,
        componentEn: `Picks a view among two to four mutually exclusive options, like shows or movies. It changes what you see, it doesn't save anything.

**Sizes:** sunken container with \`--space-1\` padding, 40 px tall segments.

**Selected:** \`--color-surface-selected\` background and bold text, with \`aria-pressed="true"\`. The rest stay in secondary text.`,
      },
    },
  },
};

export const Default = {};
export const Statuses = { args: { label: 'Status', options: ['Want to watch', 'Watching', 'Watched'], value: 'Watching' },
  parameters: { es: { label: 'Estado', options: ['Quiero verla', 'Viendo', 'Vista'], value: 'Viendo' } },
};
