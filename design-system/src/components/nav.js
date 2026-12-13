import { icon } from './icons.js';
import { t } from '../i18n.js';

export const tabs = [
  { id: 'library', key: 'library', icon: 'clapperboard' },
  { id: 'foryou', key: 'forYou', icon: 'thumbs-up' },
  { id: 'friends', key: 'friends', icon: 'friends' },
];

export const BottomNav = ({ current = 'library' }) =>
  `<nav class="r-nav" aria-label="${t('mainNav')}">${tabs
    .map(
      (tab) => `<a href="#"${tab.id === current ? ' aria-current="page"' : ''}><span class="r-nav__icon">${icon(tab.icon)}</span>${t(tab.key)}</a>`,
    )
    .join('')}</nav>`;
