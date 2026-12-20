import { TextField, SearchField } from './field.js';
import { bi } from '../docs/bi.js';
import { states } from '../docs/demo.js';
import { tr } from '../i18n.js';
import specs from './field.specs.js';

export default {
  title: 'Components/Text field',
  tags: ['autodocs'],
  render: TextField,
  args: { label: 'Comment', hint: '', error: '', placeholder: 'What did you think', value: '', multiline: false, disabled: false },
  parameters: {
    es: { label: 'Comentario', placeholder: 'Qué te pareció' },
    specs,
    docs: { description: { component: 'Campo para escribir, con etiqueta arriba.', componentEn: 'A field to type in, with the label on top.' } },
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

// Edge cases
export const German = { args: { label: 'Gesehen auf', placeholder: 'Netflix, Deutschland' }, parameters: { es: { label: 'Gesehen auf', placeholder: 'Netflix, Deutschland' } } };
export const LongError = {
  args: { label: 'Invite code', value: 'RELI-12345', error: 'This link no longer works. Ask whoever invited you for a new one.' },
  parameters: { es: { label: 'Código de invitación', error: 'Este link ya no sirve. Pedile otro a quien te invitó.' } },
};

export const States = {
  render: (args) =>
    states([
      ['default', TextField(args)],
      ['focus', `<div class="s-focus">${TextField(args)}</div>`],
      ['filled', TextField({ ...args, value: tr('Me encantó el final', 'Loved the ending') })],
      ['error', TextField({ ...args, value: 'RELI-12', error: tr('El código tiene 8 caracteres.', 'The code has 8 characters.') })],
      ['disabled', TextField({ ...args, disabled: true, value: 'Argentina' })],
    ]),
  parameters: { pseudo: { focusVisible: ['.s-focus .r-input'] } },
};
