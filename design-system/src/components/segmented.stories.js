import { Segmented } from './segmented.js';
import { states } from '../docs/demo.js';
import specs from './segmented.specs.js';

export default {
  title: 'Components/Segmented control',
  tags: ['autodocs'],
  render: Segmented,
  args: { label: 'Type', options: ['All', 'Shows', 'Movies'], value: 'All' },
  parameters: {
    es: { label: 'Tipo', options: ['Todo', 'Series', 'Pelis'], value: 'Todo' },
    specs,
    docs: { description: { component: 'Elige una vista entre 2 a 4 opciones.', componentEn: 'Picks one view out of 2 to 4 options.' } },
  },
};

export const Default = {};
export const Statuses = { args: { label: 'Status', options: ['Want to watch', 'Watching', 'Watched'], value: 'Watching' },
  parameters: { es: { label: 'Estado', options: ['Quiero verla', 'Viendo', 'Vista'], value: 'Viendo' } },
};

// Edge cases
export const German = { render: () => Segmented({ label: 'Typ', options: ['Alle', 'Serien', 'Filme'], value: 'Serien' }) };
export const FourOptions = { args: { label: 'Status', options: ['All', 'Want to watch', 'Watching', 'Watched'], value: 'All' },
  parameters: { es: { label: 'Estado', options: ['Todo', 'Quiero verla', 'Viendo', 'Vista'], value: 'Todo' } },
};

export const States = {
  render: (args) =>
    states([
      ['default', Segmented(args)],
      ['hover', `<div class="s-hover">${Segmented(args)}</div>`],
      ['focus', `<div class="s-focus">${Segmented(args)}</div>`],
    ]),
  parameters: { pseudo: { hover: ['.s-hover button:nth-child(2)'], focusVisible: ['.s-focus button:nth-child(2)'] } },
};
