import { languages, locale, t } from '../i18n.js';

// ES / EN switch. Shows the short code, but each option carries its full name in its own language,
// so a screen reader says "English" with an English voice.
export const LanguageSwitch = ({ value = locale() } = {}) =>
  `<div class="r-segmented r-language" role="group" aria-label="${t('language')}">${languages
    .map(
      (l) => `<button type="button" lang="${l.code}" aria-label="${l.name}" aria-pressed="${l.code === value}">${l.short}</button>`,
    )
    .join('')}</div>`;
