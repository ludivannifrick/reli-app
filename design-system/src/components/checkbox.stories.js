import { Checkbox } from './checkbox.js';
import { states } from '../docs/demo.js';
import specs from './checkbox.specs.js';

export default {
  title: 'Components/Checkbox',
  tags: ['autodocs'],
  render: Checkbox,
  args: { label: 'You can write to me for a 15 minute chat', checked: false },
  parameters: {
    es: { label: 'Podés escribirme para charlar 15 minutos' },
    specs,
    docs: { description: { component: 'Un sí que la persona elige marcar.', componentEn: 'A yes the person chooses to tick.' } },
  },
};

export const Default = {};
export const Checked = { args: { checked: true } };
export const WithHint = { args: { hint: "Optional. It helps us a lot." }, parameters: { es: { hint: 'Opcional. Nos ayuda mucho.' } } };

// Edge cases
export const German = { render: () => Checkbox({ label: 'Ihr dürft mir für ein Gespräch von 15 Minuten schreiben', hint: 'Freiwillig. Hilft uns sehr.' }) };
export const LongLabel = {
  args: { label: 'You can write to me after I try it, to tell you what worked, what didn\'t and what I missed from the app I use today' },
  parameters: { es: { label: 'Podés escribirme después de probarla para contarte qué funcionó, qué no y qué extrañé de la app que uso hoy' } },
};

export const States = {
  render: (args) =>
    states([
      ['default', Checkbox(args)],
      ['hover', `<div class="s-hover">${Checkbox(args)}</div>`],
      ['focus', `<div class="s-focus">${Checkbox(args)}</div>`],
      ['checked', Checkbox({ ...args, checked: true })],
      ['disabled', Checkbox({ ...args, disabled: true })],
    ]),
  parameters: { pseudo: { hover: ['.s-hover .r-check'], focusVisible: ['.s-focus .r-check__input'] } },
};
