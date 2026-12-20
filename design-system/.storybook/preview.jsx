import '../src/index.css';
import React from 'react';
import { addons } from 'storybook/preview-api';
import { Title, Primary, Controls, Stories, Markdown, useOf } from '@storybook/addon-docs/blocks';
import { t } from '../src/i18n.js';
import { Specs } from '../src/docs/specs.jsx';

// Apply the toolbar's theme and language to <html>. Stories get it from the decorator below;
// docs pages have no story to decorate, so they listen to the globals on the channel.
const applyGlobals = ({ theme, locale } = {}) => {
  if (theme) document.documentElement.dataset.theme = theme;
  if (locale) document.documentElement.lang = locale;
};
if (typeof window !== 'undefined' && !window.__reliGlobals) {
  window.__reliGlobals = true;
  const channel = addons.getChannel();
  channel.on('setGlobals', ({ globals }) => applyGlobals(globals));
  channel.on('globalsUpdated', ({ globals }) => applyGlobals(globals));
}

// Toggle chips and segments in the canvas so stories feel like the real thing.
if (typeof document !== 'undefined' && !window.__reliToggles) {
  window.__reliToggles = true;
  document.addEventListener('click', (e) => {
    const chip = e.target.closest('.r-chip');
    if (chip) chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') !== 'true');
    const seg = e.target.closest('.r-segmented button');
    if (seg) seg.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === seg));
    if (e.target.closest('a[href="#"]')) e.preventDefault();
  });
  document.addEventListener('change', (e) => {
    const radio = e.target.closest('.r-rating input');
    if (!radio) return;
    const row = radio.closest('.r-rating__row');
    const v = Number(radio.value);
    row.querySelectorAll('label span').forEach((s, i) => s.toggleAttribute('data-off', i >= v));
    row.querySelector('.r-rating__value').textContent = `${v} ${t('of')} 5`;
  });
}

// Component descriptions come in both languages (`component` and `componentEn`).
// Both are rendered and CSS shows the one that matches <html lang>.
const BilingualDescription = () => {
  const { preparedMeta } = useOf('meta', ['meta']);
  const { component, componentEn } = preparedMeta.parameters.docs?.description ?? {};
  if (!component) return null;
  return (
    <>
      <div className="l-es"><Markdown>{component}</Markdown></div>
      <div className="l-en"><Markdown>{componentEn ?? component}</Markdown></div>
    </>
  );
};

// Components with a specs file get the production page; the rest keep the plain one.
const DocsPage = () => {
  const { preparedMeta } = useOf('meta', ['meta']);
  const hasSpecs = Boolean(preparedMeta.parameters.specs);
  return (
    <>
      <Title />
      <BilingualDescription />
      <Primary />
      <Controls />
      {hasSpecs ? <Specs /> : <Stories />}
    </>
  );
};

export default {
  globalTypes: {
    theme: {
      description: 'Theme',
      toolbar: {
        title: 'Theme',
        icon: 'contrast',
        items: [
          { value: 'light', title: 'Pochoclo (light)' },
          { value: 'dark', title: 'Función de noche (dark)' },
        ],
        dynamicTitle: true,
      },
    },
    locale: {
      description: 'Language',
      toolbar: {
        title: 'Language',
        icon: 'globe',
        items: [
          { value: 'en', title: 'English' },
          { value: 'es', title: 'Español' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light', locale: 'en' },
  decorators: [
    // Story args are in English; `parameters.es` holds the Spanish overrides for the language switch.
    (story, { globals, parameters, args }) => {
      applyGlobals(globals);
      return globals.locale === 'es' && parameters.es ? story({ args: { ...args, ...parameters.es } }) : story();
    },
  ],
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    docs: { page: DocsPage },
    options: {
      storySort: {
        method: 'alphabetical',
        order: ['Introduction', 'Production ready', 'Foundations', ['Principles', 'Color', 'Typography', 'Spacing and shape', 'Motion'], 'Accessibility', 'Languages', 'Components', 'Patterns'],
      },
    },
  },
};
