import { icon } from './icons.js';

let n = 0;

// A yes or no the person opts into: a native checkbox with its own box and the label next to it.
// The whole row is the tap target.
export const Checkbox = ({ label, hint, checked = false, disabled = false, name }) => {
  const id = `r-check-${++n}`;
  return `<label class="r-check" for="${id}">
  <input type="checkbox" id="${id}" class="r-check__input"${name ? ` name="${name}"` : ''}${checked ? ' checked' : ''}${
    disabled ? ' disabled' : ''
  }${hint ? ` aria-describedby="${id}-hint"` : ''}>
  <span class="r-check__box" aria-hidden="true">${icon('check')}</span>
  <span class="r-check__text"><span class="r-check__label">${label}</span>${
    hint ? `<span class="r-check__hint" id="${id}-hint">${hint}</span>` : ''
  }</span>
</label>`;
};
