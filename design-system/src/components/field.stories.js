import { TextField, SearchField } from './field.js';
import { bi } from '../docs/bi.js';

export default {
  title: 'Components/Text field',
  tags: ['autodocs'],
  render: TextField,
  args: { label: 'Comment', hint: '', error: '', placeholder: 'What did you think', value: '', multiline: false, disabled: false },
  parameters: {
    es: { label: 'Comentario', placeholder: 'Qué te pareció' },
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

export const Default = {};
export const WithHint = { args: { label: 'Watched on', hint: 'Platform and country, in case you watched it on a trip', placeholder: 'Netflix, Argentina' },
  parameters: { es: { label: 'La vi en', hint: 'Plataforma y país, por si la viste de viaje', placeholder: 'Netflix, Argentina' } },
};
export const WithError = { args: { label: 'Invite code', value: 'RELI-12', error: 'The code has 8 characters. Check that it is complete.' },
  parameters: { es: { label: 'Código de invitación', error: 'El código tiene 8 caracteres. Revisá que esté completo.' } },
};
export const LongText = { args: { multiline: true, value: 'Slow start, but from episode three you cannot put it down.' },
  parameters: { es: { value: 'Arranca lenta pero a partir del tercer capítulo no la podés soltar.' } },
};
export const Disabled = { args: { disabled: true, value: 'Argentina', label: 'Country' }, parameters: { es: { label: 'País' } } };

export const Search = {
  render: SearchField,
  args: { value: '' },
  argTypes: { label: { control: 'text' }, placeholder: { control: 'text' } },
  parameters: { docs: { description: { story: bi(
          'Formulario con `role="search"` y etiqueta oculta para lectores de pantalla. Con texto, aparece el botón para borrar.',
          'A form with `role="search"` and a label hidden for screen readers. With text, a clear button shows up.',
        ) } } },
};
export const SearchWithText = { render: SearchField, args: { value: 'Severance' } };
