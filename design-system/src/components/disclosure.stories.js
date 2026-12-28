import { Disclosure } from './disclosure.js';
import { TextField } from './field.js';
import { Button } from './button.js';
import { states } from '../docs/demo.js';
import { inLang } from '../i18n.js';
import specs from './disclosure.specs.js';

const form = (label, ask, hint) =>
  `${TextField({ label, placeholder: 'username' })}${Button({ label: ask, variant: 'primary' })}<p style="margin:0;font-size:13px;color:var(--color-text-muted)">${hint}</p>`;

export default {
  title: 'Components/Disclosure',
  tags: ['autodocs'],
  render: ({ label, content, open }) => `<div style="max-width:420px">${Disclosure({ label, content, open })}</div>`,
  args: { label: 'Add someone already on Reli', content: form('Username', 'Ask', 'They get a request and decide.'), open: false },
  parameters: {
    specs,
    es: { label: 'Agregar a alguien que ya está en Reli', content: form('Usuario', 'Pedir', 'Le llega una solicitud y decide.') },
    docs: { description: { component: 'Algo secundario que se abre en el lugar, sin salir de la pantalla.', componentEn: 'Something secondary that opens in place, without leaving the screen.' } },
  },
};

export const Closed = {};
export const Open = { args: { open: true } };

// Edge cases
export const LongLabel = {
  args: { label: 'Add someone who is already on Reli but isn\'t your friend yet' },
  parameters: { es: { label: 'Agregar a alguien que ya está en Reli pero todavía no es tu amigo' } },
};
export const German = {
  render: () =>
    `<div style="max-width:420px">${inLang('de', () =>
      Disclosure({ label: 'Jemanden hinzufügen, der schon bei Reli ist', content: form('Benutzername', 'Anfragen', 'Die Person bekommt eine Anfrage.'), open: true }),
    )}</div>`,
};

export const States = {
  render: () =>
    states([
      ['closed', Disclosure({ label: 'Add someone already on Reli' })],
      ['hover', `<div class="s-hover">${Disclosure({ label: 'Add someone already on Reli' })}</div>`],
      ['focus', `<div class="s-focus">${Disclosure({ label: 'Add someone already on Reli' })}</div>`],
      ['open', Disclosure({ label: 'Add someone already on Reli', content: '<p style="margin:0">…</p>', open: true })],
    ]),
  parameters: { pseudo: { hover: ['.s-hover .r-disclosure__summary'], focusVisible: ['.s-focus .r-disclosure__summary'] } },
};
