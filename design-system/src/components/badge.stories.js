import { StatusBadge, Scores } from './badge.js';
import { inLang } from '../i18n.js';
import specs from './badge.specs.js';

export default {
  title: 'Components/Status and scores',
  tags: ['autodocs'],
  render: StatusBadge,
  argTypes: { status: { control: 'inline-radio', options: ['want', 'watching', 'watched'] } },
  args: { status: 'watching' },
  parameters: {
    specs,
    docs: { description: { component: 'Estado en tu videoteca y puntajes de IMDb y Rotten Tomatoes.', componentEn: 'Status in your library, and IMDb and Rotten Tomatoes scores.' } },
  },
};

export const Status = {};
export const All = {
  name: 'All statuses',
  render: () => `<div style="display:flex;gap:8px;flex-wrap:wrap">${['want', 'watching', 'watched'].map((s) => StatusBadge({ status: s })).join('')}</div>`,
};
export const ScoreList = { name: 'Scores', render: Scores, args: { imdb: '8.7', rt: '97%' }, parameters: { es: { imdb: '8,7' } }, argTypes: { status: { table: { disable: true } } } };

// Edge cases
export const German = {
  render: () => `<div style="display:flex;gap:8px;flex-wrap:wrap">${inLang('de', () => ['want', 'watching', 'watched'].map((s) => StatusBadge({ status: s })).join(''))}</div>`,
};
export const OnlyImdb = { render: Scores, args: { imdb: '6.9', rt: '' }, parameters: { es: { imdb: '6,9' } }, argTypes: { status: { table: { disable: true } } } };
