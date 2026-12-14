import { TitleCard } from './card.js';

export default {
  title: 'Componentes/Tarjeta de título',
  tags: ['autodocs'],
  render: (args) => `<div style="max-width:420px">${TitleCard(args)}</div>`,
  argTypes: { status: { control: 'inline-radio', options: [undefined, 'want', 'watching', 'watched'] }, posterColor: { control: 'color' } },
  args: { title: 'Severance', meta: 'Serie · 2022 · Apple TV+', status: 'watching', imdb: '8,7', rt: '97%', posterColor: '#8E1F2B' },
  parameters: {
    en: { meta: 'Show · 2022 · Apple TV+', imdb: '8.7' },
    docs: {
      description: {
        component: `Una serie o peli en una lista. Toda la tarjeta se puede tocar, pero hay **una sola parada de teclado**: el título, que es un link con un área que cubre la tarjeta.

**Orden de lectura:** título, metadatos, estado, progreso y puntajes. Lo que más importa arriba y más grande.

**Medidas:** padding \`--space-3\`, radio \`--radius-lg\`, sombra \`--shadow-1\`, póster de 64 px a 2:3, gap \`--space-3\` entre póster y texto, \`--space-2\` entre líneas.

**Hover y foco:** fondo hundido en hover; anillo de foco alrededor de toda la tarjeta.`,
        componentEn: `A show or movie in a list. The whole card is clickable, but there is **a single keyboard stop**: the title, a link whose hit area covers the card.

**Reading order:** title, metadata, status, progress and scores. What matters most goes first and biggest.

**Sizes:** padding \`--space-3\`, radius \`--radius-lg\`, shadow \`--shadow-1\`, 64 px poster at 2:3, \`--space-3\` gap between poster and text, \`--space-2\` between lines.

**Hover and focus:** sunken background on hover; focus ring around the whole card.`,
      },
    },
  },
};

export const Viendo = {
  args: { progress: { label: 'Temporada 2', value: 5, max: 10 } },
  parameters: { en: { progress: { label: 'Season 2', value: 5, max: 10 } } },
};
export const QuieroVerla = { name: 'Quiero verla', args: { title: 'Pluribus', meta: 'Serie · 2025 · Apple TV+', status: 'want', imdb: '8,4', rt: '98%', posterColor: '#2F5D50' },
  parameters: { en: { meta: 'Show · 2025 · Apple TV+', imdb: '8.4' } },
};
export const Vista = { args: { title: 'Relatos salvajes', meta: 'Peli · 2014 · 2 h 2 min', status: 'watched', imdb: '8,1', rt: '95%', posterColor: '#8A5A2B' },
  parameters: { en: { title: 'Wild Tales', meta: 'Movie · 2014 · 2 h 2 min', imdb: '8.1' } },
};
export const SinPuntajes = { name: 'Sin puntajes', args: { imdb: '', rt: '', status: undefined, title: 'Una peli nueva', meta: 'Peli · 2026' },
  parameters: { en: { title: 'A new movie', meta: 'Movie · 2026', imdb: '' } },
};
