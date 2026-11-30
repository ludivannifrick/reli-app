import { Button } from './button.js';

// Welcome block. Title takes HTML so one word can go in <em> as the accent.
export const Hero = ({ title, text, action, art = 'reli-sentado-pochoclo.svg', rings = true, tint }) =>
  `<section class="r-hero${rings ? ' r-rings' : ''}${tint ? ` r-tint--${tint}` : ''}">
  <h1>${title}</h1>
  <p class="r-hero__text">${text}</p>
  ${action ? `<div>${Button({ label: action, iconName: 'search' })}</div>` : ''}
  ${art ? `<img class="r-hero__art" src="${art}" alt="">` : ''}
</section>`;
