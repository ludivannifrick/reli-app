import { SendToFriends, FriendChip } from './send.js';
import { states } from '../docs/demo.js';
import { inLang } from '../i18n.js';
import specs from './send.specs.js';

const friends = (sent = []) =>
  [
    { emoji: '🍕', name: 'Ana' },
    { emoji: '🧉', name: 'Tomi' },
    { emoji: '🔥', name: 'Juli' },
  ].map((f) => ({ ...f, sent: sent.includes(f.name) }));

export default {
  title: 'Components/Send to friends',
  tags: ['autodocs'],
  render: (args) => `<div style="max-width:420px">${SendToFriends(args)}</div>`,
  args: { label: 'Who do you send it to?', friends: friends(), noteLabel: 'Note', notePlaceholder: 'Optional', sentText: '' },
  parameters: {
    specs,
    es: { label: '¿A quién se la mandás?', noteLabel: 'Nota', notePlaceholder: 'Opcional' },
    docs: { description: { component: 'Recomendar algo a amigos, y la confirmación de que salió.', componentEn: 'Recommend a title to friends, and the confirmation that it went out.' } },
  },
};

export const Default = {};
export const Sent = {
  args: { friends: friends(['Ana']), sentText: 'You sent <b>Severance</b> to Ana.' },
  parameters: { es: { sentText: 'Le mandaste <b>Severance</b> a Ana.' } },
};
export const SentToTwo = {
  args: { friends: friends(['Ana', 'Juli']), sentText: 'You sent <b>Severance</b> to Ana and Juli.' },
  parameters: { es: { sentText: 'Le mandaste <b>Severance</b> a Ana y Juli.' } },
};

// Edge cases
export const ManyFriends = {
  args: {
    friends: ['🍕 Ana', '🧉 Tomi', '🔥 Juli', '⭐ Maximiliano', '🍿 Sol', '🎬 Fede', '🌮 Cami'].map((s) => ({ emoji: s.split(' ')[0], name: s.split(' ')[1], sent: s.includes('Sol') })),
    sentText: 'You sent <b>Everything Everywhere All at Once</b> to Sol.',
  },
  parameters: { es: { sentText: 'Le mandaste <b>Todo en todas partes al mismo tiempo</b> a Sol.' } },
};
export const German = {
  render: () =>
    `<div style="max-width:420px">${inLang('de', () =>
      SendToFriends({ label: 'An wen schickst du es?', friends: friends(['Ana']), sentText: 'Du hast <b>Severance</b> an Ana geschickt.' }),
    )}</div>`,
};

export const States = {
  render: () =>
    states([
      ['default', FriendChip({ emoji: '🍕', name: 'Ana' })],
      ['hover', `<span class="s-hover">${FriendChip({ emoji: '🍕', name: 'Ana' })}</span>`],
      ['focus', `<span class="s-focus">${FriendChip({ emoji: '🍕', name: 'Ana' })}</span>`],
      ['sending', FriendChip({ emoji: '🍕', name: 'Ana', sending: true })],
      ['sent', FriendChip({ emoji: '🍕', name: 'Ana', sent: true })],
    ]),
  parameters: { pseudo: { hover: ['.s-hover .r-friend-chip'], focusVisible: ['.s-focus .r-friend-chip'] } },
};
