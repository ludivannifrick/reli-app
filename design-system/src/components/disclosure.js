import { icon } from './icons.js';

// A panel that opens in place. Native <details>, with a Lucide chevron instead of the browser's triangle.
export const Disclosure = ({ label, content = '', open = false }) =>
  `<details class="r-disclosure"${open ? ' open' : ''}>
  <summary class="r-disclosure__summary"><span>${label}</span>${icon('chevron-down', { className: 'r-icon r-disclosure__chevron' })}</summary>
  <div class="r-disclosure__body">${content}</div>
</details>`;
