import { icon } from './icons.js';
import { IconButton } from './button.js';
import { t } from '../i18n.js';

let n = 0;

export const TextField = ({
  label,
  hint,
  error,
  placeholder = '',
  value = '',
  multiline = false,
  disabled = false,
  type = 'text',
  name,
  autocomplete,
  required = false,
}) => {
  const id = `r-field-${++n}`;
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  const attrs = `id="${id}" class="r-input" placeholder="${placeholder}"${described ? ` aria-describedby="${described}"` : ''}${
    error ? ' aria-invalid="true"' : ''
  }${disabled ? ' disabled' : ''}${name ? ` name="${name}"` : ''}${autocomplete ? ` autocomplete="${autocomplete}"` : ''}${
    required ? ' required' : ''
  }`;
  const control = multiline ? `<textarea ${attrs}>${value}</textarea>` : `<input type="${type}" ${attrs} value="${value}">`;
  return `<div class="r-field">
  <label class="r-field__label" for="${id}">${label}</label>
  ${hint ? `<span class="r-field__hint" id="${id}-hint">${hint}</span>` : ''}
  ${control}
  ${error ? `<span class="r-field__error" id="${id}-error">${icon('alert')}<span>${error}</span></span>` : ''}
</div>`;
};

export const SearchField = ({ label = t('search'), placeholder = t('searchPlaceholder'), value = '' }) =>
  `<form role="search" class="r-search" onsubmit="return false">
  ${icon('search')}
  <label class="r-sr-only" for="r-search">${label}</label>
  <input id="r-search" type="search" placeholder="${placeholder}" value="${value}" autocomplete="off">
  ${value ? IconButton({ iconName: 'close', label: t('clearSearch') }) : ''}
</form>`;
