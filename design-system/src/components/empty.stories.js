import { EmptyState } from './empty.js';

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
    docs: {
      description: {
        component: `Cuando una lista no tiene nada. Es el único lugar donde aparece Reli con su voz.

**Contenido:** el osito (decorativo, \`alt=""\`), un globito opcional con lo que diría Reli, un título que dice qué pasa, un texto que dice qué hacer y, si aplica, un botón.

**Regla:** el globito es personalidad, no información. Lo importante siempre está en el título y el texto.`,
        componentEn: `When a list has nothing in it. It's the one place where Reli shows up with its voice.

**Content:** the bear (decorative, \`alt=""\`), an optional bubble with what Reli would say, a title saying what's going on, a line saying what to do and, if it applies, a button.

**Rule:** the bubble is personality, not information. What matters is always in the title and the text.`,
      },
    },
  },
};

export const Library = {};
export const Friends = {
  args: { voice: 'What about your friends?', title: 'No friends on Reli yet', text: 'You have 3 invites. Send one to someone you share shows with.', action: '', art: 'reli-icon.webp' },
  parameters: { es: { voice: '¿Y tus amigos?', title: 'Todavía no tenés amigos en Reli', text: 'Tenés 3 invitaciones. Mandale una a alguien con quien compartas series.', action: '' } },
};
