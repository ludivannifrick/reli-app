import { Hero } from './hero.js';
import specs from './hero.specs.js';

export default {
  title: 'Components/Welcome',
  tags: ['autodocs'],
  render: (args) => `<div style="max-width:420px">${Hero(args)}</div>`,
  argTypes: { tint: { control: 'inline-radio', options: [undefined, 'butter', 'red', 'green'] } },
  args: { title: 'What are we <em>watching</em> today?', text: 'Your friends left you 3 new recommendations. Reli already made the popcorn.', action: 'Search', rings: true },
  parameters: {
    es: { title: '¿Qué <em>vemos</em> hoy?', text: 'Tus amigos te dejaron 3 recomendaciones nuevas. Reli ya preparó el pochoclo.', action: 'Buscar' },
    specs,
    docs: { description: { component: 'Bienvenida arriba de la pantalla de inicio.', componentEn: 'Welcome block at the top of the home screen.' } },
  },
};

export const WithRings = {};
export const ButterTint = { args: { tint: 'butter' } };
export const RedTint = { args: { tint: 'red', title: 'Your <em>library</em>', action: '' }, parameters: { es: { title: 'Tu <em>videoteca</em>' } } };
export const GreenTint = { args: { tint: 'green', rings: false, title: 'You <em>watched</em> it!', text: 'We added it to your library. Want to recommend it to someone?', action: '' },
  parameters: { es: { title: '¡Ya la <em>viste</em>!', text: 'La sumamos a tu videoteca. ¿Se la recomendás a alguien?' } },
};

// Edge cases
export const German = {
  args: { title: 'Was <em>schauen</em> wir heute?', text: 'Deine Freunde haben dir 3 neue Empfehlungen geschickt.', action: 'Suchen' },
  parameters: { es: { title: 'Was <em>schauen</em> wir heute?', text: 'Deine Freunde haben dir 3 neue Empfehlungen geschickt.', action: 'Suchen' } },
};
export const NoAction = { args: { action: '' } };
