import { Progress } from './progress.js';
import { states } from '../docs/demo.js';
import { inLang } from '../i18n.js';
import specs from './progress.specs.js';

export default {
  title: 'Components/Progress',
  tags: ['autodocs'],
  render: Progress,
  argTypes: { value: { control: { type: 'range', min: 0, max: 10 } } },
  args: { label: 'Season 2', value: 5, max: 10 },
  parameters: {
    es: { label: 'Temporada 2' },
    specs,
    docs: { description: { component: 'Por dónde vas en una temporada.', componentEn: 'Where you are in a season.' } },
  },
};

export const Default = {};
export const Starting = { args: { value: 1 } };
export const Finished = { args: { value: 10 } };

// Edge cases
export const NotStarted = { args: { value: 0 } };
export const LongSeason = { args: { label: 'Season 1', value: 37, max: 52 }, parameters: { es: { label: 'Temporada 1' } } };
export const German = { render: (args) => inLang('de', () => Progress({ ...args, label: 'Staffel 2' })) };

export const States = {
  render: (args) =>
    states([
      ['empty', Progress({ ...args, value: 0 })],
      ['in progress', Progress(args)],
      ['complete', Progress({ ...args, value: args.max })],
    ]),
};
