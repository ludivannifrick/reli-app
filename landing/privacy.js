// Privacy page: the text is in the HTML in every language; this shows the active one.
import { LanguageSwitch } from '../design-system/src/components/language.js';
import { pickLang, setLang, onLangSwitch } from './lang.js';

const titles = { es: 'Privacidad · reli', en: 'Privacy · reli', de: 'Datenschutz · reli' };
const slot = document.getElementById('lang');

const show = (code) => {
  setLang(code);
  document.title = titles[code];
  slot.innerHTML = LanguageSwitch({ value: code });
  document.querySelectorAll('[data-lang]').forEach((el) => el.classList.toggle('is-active', el.dataset.lang === code));
};

onLangSwitch(slot, (code) => {
  show(code);
  slot.querySelector(`button[lang="${code}"]`).focus();
});
show(pickLang());
