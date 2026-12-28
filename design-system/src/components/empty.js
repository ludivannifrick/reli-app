import { Button } from './button.js';

export const EmptyState = ({ title, text, voice, action, art = 'reli-hiding.webp' }) =>
  `<section class="r-empty r-rings">
  ${voice ? `<p class="r-voice">${voice}</p>` : ''}
  <img src="${art}" alt="">
  <h2 class="r-empty__title">${title}</h2>
  <p class="r-empty__text">${text}</p>
  ${action ? Button({ label: action, iconName: 'search' }) : ''}
</section>`;
