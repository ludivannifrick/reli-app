import { TextField, SearchField } from './field.js';
import { bi } from '../docs/bi.js';

export default {
  title: 'Componentes/Campo de texto',
  tags: ['autodocs'],
  render: TextField,
  args: { label: 'Comentario', hint: '', error: '', placeholder: 'Qué te pareció', value: '', multiline: false, disabled: false },
  parameters: {
    en: { label: 'Comment', placeholder: 'What did you think' },
    docs: {
      description: {
        component: `Etiqueta arriba, siempre visible. El placeholder es un ejemplo, nunca la etiqueta.

**Medidas:** 48 px de alto, texto 16 px (evita el zoom en iPhone), borde \`--color-border-control\` de 1.5 px, radio \`--radius-md\`.

**Estados:**
- *Foco:* anillo de 3 px pegado al borde.
- *Error:* borde de 2 px en \`--color-danger\`, ícono y mensaje en texto debajo, con \`aria-invalid\` y \`aria-describedby\`.
- *Deshabilitado:* fondo hundido y borde punteado.

**Texto largo** (\`multiline\`): interlineado 1.65 y redimensionable en vertical.`,
        componentEn: `Label on top, always visible. The placeholder is an example, never the label.

**Sizes:** 48 px tall, 16 px text (avoids zoom on iPhone), 1.5 px \`--color-border-control\` border, \`--radius-md\` radius.

**States:**
- *Focus:* 3 px ring hugging the border.
- *Error:* 2 px border in \`--color-danger\`, icon and text message below, with \`aria-invalid\` and \`aria-describedby\`.
- *Disabled:* sunken background and dashed border.

**Long text** (\`multiline\`): 1.65 line height and vertically resizable.`,
      },
    },
  },
};

export const Default = { name: 'Por defecto' };
export const ConAyuda = { name: 'Con ayuda', args: { label: 'La vi en', hint: 'Plataforma y país, por si la viste de viaje', placeholder: 'Netflix, Argentina' },
  parameters: { en: { label: 'Watched on', hint: 'Platform and country, in case you watched it on a trip', placeholder: 'Netflix, Argentina' } },
};
export const ConError = { name: 'Con error', args: { label: 'Código de invitación', value: 'RELI-12', error: 'El código tiene 8 caracteres. Revisá que esté completo.' },
  parameters: { en: { label: 'Invite code', error: 'The code has 8 characters. Check that it is complete.' } },
};
export const TextoLargo = { name: 'Texto largo', args: { multiline: true, value: 'Arranca lenta pero a partir del tercer capítulo no la podés soltar.' },
  parameters: { en: { value: 'Slow start, but from episode three you cannot put it down.' } },
};
export const Deshabilitado = { args: { disabled: true, value: 'Argentina', label: 'País' }, parameters: { en: { label: 'Country' } } };

export const Buscador = {
  render: SearchField,
  args: { value: '' },
  argTypes: { label: { control: 'text' }, placeholder: { control: 'text' } },
  parameters: { docs: { description: { story: bi(
          'Formulario con `role="search"` y etiqueta oculta para lectores de pantalla. Con texto, aparece el botón para borrar.',
          'A form with `role="search"` and a label hidden for screen readers. With text, a clear button shows up.',
        ) } } },
};
export const BuscadorConTexto = { name: 'Buscador con texto', render: SearchField, args: { value: 'Severance' } };
