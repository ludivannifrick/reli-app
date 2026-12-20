import { BottomNav } from './nav.js';
import { states } from '../docs/demo.js';
import { inLang } from '../i18n.js';
import specs from './nav.specs.js';

export default {
  title: 'Components/Bottom navigation',
  tags: ['autodocs'],
  render: (args) => `<div style="max-width:420px">${BottomNav(args)}</div>`,
  argTypes: { current: { control: 'inline-radio', options: ['library', 'foryou', 'friends'] } },
  args: { current: 'library' },
  parameters: {
    layout: 'padded',
    specs,
    docs: { description: { component: 'Las tres secciones de la app.', componentEn: 'The app\'s three sections.' } },
  },
};

export const MyLibrary = {};
export const ForYou = { args: { current: 'foryou' } };
export const Friends = { args: { current: 'friends' } };

// Edge cases
export const German = { render: (args) => `<div style="max-width:420px">${inLang('de', () => BottomNav(args))}</div>` };
export const NarrowScreen = { render: (args) => `<div style="max-width:320px">${BottomNav(args)}</div>` };

export const States = {
  render: (args) =>
    states([
      ['current', BottomNav(args)],
      ['hover', `<div class="s-hover">${BottomNav(args)}</div>`],
      ['focus', `<div class="s-focus">${BottomNav(args)}</div>`],
    ]),
  parameters: { pseudo: { hover: ['.s-hover a:nth-child(2)'], focusVisible: ['.s-focus a:nth-child(2)'] } },
};
