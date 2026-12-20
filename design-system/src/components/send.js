import { icon } from './icons.js';
import { TextField } from './field.js';

// Recommend a title to friends. Each friend is a button; once sent it stays as a cream chip with a check,
// and one line below confirms who got it. Both read the same without color.
export const FriendChip = ({ emoji, name, sent = false, sending = false }) => {
  const lead = sending ? '<span class="r-spinner" aria-hidden="true"></span>' : sent ? icon('check') : `<span aria-hidden="true">${emoji}</span>`;
  const attrs = sent ? ' aria-disabled="true"' : sending ? ' aria-busy="true"' : '';
  return `<button type="button" class="r-friend-chip${sent ? ' r-friend-chip--sent' : ''}"${attrs}>${lead}<span>${name}</span></button>`;
};

export const SendToFriends = ({ label, friends = [], noteLabel, notePlaceholder, sentText = '' }) =>
  `<section class="r-send">
  <div class="r-send__friends" role="group" aria-label="${label}">
    <p class="r-send__label" aria-hidden="true">${label}</p>
    <div class="r-chips">${friends.map(FriendChip).join('')}</div>
  </div>
  ${noteLabel ? TextField({ label: noteLabel, placeholder: notePlaceholder }) : ''}
  <p class="r-send__done" role="status">${sentText ? `${icon('send')}<span>${sentText}</span>` : ''}</p>
</section>`;
