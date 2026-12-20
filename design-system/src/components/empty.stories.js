import { EmptyState } from './empty.js';
import specs from './empty.specs.js';

export default {
  title: 'Components/Empty state',
  tags: ['autodocs'],
  render: (args) => `<div style="max-width:420px">${EmptyState(args)}</div>`,
  args: { voice: 'Nothing here… yet.', title: 'Your library is empty', text: 'Find a show or movie you watched and save it. Next time someone asks, you will remember.', action: 'Search' },
  parameters: {
    es: {
      voice: 'Acá no hay nada… todavía.',
      title: 'Tu videoteca está vacía',
      text: 'Buscá una serie o peli que hayas visto y guardala. Así la próxima vez que alguien te pregunte, te acordás.',
      action: 'Buscar',
    },
    specs,
    docs: { description: { component: 'Cuando una lista no tiene nada.', componentEn: 'When a list has nothing in it.' } },
  },
};

export const Library = {};
export const Friends = {
  args: { voice: 'What about your friends?', title: 'No friends on Reli yet', text: 'You have 3 invites. Send one to someone you share shows with.', action: '', art: 'reli-icon.webp' },
  parameters: { es: { voice: '¿Y tus amigos?', title: 'Todavía no tenés amigos en Reli', text: 'Tenés 3 invitaciones. Mandale una a alguien con quien compartas series.', action: '' } },
};

// Edge cases
export const NoVoice = { args: { voice: '' } };
export const German = {
  args: { voice: 'Hier ist noch nichts… noch.', title: 'Deine Videothek ist leer', text: 'Such eine Serie oder einen Film und markier ihn.', action: 'Suchen' },
  parameters: { es: { voice: 'Hier ist noch nichts… noch.', title: 'Deine Videothek ist leer', text: 'Such eine Serie oder einen Film und markier ihn.', action: 'Suchen' } },
};
