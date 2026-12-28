// Language for the public pages. Same stored choice as the app ('reli-lang'), else the browser's.
import { languages } from '../design-system/src/i18n.js';

const codes = languages.map((l) => l.code);

export const pickLang = () => {
  let saved = null;
  try { saved = localStorage.getItem('reli-lang'); } catch (e) { /* private mode */ }
  if (codes.includes(saved)) return saved;
  const browser = (navigator.languages || [navigator.language]).map((l) => (l || '').slice(0, 2));
  return browser.find((l) => codes.includes(l)) || 'en';
};

export const setLang = (code) => {
  document.documentElement.lang = code;
  try { localStorage.setItem('reli-lang', code); } catch (e) { /* private mode */ }
};

// Clicks on the design system's LanguageSwitch.
export const onLangSwitch = (root, change) => {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('.r-language button');
    if (b) change(b.getAttribute('lang'));
  });
};
