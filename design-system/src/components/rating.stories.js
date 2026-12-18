import { Rating, RatingRead } from './rating.js';
import specs from './rating.specs.js';

export default {
  title: 'Components/Personal rating',
  tags: ['autodocs'],
  render: Rating,
  argTypes: { emoji: { control: 'inline-radio', options: ['🍿', '🍕', '🧉', '🔥', '⭐'] }, value: { control: { type: 'range', min: 0, max: 5 } } },
  args: { label: 'Tu puntaje', emoji: '🍿', value: 3 },
  parameters: {
    specs,
    en: { label: 'Your rating' },
    docs: {
      description: {
        component: 'Tu puntaje de 1 a 5, con tu emoji.',
        componentEn: 'Your 1 to 5 rating, with your emoji.',
      },
    },
  },
};

export const Interactive = {};
export const NoRating = { args: { value: 0 } };
export const ReadOnly = { render: RatingRead, args: { emoji: '🍕', value: 4 } };

// Edge cases
export const FriendEmoji = { args: { emoji: '🧉', value: 5 } };
export const German = { args: { label: 'Wertung', value: 2 }, parameters: { en: { label: 'Wertung' } } };

const box = (label, html) => `<div><p style="margin:0 0 4px;font-size:13px;color:var(--color-text-muted)">${label}</p>${html}</div>`;

export const States = {
  render: (args) =>
    `<div style="display:grid;gap:16px">
      ${box('default', Rating(args))}
      ${box('hover', `<div class="s-hover">${Rating(args)}</div>`)}
      ${box('focus', `<div class="s-focus">${Rating(args)}</div>`)}
      ${box('empty', Rating({ ...args, value: 0 }))}
    </div>`,
  parameters: { pseudo: { hover: ['.s-hover label:nth-child(4)'], focusVisible: ['.s-focus input[value="3"]'] } },
};
