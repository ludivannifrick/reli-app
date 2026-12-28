// Sign-up page for testers (/try). Built from design system components; answers go to
// Supabase through join_testers(), which can only add rows.
import { Hero } from '../design-system/src/components/hero.js';
import { TextField } from '../design-system/src/components/field.js';
import { ChipGroup } from '../design-system/src/components/chip.js';
import { Segmented } from '../design-system/src/components/segmented.js';
import { Button } from '../design-system/src/components/button.js';
import { LanguageSwitch } from '../design-system/src/components/language.js';
import { pickLang, setLang, onLangSwitch } from './lang.js';

const copy = {
  es: {
    pageTitle: 'Probá reli',
    title: 'Probá <em>Reli</em> antes que nadie',
    intro: 'Guardá lo que ves, mirá el puntaje antes de empezar y recomendá series y pelis a tus amigos. Estamos buscando gente que la pruebe.',
    email: 'Tu mail',
    emailHint: 'Solo lo usamos para mandarte la invitación y, si marcás que sí, para coordinar una charla.',
    emailPlaceholder: 'vos@mail.com',
    emailError: 'Revisá el mail, parece que le falta algo.',
    trackers: '¿Qué usás hoy para llevar registro de lo que ves?',
    trackersHint: 'Podés marcar más de una.',
    trackerOptions: ['Letterboxd', 'Notas o una planilla', 'Otra app', 'Nada'],
    country: '¿En qué país mirás?',
    countryHint: 'Cambia dónde está cada serie.',
    countryPick: 'Elegí un país',
    countryError: 'Elegí un país.',
    contact: '¿Te podemos escribir para charlar 15 minutos?',
    contactHint: 'Es opcional y nos ayuda mucho.',
    yesNo: ['Sí', 'No'],
    submit: 'Anotarme',
    privacy: 'Qué guardamos y cómo borrarlo: <a href="../privacy/">privacidad</a>.',
    doneTitle: '<em>Listo</em>, te anotaste',
    doneText: (email) => `Cuando haya lugar te mandamos la invitación a ${email}.`,
    error: 'No se pudo guardar. Probá de nuevo en un rato.',
  },
  en: {
    pageTitle: 'Try reli',
    title: 'Try <em>Reli</em> before anyone else',
    intro: "Keep track of what you watch, check the scores before you start and recommend shows and movies to your friends. We're looking for people to try it.",
    email: 'Your email',
    emailHint: 'We only use it to send you the invite and, if you say yes, to set up a chat.',
    emailPlaceholder: 'you@mail.com',
    emailError: "Check your email, something's missing.",
    trackers: 'What do you use today to keep track of what you watch?',
    trackersHint: 'Pick as many as you like.',
    trackerOptions: ['Letterboxd', 'Notes or a spreadsheet', 'Another app', 'Nothing'],
    country: 'Which country do you watch from?',
    countryHint: 'It changes where each show is streaming.',
    countryPick: 'Pick a country',
    countryError: 'Pick a country.',
    contact: 'Can we write to you for a 15 minute chat?',
    contactHint: "It's optional and helps us a lot.",
    yesNo: ['Yes', 'No'],
    submit: 'Sign me up',
    privacy: 'What we keep and how to delete it: <a href="../privacy/">privacy</a>.',
    doneTitle: "You're <em>in</em>",
    doneText: (email) => `We'll send the invite to ${email} when there's a spot.`,
    error: "We couldn't save it. Try again in a bit.",
  },
  de: {
    pageTitle: 'Teste reli',
    title: 'Teste <em>Reli</em> vor allen anderen',
    intro: 'Speichere, was du schaust, sieh dir die Bewertungen an, bevor du anfängst, und empfiehl Serien und Filme weiter. Wir suchen Leute, die Reli testen.',
    email: 'Deine E-Mail',
    emailHint: 'Wir nutzen sie nur für die Einladung und, wenn du Ja sagst, um ein Gespräch zu vereinbaren.',
    emailPlaceholder: 'du@mail.de',
    emailError: 'Prüf deine E-Mail, da fehlt etwas.',
    trackers: 'Womit behältst du heute den Überblick, was du schaust?',
    trackersHint: 'Mehrere möglich.',
    trackerOptions: ['Letterboxd', 'Notizen oder Tabelle', 'Andere App', 'Nichts'],
    country: 'In welchem Land schaust du?',
    countryHint: 'Davon hängt ab, wo welche Serie läuft.',
    countryPick: 'Land wählen',
    countryError: 'Wähl ein Land.',
    contact: 'Dürfen wir dir für ein Gespräch von 15 Minuten schreiben?',
    contactHint: 'Ist freiwillig und hilft uns sehr.',
    yesNo: ['Ja', 'Nein'],
    submit: 'Eintragen',
    privacy: 'Was wir speichern und wie du es löschst: <a href="../privacy/">Datenschutz</a>.',
    doneTitle: '<em>Fertig</em>, du bist dabei',
    doneText: (email) => `Sobald ein Platz frei ist, schicken wir die Einladung an ${email}.`,
    error: 'Das hat nicht geklappt. Versuch es gleich noch mal.',
  },
};

const TRACKERS = ['letterboxd', 'notes', 'other_app', 'nothing'];
const COUNTRIES = 'AD AE AF AG AI AL AM AO AR AS AT AU AW AZ BA BB BD BE BF BG BH BI BJ BM BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CK CL CM CN CO CR CU CV CW CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FO FR GA GB GD GE GF GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MQ MR MT MU MV MW MX MY MZ NA NC NE NG NI NL NO NP NR NZ OM PA PE PF PG PH PK PL PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WS XK YE ZA ZM ZW'.split(' ');

const escape = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const guessCountry = () => {
  const tag = (navigator.languages || [navigator.language]).find((l) => /-[A-Z]{2}$/i.test(l || ''));
  const code = tag && tag.slice(-2).toUpperCase();
  return COUNTRIES.includes(code) ? code : '';
};

const page = document.getElementById('page');
const openedAt = Date.now();
const state = { lang: pickLang(), email: '', trackers: [], country: guessCountry(), contact: null, errors: {}, sending: false, failed: false, done: false };

const countrySelect = (c) => {
  const names = new Intl.DisplayNames([state.lang], { type: 'region' });
  const options = COUNTRIES.map((code) => [code, names.of(code)]).sort((a, b) => a[1].localeCompare(b[1], state.lang));
  const err = state.errors.country;
  return `<div class="r-field">
  <label class="r-field__label" for="country">${c.country}</label>
  <span class="r-field__hint" id="country-hint">${c.countryHint}</span>
  <select id="country" name="country" class="r-input" required autocomplete="country" aria-describedby="country-hint${err ? ' country-error' : ''}"${err ? ' aria-invalid="true"' : ''}>
    <option value="">${c.countryPick}</option>
    ${options.map(([code, name]) => `<option value="${code}"${code === state.country ? ' selected' : ''}>${name}</option>`).join('')}
  </select>
  ${err ? `<span class="r-field__error" id="country-error"><span>${c.countryError}</span></span>` : ''}
</div>`;
};

// A group of buttons with its question as a real legend, so screen readers announce it.
const question = (legend, hint, id, control) => `<fieldset class="r-field" aria-describedby="${id}-hint">
  <legend class="r-field__label l-legend">${legend}</legend>
  <span class="r-field__hint" id="${id}-hint">${hint}</span>
  ${control}
</fieldset>`;

const render = () => {
  const c = copy[state.lang];
  document.documentElement.lang = state.lang;
  document.title = c.pageTitle;
  const top = `<header class="l-top">
  <a class="l-brand" href="/"><img src="../assets/reli-icon.webp" alt=""><span>reli<span>.</span></span></a>
  ${LanguageSwitch({ value: state.lang })}
</header>`;

  if (state.done) {
    page.innerHTML = `${top}<main class="l-card l-done r-rings" aria-live="polite">
  <h2 tabindex="-1">${c.doneTitle}</h2>
  <p class="l-note">${c.doneText(`<strong>${escape(state.email)}</strong>`)}</p>
  <img src="../assets/reli-sofa.webp" alt="">
</main>`;
    page.querySelector('h2').focus();
    return;
  }

  const trackers = ChipGroup({ label: c.trackers, options: c.trackerOptions, selected: state.trackers.map((k) => c.trackerOptions[TRACKERS.indexOf(k)]) });
  const yesNo = Segmented({ label: c.contact, options: c.yesNo, value: state.contact === null ? null : c.yesNo[state.contact ? 0 : 1] });

  page.innerHTML = `${top}
<main class="l-main">
  ${Hero({ title: c.title, text: c.intro, art: '../assets/reli-popcorn.webp' })}
  <form class="l-card l-form" novalidate>
    ${TextField({ label: c.email, hint: c.emailHint, placeholder: c.emailPlaceholder, value: escape(state.email), type: 'email', name: 'email', autocomplete: 'email', required: true, error: state.errors.email && c.emailError })}
    ${question(c.trackers, c.trackersHint, 'trackers', trackers)}
    ${countrySelect(c)}
    ${question(c.contact, c.contactHint, 'contact', yesNo)}
    <div class="l-trap" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
    ${Button({ label: c.submit, size: 'lg', full: true, type: 'submit', loading: state.sending })}
    ${state.failed ? `<p class="r-field__error" role="alert"><span>${c.error}</span></p>` : ''}
    <p class="l-note">${c.privacy}</p>
  </form>
</main>`;
};

// Keeps what was typed before a re-render (language change, errors).
const readForm = () => {
  const form = page.querySelector('form');
  if (!form) return;
  state.email = form.email.value.trim();
  state.country = form.country.value;
};

const submit = async (form) => {
  readForm();
  state.errors = {
    email: !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(state.email) || state.email.length > 254,
    country: !state.country,
  };
  if (state.errors.email || state.errors.country) {
    render();
    page.querySelector('[aria-invalid="true"]').focus();
    return;
  }
  // Bots fill the hidden field or send in under 3 seconds: they get the thank-you screen, nothing is saved.
  if (form.website.value || Date.now() - openedAt < 3000) {
    state.done = true;
    render();
    return;
  }
  state.sending = true;
  state.failed = false;
  render();
  const { supabaseUrl, supabaseKey } = window.RELI_CONFIG;
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/rpc/join_testers`, {
      method: 'POST',
      headers: { apikey: supabaseKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        p_email: state.email,
        p_trackers: state.trackers,
        p_country: state.country,
        p_can_contact: state.contact === true,
        p_language: state.lang,
      }),
    });
    if (!res.ok) throw new Error(res.status);
    state.done = true;
  } catch (e) {
    state.failed = true;
  }
  state.sending = false;
  render();
  if (state.failed) page.querySelector('button[type="submit"]').focus();
};

onLangSwitch(page, (code) => {
  readForm();
  state.lang = code;
  setLang(code);
  render();
  page.querySelector(`.r-language button[lang="${code}"]`).focus();
});

page.addEventListener('click', (e) => {
  const chip = e.target.closest('.r-chip');
  if (chip) {
    const options = copy[state.lang].trackerOptions;
    const key = TRACKERS[options.indexOf(chip.textContent.trim())];
    const on = chip.getAttribute('aria-pressed') !== 'true';
    // "Nothing" and the rest can't both be picked.
    state.trackers = on ? (key === 'nothing' ? ['nothing'] : [...state.trackers.filter((k) => k !== 'nothing'), key]) : state.trackers.filter((k) => k !== key);
    page.querySelectorAll('.r-chip').forEach((b) => b.setAttribute('aria-pressed', state.trackers.includes(TRACKERS[options.indexOf(b.textContent.trim())])));
    return;
  }
  const seg = e.target.closest('.r-segmented:not(.r-language) button');
  if (seg) {
    const yes = copy[state.lang].yesNo[0] === seg.textContent.trim();
    state.contact = state.contact === yes ? null : yes;
    seg.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === seg && state.contact !== null));
  }
});

page.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!state.sending) submit(e.target);
});

setLang(state.lang);
render();
