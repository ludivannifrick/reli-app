import { Hero } from './hero.js';

export default {
  title: 'Componentes/Bienvenida',
  tags: ['autodocs'],
  render: (args) => `<div style="max-width:420px">${Hero(args)}</div>`,
  argTypes: { tint: { control: 'inline-radio', options: [undefined, 'butter', 'red', 'green'] } },
  args: {
    title: '¿Qué <em>vemos</em> hoy?',
    text: 'Tus amigos te dejaron 3 recomendaciones nuevas. Reli ya preparó el pochoclo.',
    action: 'Buscar',
    rings: true,
  },
  parameters: {
    en: { title: 'What are we <em>watching</em> today?', text: 'Your friends left you 3 new recommendations. Reli already made the popcorn.', action: 'Search' },
    docs: {
      description: {
        component: `Bloque de bienvenida, arriba de la pantalla de inicio.

**Título** en Rubik bold con una palabra de acento en color primario (sin itálica). Solo en \`h1\`: es texto grande, donde alcanza un contraste de 3:1.

**Aros:** la clase \`.r-rings\` dibuja dos aros translúcidos en la esquina, con los colores de borde y superficie hundida del tema. Son decorativos y no tapan el texto.

**Tintes:** \`.r-tint--butter\`, \`--red\` y \`--green\` reemplazan los fondos planos por un toque de color. El contraste del texto sobre cada tinte está verificado.

**Reli:** ilustración decorativa (\`alt=""\`), abajo a la derecha.`,
        componentEn: `Welcome block, at the top of the home screen.

**Title** in bold Rubik with one accent word in the primary color (no italics). Only in \`h1\`: it's large text, where 3:1 contrast is enough.

**Rings:** the \`.r-rings\` class draws two translucent rings in the corner, using the theme's border and sunken surface colors. They are decorative and never cover text.

**Tints:** \`.r-tint--butter\`, \`--red\` and \`--green\` swap flat backgrounds for a touch of color. Text contrast on each tint is checked.

**Reli:** decorative illustration (\`alt=""\`), bottom right.`,
      },
    },
  },
};

export const ConAros = { name: 'Con aros' };
export const TinteManteca = { name: 'Tinte manteca', args: { tint: 'butter' } };
export const TinteRojo = { name: 'Tinte rojo', args: { tint: 'red', title: 'Tu <em>videoteca</em>', action: '' }, parameters: { en: { title: 'Your <em>library</em>' } } };
export const TinteVerde = { name: 'Tinte verde', args: { tint: 'green', rings: false, title: '¡Ya la <em>viste</em>!', text: 'La sumamos a tu videoteca. ¿Se la recomendás a alguien?', action: '' },
  parameters: { en: { title: 'You <em>watched</em> it!', text: 'We added it to your library. Want to recommend it to someone?' } },
};
