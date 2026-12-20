import { LanguageSwitch } from './language.js';
import { states } from '../docs/demo.js';
import specs from './language.specs.js';

export default {
  title: 'Components/Language switch',
  tags: ['autodocs'],
  render: LanguageSwitch,
  argTypes: { value: { control: 'inline-radio', options: ['es', 'en', 'de'] } },
  args: { value: 'en' },
  parameters: {
    specs,
    docs: { description: { component: 'Cambia el idioma de la app.', componentEn: 'Switches the app language.' } },
  },
};

export const English = {};
export const Spanish = { args: { value: 'es' } };
export const German = { args: { value: 'de' } };

export const States = {
  render: (args) =>
    states([
      ['default', LanguageSwitch(args)],
      ['hover', `<div class="s-hover">${LanguageSwitch(args)}</div>`],
      ['focus', `<div class="s-focus">${LanguageSwitch(args)}</div>`],
    ]),
  parameters: { pseudo: { hover: ['.s-hover button:nth-child(2)'], focusVisible: ['.s-focus button:nth-child(2)'] } },
};
