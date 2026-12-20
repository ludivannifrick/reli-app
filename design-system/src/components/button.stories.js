import { Button, IconButton } from './button.js';
import { iconNames } from './icons.js';
import { bi } from '../docs/bi.js';
import specs from './button.specs.js';
import { tr } from '../i18n.js';

export default {
  title: 'Components/Button',
  tags: ['autodocs'],
  render: Button,
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost'] },
    size: { control: 'inline-radio', options: ['md', 'lg'] },
    iconName: { control: 'select', options: [undefined, ...iconNames] },
  },
  args: { label: 'Recommend', variant: 'primary', size: 'md', full: false, disabled: false, loading: false },
  parameters: {
    specs,
    es: { label: 'Recomendar' },
    docs: {
      description: {
        component: 'Dispara una acción.',
        componentEn: 'Triggers an action.',
      },
    },
  },
};

export const Primary = {};
export const Secondary = { args: { variant: 'secondary', label: 'Cancel' }, parameters: { es: { label: 'Cancelar' } } };
export const Ghost = { args: { variant: 'ghost', label: 'See all' }, parameters: { es: { label: 'Ver todo' } } };
export const WithIcon = { args: { iconName: 'send' } };
export const Large = { args: { size: 'lg', full: true, label: 'Save changes' }, parameters: { es: { label: 'Guardar cambios' } } };
export const Loading = { args: { loading: true, label: 'Saving' }, parameters: { es: { label: 'Guardando' } } };
export const Disabled = { args: { disabled: true } };

export const Hierarchy = {
  render: () => `<div style="display:flex;gap:8px;flex-wrap:wrap">${Button({ label: tr('Recomendar', 'Recommend'), iconName: 'send' })}${Button({
    label: tr('Cancelar', 'Cancel'),
    variant: 'secondary',
  })}${Button({ label: tr('Ver ficha', 'See details'), variant: 'ghost' })}</div>`,
};

export const IconOnly = {
  render: () => `<div style="display:flex;gap:8px">${IconButton({ iconName: 'close', label: tr('Cerrar', 'Close') })}${IconButton({
    iconName: 'filter',
    label: tr('Filtros', 'Filters'),
    outlined: true,
  })}</div>`,
  parameters: { docs: { description: { story: bi('44 × 44 px. El `label` es obligatorio: es lo que lee el lector de pantalla.', '44 × 44 px. The `label` is required: it is what screen readers read.') } } },
};

// Edge cases
export const LongLabel = { args: { label: 'Recommend to a friend', iconName: 'send' }, parameters: { es: { label: 'Recomendar a un amigo' } } };
export const German = { args: { label: 'Einem Freund empfehlen', iconName: 'send' }, parameters: { es: { label: 'Einem Freund empfehlen' } } };
export const NarrowScreen = {
  render: (args) => `<div style="max-width:280px;border:1px dashed var(--color-border);padding:8px">${Button(args)}</div>`,
  args: { label: 'Send on WhatsApp', size: 'lg', full: true },
  parameters: { es: { label: 'Mandar por WhatsApp' } },
};

const row = (label, html) =>
  `<div style="display:flex;align-items:center;gap:16px"><span style="width:72px;font-size:13px;color:var(--color-text-muted)">${label}</span>${html}</div>`;

export const States = {
  render: (args) =>
    `<div style="display:grid;gap:12px">
      ${row('default', Button(args))}
      ${row('hover', `<span class="s-hover">${Button(args)}</span>`)}
      ${row('focus', `<span class="s-focus">${Button(args)}</span>`)}
      ${row('pressed', `<span class="s-active">${Button(args)}</span>`)}
      ${row('disabled', Button({ ...args, disabled: true }))}
      ${row('loading', Button({ ...args, loading: true }))}
    </div>`,
  parameters: { pseudo: { hover: ['.s-hover button'], focusVisible: ['.s-focus button'], active: ['.s-active button'] } },
};
