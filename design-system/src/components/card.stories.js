import { TitleCard } from './card.js';
import specs from './card.specs.js';

const wrap = (html) => `<div style="max-width:420px">${html}</div>`;
const label = (text) => `<p style="margin:0 0 4px;font-size:13px;color:var(--color-text-muted)">${text}</p>`;
const base = { title: 'Severance', meta: 'Serie · 2022 · Apple TV+', status: 'watching', imdb: '8,7', rt: '97%', posterColor: '#8E1F2B' };

export default {
  title: 'Components/Title card',
  tags: ['autodocs'],
  render: (args) => wrap(TitleCard(args)),
  argTypes: { status: { control: 'inline-radio', options: [undefined, 'want', 'watching', 'watched'] }, posterColor: { control: 'color' } },
  args: base,
  parameters: {
    specs,
    en: { meta: 'Show · 2022 · Apple TV+', imdb: '8.7' },
    docs: {
      description: {
        component: 'Una serie o peli en una lista.',
        componentEn: 'A show or movie in a list.',
      },
    },
  },
};

export const Watching = {
  args: { progress: { label: 'Temporada 2', value: 5, max: 10 } },
  parameters: { en: { progress: { label: 'Season 2', value: 5, max: 10 } } },
};
export const WantToWatch = { args: { title: 'Pluribus', meta: 'Serie · 2025 · Apple TV+', status: 'want', imdb: '8,4', rt: '98%', posterColor: '#2F5D50' },
  parameters: { en: { meta: 'Show · 2025 · Apple TV+', imdb: '8.4' } },
};
export const Watched = { args: { title: 'Relatos salvajes', meta: 'Peli · 2014 · 2 h 2 min', status: 'watched', imdb: '8,1', rt: '95%', posterColor: '#8A5A2B' },
  parameters: { en: { title: 'Wild Tales', meta: 'Movie · 2014 · 2 h 2 min', imdb: '8.1' } },
};

// Edge cases
export const LongTitle = { args: { title: 'Todo en todas partes al mismo tiempo', meta: 'Peli · 2022 · 2 h 19 min', status: 'want', imdb: '7,8', rt: '95%', posterColor: '#5B3A6B' },
  parameters: { en: { title: 'Everything Everywhere All at Once', meta: 'Movie · 2022 · 2 h 19 min', imdb: '7.8' } },
};
export const German = { args: { title: 'Systemsprenger', meta: 'Film · 2019', status: 'watched', imdb: '', rt: '', posterColor: '#B04A2F' },
  parameters: { en: { meta: 'Film · 2019', imdb: '' } },
};
export const NoPoster = { args: { posterColor: undefined, status: 'want', title: 'Pluribus', meta: 'Serie · 2025 · Apple TV+', imdb: '8,4', rt: '98%' },
  parameters: { en: { meta: 'Show · 2025 · Apple TV+', imdb: '8.4' } },
};
export const NoScores = { args: { imdb: '', rt: '', status: undefined, title: 'Una peli nueva', meta: 'Peli · 2026' },
  parameters: { en: { title: 'A new movie', meta: 'Movie · 2026', imdb: '' } },
};

export const States = {
  render: (args) =>
    `<div style="display:grid;gap:16px;max-width:420px">
      <div>${label('default')}${TitleCard(args)}</div>
      <div class="s-hover">${label('hover')}${TitleCard(args)}</div>
      <div class="s-focus">${label('focus')}${TitleCard(args)}</div>
    </div>`,
  parameters: { pseudo: { hover: ['.s-hover .r-card'], focusVisible: ['.s-focus .r-card__title a'] } },
};
