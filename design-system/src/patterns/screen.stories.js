import { SearchField } from '../components/field.js';
import { Segmented } from '../components/segmented.js';
import { ChipGroup } from '../components/chip.js';
import { TitleCard } from '../components/card.js';
import { BottomNav } from '../components/nav.js';

export default {
  title: 'Patrones/Pantalla Mi videoteca',
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Los componentes juntos en una pantalla real, para ver jerarquía, espaciado y los dos temas.',
        componentEn: 'The components together on a real screen, to check hierarchy, spacing and both themes.',
      },
    },
  },
};

export const Telefono = {
  name: 'Teléfono',
  render: () => {
    const en = document.documentElement.lang === 'en';
    const tr = (es, eng) => (en ? eng : es);
    const show = tr('Serie', 'Show');
    return `<div style="width:390px;border-radius:32px;overflow:hidden;background:var(--color-bg);box-shadow:var(--shadow-3);display:flex;flex-direction:column">
  <header style="padding:var(--space-5) var(--space-4) var(--space-3);display:flex;flex-direction:column;gap:var(--space-3)">
    <h1>${tr('Mi <em>videoteca</em>', 'My <em>library</em>')}</h1>
    ${SearchField({})}
    ${Segmented({ label: tr('Tipo', 'Type'), options: tr(['Todo', 'Series', 'Pelis'], ['All', 'Shows', 'Movies']), value: tr('Series', 'Shows') })}
    ${ChipGroup({ label: tr('Plataformas', 'Platforms'), options: ['Netflix', 'Max', 'Apple TV+', 'Prime Video'], selected: ['Apple TV+'] })}
  </header>
  <main style="padding:var(--space-2) var(--space-4) var(--space-5);display:flex;flex-direction:column;gap:var(--space-5)">
    <section style="display:flex;flex-direction:column;gap:var(--space-3)">
      <h2>${tr('Viendo', 'Watching')}</h2>
      ${TitleCard({ title: 'Severance', meta: `${show} · 2022 · Apple TV+`, status: 'watching', progress: { label: tr('Temporada 2', 'Season 2'), value: 5, max: 10 }, imdb: tr('8,7', '8.7'), rt: '97%' })}
    </section>
    <section style="display:flex;flex-direction:column;gap:var(--space-3)">
      <h2>${tr('Quiero verla', 'Want to watch')}</h2>
      ${TitleCard({ title: 'Pluribus', meta: `${show} · 2025 · Apple TV+`, status: 'want', imdb: tr('8,4', '8.4'), rt: '98%', posterColor: '#2F5D50' })}
      ${TitleCard({ title: 'Slow Horses', meta: `${show} · 2022 · Apple TV+`, status: 'want', imdb: tr('8,2', '8.2'), rt: '96%', posterColor: '#4A3B32' })}
    </section>
  </main>
  ${BottomNav({ current: 'library' })}
</div>`;
  },
};
