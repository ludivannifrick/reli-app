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
    docs: {
      description: {
        component: `Bloque de bienvenida, arriba de la pantalla de inicio.

**Título** en Fraunces 600 con una palabra de acento en itálica y en color primario. Solo en \`h1\`: es texto grande, donde alcanza un contraste de 3:1.

**Aros:** la clase \`.r-rings\` dibuja dos aros translúcidos en la esquina, con los colores de borde y superficie hundida del tema. Son decorativos y no tapan el texto.

**Tintes:** \`.r-tint--butter\`, \`--red\` y \`--green\` reemplazan los fondos planos por un toque de color. El contraste del texto sobre cada tinte está verificado.

**Reli:** ilustración decorativa (\`alt=""\`), abajo a la derecha.`,
      },
    },
  },
};

export const ConAros = { name: 'Con aros' };
export const TinteManteca = { name: 'Tinte manteca', args: { tint: 'butter' } };
export const TinteRojo = { name: 'Tinte rojo', args: { tint: 'red', title: 'Tu <em>videoteca</em>', action: '' } };
export const TinteVerde = { name: 'Tinte verde', args: { tint: 'green', rings: false, title: '¡Ya la <em>viste</em>!', text: 'La sumamos a tu videoteca. ¿Se la recomendás a alguien?', action: '' } };
