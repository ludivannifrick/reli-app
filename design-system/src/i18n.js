// UI strings that live inside components. Content (titles, synopses) comes from data, not from here.
// The active language is read from <html lang>, so the app sets it once and every component follows.
export const strings = {
  es: {
    want: 'Quiero verla',
    watching: 'Viendo',
    watched: 'Vista',
    library: 'Mi videoteca',
    forYou: 'Para vos',
    friends: 'Amigos',
    mainNav: 'Principal',
    search: 'Buscar series y pelis',
    searchPlaceholder: '¿Ya la vi? Buscá una serie o peli',
    clearSearch: 'Borrar búsqueda',
    of: 'de',
    episodes: 'episodios',
    yourRating: 'Tu puntaje',
    noRating: 'Sin puntaje',
    language: 'Idioma',
  },
  en: {
    want: 'Want to watch',
    watching: 'Watching',
    watched: 'Watched',
    library: 'My library',
    forYou: 'For you',
    friends: 'Friends',
    mainNav: 'Main',
    search: 'Search shows and movies',
    searchPlaceholder: 'Seen it? Search a show or movie',
    clearSearch: 'Clear search',
    of: 'of',
    episodes: 'episodes',
    yourRating: 'Your rating',
    noRating: 'Not rated',
    language: 'Language',
  },
  de: {
    want: 'Will ich sehen',
    watching: 'Schaue ich',
    watched: 'Gesehen',
    library: 'Meine Videothek',
    forYou: 'Für dich',
    friends: 'Freunde',
    mainNav: 'Hauptmenü',
    search: 'Serien und Filme suchen',
    searchPlaceholder: 'Schon gesehen? Such eine Serie oder einen Film',
    clearSearch: 'Suche löschen',
    of: 'von',
    episodes: 'Folgen',
    yourRating: 'Deine Wertung',
    noRating: 'Keine Wertung',
    language: 'Sprache',
  },
};

export const languages = [
  { code: 'es', short: 'ES', name: 'Español' },
  { code: 'en', short: 'EN', name: 'English' },
  { code: 'de', short: 'DE', name: 'Deutsch' },
];

export const locale = () => {
  const lang = (typeof document !== 'undefined' && document.documentElement.lang) || 'en';
  return strings[lang.slice(0, 2)] ? lang.slice(0, 2) : 'en';
};

export const t = (key) => strings[locale()][key] ?? strings.en[key] ?? key;

// Demo text in docs and stories: picks the Spanish or English version for the active language.
export const tr = (es, en) => (locale() === 'es' ? es : en);

// Renders with another language for a moment, for stories that show German next to the active language.
export const inLang = (code, render) => {
  const html = document.documentElement;
  const prev = html.lang;
  html.lang = code;
  try {
    return render();
  } finally {
    html.lang = prev;
  }
};
