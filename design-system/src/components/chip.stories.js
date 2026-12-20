import { Chip, ChipGroup } from './chip.js';
import { tr } from '../i18n.js';
import { states } from '../docs/demo.js';
import specs from './chip.specs.js';

export default {
  title: 'Components/Chip',
  tags: ['autodocs'],
  render: Chip,
  args: { label: 'Netflix', selected: false },
  parameters: {
    specs,
    docs: { description: { component: 'Filtro que se prende y se apaga.', componentEn: 'A filter that turns on and off.' } },
  },
};

export const Off = {};
export const Selected = { args: { selected: true } };
export const Group = {
  render: () =>
    ChipGroup({ label: tr('Plataformas', 'Platforms'), options: ['Netflix', 'Max', 'Disney+', 'Prime Video', 'Apple TV+', 'Mubi'], selected: ['Netflix', 'Mubi'] }),
};

// Edge cases
export const LongLabel = { args: { label: 'Sci-Fi & Fantasy', selected: true } };
export const German = {
  render: () => ChipGroup({ label: 'Genres', options: ['Komödie', 'Dokumentarfilm', 'Science-Fiction & Fantasy', 'Krimi'], selected: ['Dokumentarfilm'] }),
};

export const States = {
  render: (args) =>
    states([
      ['default', Chip(args)],
      ['hover', `<span class="s-hover">${Chip(args)}</span>`],
      ['focus', `<span class="s-focus">${Chip(args)}</span>`],
      ['selected', Chip({ ...args, selected: true })],
    ]),
  parameters: { pseudo: { hover: ['.s-hover .r-chip'], focusVisible: ['.s-focus .r-chip'] } },
};
