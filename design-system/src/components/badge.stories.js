import { StatusBadge, Scores } from './badge.js';

export default {
  title: 'Components/Status and scores',
  tags: ['autodocs'],
  render: StatusBadge,
  argTypes: { status: { control: 'inline-radio', options: ['want', 'watching', 'watched'] } },
  args: { status: 'watching' },
  parameters: {
    docs: {
      description: {
        component: `**Estado** de una serie o peli en tu videoteca. Cada estado tiene ícono y palabra, así se entiende sin ver colores.

| Estado | Ícono | Fondo |
| --- | --- | --- |
| Quiero verla | Marcador | Hundido |
| Viendo | Play | Crema (acento) |
| Vista | Tilde | Seleccionado |

**Puntajes externos:** el nombre de la fuente siempre escrito ("IMDb", "Rotten Tomatoes"), nunca solo un logo o un color.`,
        componentEn: `**Status** of a show or movie in your library. Each status has an icon and a word, so it reads without seeing color.

| Status | Icon | Background |
| --- | --- | --- |
| Want to watch | Bookmark | Sunken |
| Watching | Play | Cream (accent) |
| Watched | Check | Selected |

**External scores:** the source name is always written out ("IMDb", "Rotten Tomatoes"), never just a logo or a color.`,
      },
    },
  },
};

export const Status = {};
export const All = {
  name: 'Todos los estados',
  render: () => `<div style="display:flex;gap:8px;flex-wrap:wrap">${['want', 'watching', 'watched'].map((s) => StatusBadge({ status: s })).join('')}</div>`,
};
export const ScoreList = { name: 'Scores', render: Scores, args: { imdb: '8,7', rt: '97%' }, parameters: { en: { imdb: '8.7' } }, argTypes: { status: { table: { disable: true } } } };
